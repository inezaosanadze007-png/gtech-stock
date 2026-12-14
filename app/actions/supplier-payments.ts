"use server";

import { createClient } from "@/lib/supabase/server";
import { ka } from "@/lib/i18n/ka";
import { recalculateShipment } from "@/lib/landed-cost/recalculate";
import { isValidRate } from "@/lib/exchange-rate/validate-rate";

export type AddPaymentInput = {
  shipmentId: string;
  date: string;
  amountUsd: number;
  rate: number;
};

export type ActionResult = { error: string } | { ok: true; id: string };

export async function addPayment(input: AddPaymentInput): Promise<ActionResult> {
  if (!input.date || !Number.isFinite(input.amountUsd) || input.amountUsd <= 0) {
    return { error: ka.common.requiredField };
  }
  if (!isValidRate(input.rate)) {
    return { error: ka.exchangeRate.invalidRate };
  }

  const supabase = await createClient();

  const { data: shipment } = await supabase
    .from("shipments")
    .select("status")
    .eq("id", input.shipmentId)
    .single();

  if (!shipment || shipment.status !== "draft") return { error: ka.stockIn.shipmentLocked };

  const amountGel = Math.round(input.amountUsd * input.rate * 100) / 100;

  const { data, error } = await supabase
    .from("supplier_payments")
    .insert({
      shipment_id: input.shipmentId,
      date: input.date,
      amount_usd: input.amountUsd,
      rate: input.rate,
      rate_source: "manual",
      amount_gel: amountGel,
    })
    .select("id")
    .single();

  if (error) return { error: ka.common.saveError };

  await recalculateShipment(input.shipmentId);
  return { ok: true, id: data.id };
}

export async function removePayment(paymentId: string): Promise<ActionResult> {
  const supabase = await createClient();

  const { data: payment } = await supabase
    .from("supplier_payments")
    .select("shipment_id")
    .eq("id", paymentId)
    .single();

  if (!payment) return { error: ka.common.saveError };

  const { data: shipment } = await supabase
    .from("shipments")
    .select("status")
    .eq("id", payment.shipment_id)
    .single();

  if (!shipment || shipment.status !== "draft") return { error: ka.stockIn.shipmentLocked };

  const { error } = await supabase.from("supplier_payments").delete().eq("id", paymentId);
  if (error) return { error: ka.common.saveError };

  await recalculateShipment(payment.shipment_id);
  return { ok: true, id: paymentId };
}
