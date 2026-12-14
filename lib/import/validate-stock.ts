import { createClient } from "@/lib/supabase/server";
import { parseImportDate, parseImportNumber } from "./parse";
import { isValidRate } from "@/lib/exchange-rate/validate-rate";
import type { SheetRow } from "./read-workbook";
import type { ValidatedRow } from "./types";
import {
  ka,
  missingFieldMessage,
  badDateMessage,
  badNumberMessage,
  duplicateInFileMessage,
  unknownProductMessage,
  unknownSupplierMessage,
  serialExistsMessage,
} from "@/lib/i18n/ka";

export type ResolvedStockRow = {
  productId: string;
  supplierId: string;
  serial: string;
  unitCostUsd: number;
  rate: number;
  date: string;
  invoiceNo: string | null;
};

function productKey(brand: string, model: string, capacity: string): string {
  return `${brand.trim().toLowerCase()}|${model.trim().toLowerCase()}|${capacity.trim().toLowerCase()}`;
}

export async function validateStock(rows: SheetRow[]): Promise<ValidatedRow<ResolvedStockRow>[]> {
  const supabase = await createClient();

  const [{ data: products }, { data: suppliers }, { data: units }] = await Promise.all([
    supabase.from("products").select("id, brand, model, capacity"),
    supabase.from("suppliers").select("id, name").eq("archived", false),
    supabase.from("units").select("serial"),
  ]);

  const productByKey = new Map(
    (products ?? []).map((p) => [productKey(p.brand, p.model, p.capacity ?? ""), p.id]),
  );
  const supplierByName = new Map((suppliers ?? []).map((s) => [s.name.trim().toLowerCase(), s.id]));
  const existingSerials = new Set((units ?? []).map((u) => u.serial));

  const seenSerials = new Set<string>();

  return rows.map((row) => {
    const errors: string[] = [];
    const brand = String(row.values.brand ?? "").trim();
    const model = String(row.values.model ?? "").trim();
    const capacity = String(row.values.capacity ?? "").trim();
    const serial = String(row.values.serial ?? "").trim();
    const supplierName = String(row.values.supplier ?? "").trim();
    const invoiceNo = String(row.values.invoiceNo ?? "").trim();

    if (!brand) errors.push(missingFieldMessage(ka.products.brand));
    if (!model) errors.push(missingFieldMessage(ka.products.model));

    let productId: string | null = null;
    if (brand && model) {
      productId = productByKey.get(productKey(brand, model, capacity)) ?? null;
      if (!productId) errors.push(unknownProductMessage(`${brand} ${model}`));
    }

    if (!supplierName) errors.push(missingFieldMessage(ka.lookup.supplier));
    const supplierId = supplierName ? (supplierByName.get(supplierName.toLowerCase()) ?? null) : null;
    if (supplierName && !supplierId) errors.push(unknownSupplierMessage(supplierName));

    if (!serial) {
      errors.push(missingFieldMessage(ka.stockIn.serial));
    } else {
      if (existingSerials.has(serial)) errors.push(serialExistsMessage(serial));
      if (seenSerials.has(serial)) errors.push(duplicateInFileMessage(ka.stockIn.serial));
      seenSerials.add(serial);
    }

    const unitCostUsd = parseImportNumber(row.values.unitCostUsd);
    if (unitCostUsd === null || unitCostUsd < 0) {
      errors.push(badNumberMessage(ka.stockIn.unitPriceUsd));
    }

    const date = parseImportDate(row.values.date);
    if (!date) errors.push(badDateMessage(ka.stockIn.date));

    const rate = parseImportNumber(row.values.rate);
    if (rate === null || !isValidRate(rate)) errors.push(ka.exchangeRate.invalidRate);

    const summary = `${serial || `${ka.import.row} ${row.rowNumber}`} · ${brand} ${model}`.trim();

    const resolved: ResolvedStockRow | null =
      errors.length === 0 && productId && supplierId && date && unitCostUsd !== null && rate !== null
        ? { productId, supplierId, serial, unitCostUsd, rate, date, invoiceNo: invoiceNo || null }
        : null;

    return { rowNumber: row.rowNumber, summary, errors, resolved };
  });
}
