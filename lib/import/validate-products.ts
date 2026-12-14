import { createClient } from "@/lib/supabase/server";
import { parseImportNumber } from "./parse";
import type { SheetRow } from "./read-workbook";
import type { ValidatedRow } from "./types";
import {
  ka,
  missingFieldMessage,
  badNumberMessage,
  duplicateInFileMessage,
  barcodeExistsMessage,
} from "@/lib/i18n/ka";

export type ResolvedProduct = {
  brand: string;
  model: string;
  name: string;
  capacity: string | null;
  barcode: string | null;
  warranty_months: number;
  notes: string | null;
};

export async function validateProducts(rows: SheetRow[]): Promise<ValidatedRow<ResolvedProduct>[]> {
  const supabase = await createClient();

  const [{ data: existingProducts }, { data: settings }] = await Promise.all([
    supabase.from("products").select("barcode"),
    supabase.from("settings").select("default_warranty_months").eq("id", true).single(),
  ]);

  const existingBarcodes = new Set(
    (existingProducts ?? []).map((p) => p.barcode).filter((b): b is string => !!b),
  );
  const defaultWarrantyMonths = settings?.default_warranty_months ?? 36;

  const seenBarcodes = new Set<string>();

  return rows.map((row) => {
    const errors: string[] = [];
    const brand = String(row.values.brand ?? "").trim();
    const model = String(row.values.model ?? "").trim();
    const name = String(row.values.name ?? "").trim();
    const capacity = String(row.values.capacity ?? "").trim();
    const barcode = String(row.values.barcode ?? "").trim();
    const notes = String(row.values.notes ?? "").trim();

    if (!brand) errors.push(missingFieldMessage(ka.products.brand));
    if (!model) errors.push(missingFieldMessage(ka.products.model));
    if (!name) errors.push(missingFieldMessage(ka.products.name));

    let warrantyMonths = defaultWarrantyMonths;
    const warrantyCell = row.values.warrantyMonths;
    if (warrantyCell !== undefined && warrantyCell !== "") {
      const parsed = parseImportNumber(warrantyCell);
      if (parsed === null || !Number.isInteger(parsed) || parsed <= 0) {
        errors.push(badNumberMessage(ka.products.warrantyMonths));
      } else {
        warrantyMonths = parsed;
      }
    }

    if (barcode) {
      const key = barcode.toLowerCase();
      if (seenBarcodes.has(key)) errors.push(duplicateInFileMessage(ka.products.barcode));
      seenBarcodes.add(key);
      if (existingBarcodes.has(barcode)) errors.push(barcodeExistsMessage(barcode));
    }

    const summary =
      `${brand} ${model}${capacity ? ` · ${capacity}` : ""}`.trim() || `${ka.import.row} ${row.rowNumber}`;

    return {
      rowNumber: row.rowNumber,
      summary,
      errors,
      resolved:
        errors.length === 0
          ? {
              brand,
              model,
              name,
              capacity: capacity || null,
              barcode: barcode || null,
              warranty_months: warrantyMonths,
              notes: notes || null,
            }
          : null,
    };
  });
}
