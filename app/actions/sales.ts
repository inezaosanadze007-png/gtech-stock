"use server";

import { createClient } from "@/lib/supabase/server";
import {
  ka,
  notGtechUnitMessage,
  unitNotAvailableMessage,
  unitSoldElsewhereMessage,
  alreadyInSaleMessage,
} from "@/lib/i18n/ka";
import { formatDate } from "@/lib/format";
import { isValidRate } from "@/lib/exchange-rate/validate-rate";
import { warrantyEndDate } from "@/lib/sale/warranty-end";

export type SaleInput = {
  customerId: string;
  date: string;
  invoiceNo: string;
  rate: number;
};

export type ActionResult = { error: string } | { ok: true; id: string };

function validateSale(input: SaleInput): string | null {
  if (!input.customerId) return ka.common.requiredField;
  if (!input.date) return ka.common.requiredField;
  if (!isValidRate(input.rate)) return ka.exchangeRate.invalidRate;
  return null;
}

export async function createSale(input: SaleInput): Promise<ActionResult> {
  const validationError = validateSale(input);
  if (validationError) return { error: validationError };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("sales")
    .insert({
      customer_id: input.customerId,
      date: input.date,
      invoice_no: input.invoiceNo.trim() || null,
      rate: input.rate,
      rate_source: "manual",
    })
    .select("id")
    .single();

  if (error) return { error: ka.common.saveError };
  return { ok: true, id: data.id };
}

export async function updateSale(id: string, input: SaleInput): Promise<ActionResult> {
  const validationError = validateSale(input);
  if (validationError) return { error: validationError };

  const supabase = await createClient();
  const { error } = await supabase
    .from("sales")
    .update({
      customer_id: input.customerId,
      date: input.date,
      invoice_no: input.invoiceNo.trim() || null,
      rate: input.rate,
      rate_source: "manual",
    })
    .eq("id", id);

  if (error) return { error: ka.common.saveError };
  return { ok: true, id };
}

export type AddSaleItemInput = {
  saleId: string;
  serial: string;
};

export async function addSaleItem(input: AddSaleItemInput): Promise<ActionResult> {
  const serial = input.serial.trim();
  if (!serial) return { error: ka.common.requiredField };

  const supabase = await createClient();

  const { data: sale } = await supabase
    .from("sales")
    .select("date, rate")
    .eq("id", input.saleId)
    .single();
  if (!sale) return { error: ka.common.saveError };

  const { data: unit } = await supabase
    .from("units")
    .select("id, status, product_id")
    .eq("serial", serial)
    .maybeSingle();

  if (!unit) return { error: notGtechUnitMessage(serial) };

  if (unit.status !== "in_stock") {
    const { data: existingItem } = await supabase
      .from("sale_items")
      .select("sale_id")
      .eq("unit_id", unit.id)
      .maybeSingle();

    if (existingItem?.sale_id === input.saleId) {
      return { error: alreadyInSaleMessage(serial) };
    }

    if (unit.status === "sold" && existingItem) {
      const { data: otherSale } = await supabase
        .from("sales")
        .select("date, customer_id")
        .eq("id", existingItem.sale_id)
        .single();

      if (otherSale) {
        const { data: otherCustomer } = await supabase
          .from("customers")
          .select("name")
          .eq("id", otherSale.customer_id)
          .single();

        return {
          error: unitSoldElsewhereMessage(
            serial,
            otherCustomer?.name ?? "",
            formatDate(otherSale.date),
          ),
        };
      }
    }

    return {
      error: unitNotAvailableMessage(serial, ka.stockIn.unitStatusLabels[unit.status]),
    };
  }

  const { data: product } = await supabase
    .from("products")
    .select("warranty_months")
    .eq("id", unit.product_id)
    .single();

  const { data: productUnits } = await supabase
    .from("units")
    .select("id")
    .eq("product_id", unit.product_id);
  const productUnitIds = (productUnits ?? []).map((u) => u.id);

  let lastPriceGel = 0;
  if (productUnitIds.length > 0) {
    const { data: lastItem } = await supabase
      .from("sale_items")
      .select("price_gel")
      .in("unit_id", productUnitIds)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    lastPriceGel = lastItem?.price_gel ?? 0;
  }

  const priceUsd = Math.round((lastPriceGel / sale.rate) * 100) / 100;
  const warrantyEnd = warrantyEndDate(sale.date, product?.warranty_months ?? 0);

  const { data, error } = await supabase
    .from("sale_items")
    .insert({
      sale_id: input.saleId,
      unit_id: unit.id,
      price_gel: lastPriceGel,
      price_usd: priceUsd,
      warranty_end: warrantyEnd,
    })
    .select("id")
    .single();

  if (error) {
    if (error.code === "23505") return { error: alreadyInSaleMessage(serial) };
    return { error: ka.common.saveError };
  }

  await supabase.from("units").update({ status: "sold" }).eq("id", unit.id);

  return { ok: true, id: data.id };
}

export async function updateSaleItemPrice(
  itemId: string,
  priceGel: number,
): Promise<ActionResult> {
  if (!Number.isFinite(priceGel) || priceGel < 0) return { error: ka.common.requiredField };

  const supabase = await createClient();

  const { data: item } = await supabase
    .from("sale_items")
    .select("sale_id")
    .eq("id", itemId)
    .single();
  if (!item) return { error: ka.common.saveError };

  const { data: sale } = await supabase
    .from("sales")
    .select("rate")
    .eq("id", item.sale_id)
    .single();
  if (!sale) return { error: ka.common.saveError };

  const priceUsd = Math.round((priceGel / sale.rate) * 100) / 100;

  const { error } = await supabase
    .from("sale_items")
    .update({ price_gel: priceGel, price_usd: priceUsd })
    .eq("id", itemId);

  if (error) return { error: ka.common.saveError };
  return { ok: true, id: itemId };
}

export async function removeSaleItem(itemId: string): Promise<ActionResult> {
  const supabase = await createClient();

  const { data: item } = await supabase
    .from("sale_items")
    .select("unit_id")
    .eq("id", itemId)
    .single();
  if (!item) return { error: ka.common.saveError };

  const { error } = await supabase.from("sale_items").delete().eq("id", itemId);
  if (error) return { error: ka.common.saveError };

  await supabase.from("units").update({ status: "in_stock" }).eq("id", item.unit_id);

  return { ok: true, id: itemId };
}
