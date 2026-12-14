// Groups validated stock/sales rows into the shipment/sale header shape the
// import_stock / import_sales Postgres functions expect (see
// supabase/migrations/20261214160000_import_functions.sql). Grouping key
// matches CLAUDE.md's "a shipment = one purchase from one supplier" /
// "one sale header, several sale_items" shape.

import { groupRows } from "./parse";
import type { ResolvedStockRow } from "./validate-stock";
import type { ResolvedSalesRow } from "./validate-sales";

export type StockShipmentPayload = {
  supplier_id: string;
  date: string;
  supplier_invoice_no: string | null;
  rate: number;
  units: {
    product_id: string;
    serial: string;
    unit_cost_usd: number;
    rate: number;
    unit_cost_gel: number;
  }[];
};

export function buildStockPayload(rows: ResolvedStockRow[]): StockShipmentPayload[] {
  const groups = groupRows(rows, (r) => `${r.supplierId}|${r.date}|${r.invoiceNo ?? ""}`);

  return [...groups.values()].map((group) => {
    const first = group[0];
    return {
      supplier_id: first.supplierId,
      date: first.date,
      supplier_invoice_no: first.invoiceNo,
      rate: first.rate,
      units: group.map((r) => ({
        product_id: r.productId,
        serial: r.serial,
        unit_cost_usd: r.unitCostUsd,
        rate: r.rate,
        unit_cost_gel: Math.round(r.unitCostUsd * r.rate * 100) / 100,
      })),
    };
  });
}

export type SalesPayload = {
  customer_id: string;
  date: string;
  invoice_no: string | null;
  rate: number;
  items: { unit_id: string; price_gel: number; price_usd: number; warranty_end: string | null }[];
};

export function buildSalesPayload(rows: ResolvedSalesRow[]): SalesPayload[] {
  const groups = groupRows(rows, (r) => `${r.customerId}|${r.date}|${r.invoiceNo ?? ""}`);

  return [...groups.values()].map((group) => {
    const first = group[0];
    return {
      customer_id: first.customerId,
      date: first.date,
      invoice_no: first.invoiceNo,
      rate: first.rate,
      items: group.map((r) => ({
        unit_id: r.unitId,
        price_gel: r.priceGel,
        price_usd: Math.round((r.priceGel / r.rate) * 100) / 100,
        warranty_end: r.warrantyEnd,
      })),
    };
  });
}
