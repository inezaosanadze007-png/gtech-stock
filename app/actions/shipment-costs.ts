"use server";

import { createClient } from "@/lib/supabase/server";
import { ka } from "@/lib/i18n/ka";
import { costLineAmountGel } from "@/lib/landed-cost/cost-line-amount-gel";
import { recalculateShipment } from "@/lib/landed-cost/recalculate";
import { isValidRate } from "@/lib/exchange-rate/validate-rate";
import type { Currency } from "@/lib/database.types";

export type AddShipmentCostInput = {
  shipmentId: string;
  costTypeId: string;
  amount: number;
  currency: Currency;
  date: string;
  rate: number;
  note: string;
};

export type ActionResult = { error: string } | { ok: true; id: string };

export async function addShipmentCost(input: AddShipmentCostInput): Promise<ActionResult> {
  if (
    !input.costTypeId ||
    !input.date ||
    !Number.isFinite(input.amount) ||
    input.amount < 0
  ) {
    return { error: ka.common.requiredField };
  }
  if (input.currency === "USD" && !isValidRate(input.rate)) {
    return { error: ka.exchangeRate.invalidRate };
  }

  const supabase = await createClient();

  const { data: shipment } = await supabase
    .from("shipments")
    .select("status")
    .eq("id", input.shipmentId)
    .single();

  if (!shipment || shipment.status !== "draft") return { error: ka.stockIn.shipmentLocked };

  const rate = input.currency === "GEL" ? 1 : input.rate;
  const amountGel = costLineAmountGel(input.currency, input.amount, rate);

  const { data, error } = await supabase
    .from("shipment_costs")
    .insert({
      shipment_id: input.shipmentId,
      cost_type_id: input.costTypeId,
      amount: input.amount,
      currency: input.currency,
      date: input.date,
      rate,
      rate_source: "manual",
      amount_gel: amountGel,
      note: input.note.trim() || null,
    })
    .select("id")
    .single();

  if (error) return { error: ka.common.saveError };

  await recalculateShipment(input.shipmentId);
  return { ok: true, id: data.id };
}

export async function removeShipmentCost(costId: string): Promise<ActionResult> {
  const supabase = await createClient();

  const { data: cost } = await supabase
    .from("shipment_costs")
    .select("shipment_id")
    .eq("id", costId)
    .single();

  if (!cost) return { error: ka.common.saveError };

  const { data: shipment } = await supabase
    .from("shipments")
    .select("status")
    .eq("id", cost.shipment_id)
    .single();

  if (!shipment || shipment.status !== "draft") return { error: ka.stockIn.shipmentLocked };

  const { error } = await supabase.from("shipment_costs").delete().eq("id", costId);
  if (error) return { error: ka.common.saveError };

  await recalculateShipment(cost.shipment_id);
  return { ok: true, id: costId };
}
