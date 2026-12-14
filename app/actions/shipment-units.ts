"use server";

import { createClient } from "@/lib/supabase/server";
import { ka, duplicateSerialMessage } from "@/lib/i18n/ka";
import { formatDate } from "@/lib/format";
import { recalculateShipment } from "@/lib/landed-cost/recalculate";
import { weightedAverageRate } from "@/lib/landed-cost/weighted-average-rate";

export type AddUnitInput = {
  shipmentId: string;
  productId: string;
  serial: string;
  unitCostUsd: number;
};

export type ActionResult = { error: string } | { ok: true; id: string };

async function assertDraft(shipmentId: string) {
  const supabase = await createClient();
  const { data: shipment } = await supabase
    .from("shipments")
    .select("status, rate")
    .eq("id", shipmentId)
    .single();
  return shipment;
}

export async function addUnit(input: AddUnitInput): Promise<ActionResult> {
  const serial = input.serial.trim();
  if (!serial || !input.productId || !Number.isFinite(input.unitCostUsd) || input.unitCostUsd < 0) {
    return { error: ka.common.requiredField };
  }

  const supabase = await createClient();

  const shipment = await assertDraft(input.shipmentId);
  if (!shipment || shipment.status !== "draft") return { error: ka.stockIn.shipmentLocked };

  const { data: existing } = await supabase
    .from("units")
    .select("status, shipment_id")
    .eq("serial", serial)
    .maybeSingle();

  if (existing) {
    const { data: existingShipment } = await supabase
      .from("shipments")
      .select("date, supplier_invoice_no")
      .eq("id", existing.shipment_id)
      .single();

    const shipmentLabel = existingShipment
      ? existingShipment.supplier_invoice_no
        ? `მიღება №${existingShipment.supplier_invoice_no} (${formatDate(existingShipment.date)})`
        : `მიღება ${formatDate(existingShipment.date)}`
      : "";
    const statusLabel = ka.stockIn.unitStatusLabels[existing.status];
    return { error: duplicateSerialMessage(shipmentLabel, statusLabel) };
  }

  const { data: payments } = await supabase
    .from("supplier_payments")
    .select("amount_usd, rate")
    .eq("shipment_id", input.shipmentId);

  const effectiveRate =
    weightedAverageRate((payments ?? []).map((p) => ({ amountUsd: p.amount_usd, rate: p.rate }))) ??
    shipment.rate;
  const unitCostGel = Math.round(input.unitCostUsd * effectiveRate * 100) / 100;

  const { data, error } = await supabase
    .from("units")
    .insert({
      serial,
      product_id: input.productId,
      shipment_id: input.shipmentId,
      unit_cost_usd: input.unitCostUsd,
      rate: effectiveRate,
      unit_cost_gel: unitCostGel,
      landed_cost_gel: unitCostGel,
    })
    .select("id")
    .single();

  if (error) {
    if (error.code === "23505") {
      return { error: duplicateSerialMessage(serial, "") };
    }
    return { error: ka.common.saveError };
  }

  await recalculateShipment(input.shipmentId);
  return { ok: true, id: data.id };
}

export async function removeUnit(unitId: string): Promise<ActionResult> {
  const supabase = await createClient();

  const { data: unit } = await supabase
    .from("units")
    .select("shipment_id")
    .eq("id", unitId)
    .single();

  if (!unit) return { error: ka.common.saveError };

  const { data: shipment } = await supabase
    .from("shipments")
    .select("status")
    .eq("id", unit.shipment_id)
    .single();

  if (!shipment || shipment.status !== "draft") {
    return { error: ka.stockIn.shipmentLocked };
  }

  const { error } = await supabase.from("units").delete().eq("id", unitId);
  if (error) return { error: ka.common.saveError };

  await recalculateShipment(unit.shipment_id);
  return { ok: true, id: unitId };
}
