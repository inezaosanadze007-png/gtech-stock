// Server-only: recomputes and persists direct + allocated + landed cost
// for every unit of a draft shipment. Called at the end of every mutating
// shipment action so the units table always reflects the current state.
// See CLAUDE.md: "While a shipment is draft, any change recalculates
// allocation." No-ops once the shipment is finalized (locked).

import { createClient } from "@/lib/supabase/server";
import { calculateLandedCost } from "@/lib/landed-cost/calculate";
import { weightedAverageRate } from "@/lib/landed-cost/weighted-average-rate";

export async function recalculateShipment(shipmentId: string): Promise<void> {
  const supabase = await createClient();

  const { data: shipment } = await supabase
    .from("shipments")
    .select("rate, allocation_method, status")
    .eq("id", shipmentId)
    .single();

  if (!shipment || shipment.status !== "draft") return;

  const [{ data: units }, { data: payments }, { data: costs }, { data: settings }] =
    await Promise.all([
      supabase
        .from("units")
        .select("id, unit_cost_usd, rate, unit_cost_gel")
        .eq("shipment_id", shipmentId)
        .order("created_at", { ascending: true })
        .order("id", { ascending: true }),
      supabase
        .from("supplier_payments")
        .select("amount_usd, rate")
        .eq("shipment_id", shipmentId),
      supabase
        .from("shipment_costs")
        .select("cost_type_id, amount_gel")
        .eq("shipment_id", shipmentId),
      supabase.from("settings").select("vat_registered").eq("id", true).single(),
    ]);

  if (!units) return;

  const costTypeIds = [...new Set((costs ?? []).map((c) => c.cost_type_id))];
  const { data: costTypes } =
    costTypeIds.length > 0
      ? await supabase
          .from("cost_types")
          .select("id, include_in_landed_cost, is_import_vat")
          .in("id", costTypeIds)
      : { data: [] };
  const costTypeById = new Map((costTypes ?? []).map((t) => [t.id, t]));

  const effectiveRate =
    weightedAverageRate((payments ?? []).map((p) => ({ amountUsd: p.amount_usd, rate: p.rate }))) ??
    shipment.rate;

  const unitsWithCurrentCost = units.map((unit) => {
    const unitCostGel = Math.round(unit.unit_cost_usd * effectiveRate * 100) / 100;
    return { ...unit, unitCostGel };
  });

  await Promise.all(
    unitsWithCurrentCost
      .filter((unit) => unit.rate !== effectiveRate || unit.unit_cost_gel !== unit.unitCostGel)
      .map((unit) =>
        supabase
          .from("units")
          .update({ rate: effectiveRate, unit_cost_gel: unit.unitCostGel })
          .eq("id", unit.id),
      ),
  );

  const costLines = (costs ?? []).map((cost) => {
    const type = costTypeById.get(cost.cost_type_id);
    return {
      amountGel: cost.amount_gel,
      includeInLandedCost: type?.include_in_landed_cost ?? true,
      isImportVat: type?.is_import_vat ?? false,
    };
  });

  const result = calculateLandedCost({
    units: unitsWithCurrentCost.map((u) => ({ id: u.id, unitCostGel: u.unitCostGel })),
    costLines,
    allocationMethod: shipment.allocation_method,
    vatRegistered: settings?.vat_registered ?? false,
  });

  await Promise.all(
    result.units.map((unit) =>
      supabase
        .from("units")
        .update({
          allocated_cost_gel: unit.allocatedCostGel,
          landed_cost_gel: unit.landedCostGel,
        })
        .eq("id", unit.id),
    ),
  );
}
