"use server";

import { createClient } from "@/lib/supabase/server";
import { ka } from "@/lib/i18n/ka";
import { recalculateShipment } from "@/lib/landed-cost/recalculate";
import { isValidRate } from "@/lib/exchange-rate/validate-rate";
import type { AllocationMethod } from "@/lib/database.types";

export type ShipmentInput = {
  supplierId: string;
  date: string;
  supplierInvoiceNo: string;
  allocationMethod: AllocationMethod;
  rate: number;
};

export type ActionResult = { error: string } | { ok: true; id: string };

function validate(input: ShipmentInput): string | null {
  if (!input.supplierId) return ka.common.requiredField;
  if (!input.date) return ka.common.requiredField;
  if (!isValidRate(input.rate)) return ka.exchangeRate.invalidRate;
  return null;
}

export async function createShipment(input: ShipmentInput): Promise<ActionResult> {
  const validationError = validate(input);
  if (validationError) return { error: validationError };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("shipments")
    .insert({
      supplier_id: input.supplierId,
      date: input.date,
      supplier_invoice_no: input.supplierInvoiceNo.trim() || null,
      allocation_method: input.allocationMethod,
      rate: input.rate,
      rate_source: "manual",
    })
    .select("id")
    .single();

  if (error) return { error: ka.common.saveError };
  return { ok: true, id: data.id };
}

export async function updateShipment(
  id: string,
  input: ShipmentInput,
): Promise<ActionResult> {
  const validationError = validate(input);
  if (validationError) return { error: validationError };

  const supabase = await createClient();
  const { data: shipment } = await supabase
    .from("shipments")
    .select("status")
    .eq("id", id)
    .single();

  if (!shipment || shipment.status !== "draft") {
    return { error: ka.stockIn.shipmentLocked };
  }

  const { error } = await supabase
    .from("shipments")
    .update({
      supplier_id: input.supplierId,
      date: input.date,
      supplier_invoice_no: input.supplierInvoiceNo.trim() || null,
      allocation_method: input.allocationMethod,
      rate: input.rate,
      rate_source: "manual",
    })
    .eq("id", id);

  if (error) return { error: ka.common.saveError };

  await recalculateShipment(id);
  return { ok: true, id };
}

export async function finalizeShipment(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: shipment } = await supabase
    .from("shipments")
    .select("status")
    .eq("id", id)
    .single();

  if (!shipment || shipment.status !== "draft") {
    return { error: ka.stockIn.shipmentLocked };
  }

  const { count } = await supabase
    .from("units")
    .select("id", { count: "exact", head: true })
    .eq("shipment_id", id);

  if (!count || count === 0) return { error: ka.stockIn.noUnits };

  await recalculateShipment(id);

  const { error } = await supabase
    .from("shipments")
    .update({ status: "finalized" })
    .eq("id", id);

  if (error) return { error: ka.common.saveError };
  return { ok: true, id };
}
