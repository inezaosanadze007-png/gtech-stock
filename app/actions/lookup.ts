"use server";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/database.types";

type Unit = Database["public"]["Tables"]["units"]["Row"];
type WarrantyClaim = Database["public"]["Tables"]["warranty_claims"]["Row"];

export type LookupResult =
  | { found: false }
  | {
      found: true;
      unit: Pick<Unit, "id" | "serial" | "status" | "landed_cost_gel" | "unit_cost_usd" | "rate">;
      product: {
        brand: string;
        model: string;
        name: string;
        capacity: string | null;
        warranty_months: number;
      };
      shipment: {
        date: string;
        supplier_invoice_no: string | null;
      };
      supplier: {
        name: string;
      };
      sale: {
        date: string;
        invoice_no: string | null;
        price_gel: number;
        price_usd: number | null;
        warranty_end: string | null;
      } | null;
      customer: {
        name: string;
        phone: string | null;
      } | null;
      claims: WarrantyClaim[];
    };

export async function lookupSerial(serialInput: string): Promise<LookupResult> {
  const serial = serialInput.trim();
  if (!serial) return { found: false };

  const supabase = await createClient();

  const { data: unit } = await supabase
    .from("units")
    .select("*")
    .eq("serial", serial)
    .maybeSingle();

  if (!unit) return { found: false };

  const [{ data: product }, { data: shipment }, { data: saleItem }, { data: claims }] =
    await Promise.all([
      supabase
        .from("products")
        .select("brand, model, name, capacity, warranty_months")
        .eq("id", unit.product_id)
        .single(),
      supabase
        .from("shipments")
        .select("date, supplier_invoice_no, supplier_id")
        .eq("id", unit.shipment_id)
        .single(),
      supabase
        .from("sale_items")
        .select("sale_id, price_gel, price_usd, warranty_end")
        .eq("unit_id", unit.id)
        .maybeSingle(),
      supabase
        .from("warranty_claims")
        .select("*")
        .eq("unit_id", unit.id)
        .order("date_received", { ascending: false }),
    ]);

  const { data: supplier } = shipment
    ? await supabase.from("suppliers").select("name").eq("id", shipment.supplier_id).single()
    : { data: null };

  let sale: Extract<LookupResult, { found: true }>["sale"] = null;
  let customer: Extract<LookupResult, { found: true }>["customer"] = null;

  if (saleItem) {
    const { data: saleRow } = await supabase
      .from("sales")
      .select("date, invoice_no, customer_id")
      .eq("id", saleItem.sale_id)
      .single();

    if (saleRow) {
      sale = {
        date: saleRow.date,
        invoice_no: saleRow.invoice_no,
        price_gel: saleItem.price_gel,
        price_usd: saleItem.price_usd,
        warranty_end: saleItem.warranty_end,
      };

      const { data: customerRow } = await supabase
        .from("customers")
        .select("name, phone")
        .eq("id", saleRow.customer_id)
        .single();
      if (customerRow) customer = customerRow;
    }
  }

  return {
    found: true,
    unit: {
      id: unit.id,
      serial: unit.serial,
      status: unit.status,
      landed_cost_gel: unit.landed_cost_gel,
      unit_cost_usd: unit.unit_cost_usd,
      rate: unit.rate,
    },
    product: product ?? { brand: "", model: "", name: "", capacity: null, warranty_months: 0 },
    shipment: shipment ?? { date: "", supplier_invoice_no: null },
    supplier: supplier ?? { name: "" },
    sale,
    customer,
    claims: claims ?? [],
  };
}
