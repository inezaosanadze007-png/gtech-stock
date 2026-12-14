"use server";

import { createClient } from "@/lib/supabase/server";
import { ka } from "@/lib/i18n/ka";
import { readSheetRows } from "@/lib/import/read-workbook";
import { validateProducts, type ResolvedProduct } from "@/lib/import/validate-products";
import { validateStores, type ResolvedStore } from "@/lib/import/validate-stores";
import { validateStock, type ResolvedStockRow } from "@/lib/import/validate-stock";
import { validateSales, type ResolvedSalesRow } from "@/lib/import/validate-sales";
import { buildStockPayload, buildSalesPayload } from "@/lib/import/build-payloads";
import type { ValidatedRow } from "@/lib/import/types";
import type { ImportType } from "@/lib/import/schema";

export type ImportPreview = {
  rows: { rowNumber: number; summary: string; errors: string[] }[];
  okCount: number;
  errorCount: number;
  canImport: boolean;
};

export type ImportOutcome = ImportPreview | { ok: true; count: number } | { error: string };

async function parseAndValidate(
  type: ImportType,
  formData: FormData,
): Promise<ValidatedRow<unknown>[]> {
  const file = formData.get("file");
  if (!(file instanceof File)) return [];

  const buffer = Buffer.from(await file.arrayBuffer());
  const sheetRows = readSheetRows(buffer, type);

  switch (type) {
    case "products":
      return validateProducts(sheetRows);
    case "stores":
      return validateStores(sheetRows);
    case "stock":
      return validateStock(sheetRows);
    case "sales":
      return validateSales(sheetRows);
  }
}

function toPreview(rows: ValidatedRow<unknown>[]): ImportPreview {
  const errorCount = rows.filter((r) => r.errors.length > 0).length;
  return {
    rows: rows.map((r) => ({ rowNumber: r.rowNumber, summary: r.summary, errors: r.errors })),
    okCount: rows.length - errorCount,
    errorCount,
    canImport: rows.length > 0 && errorCount === 0,
  };
}

export async function previewImport(type: ImportType, formData: FormData): Promise<ImportPreview> {
  const rows = await parseAndValidate(type, formData);
  return toPreview(rows);
}

export async function confirmImport(type: ImportType, formData: FormData): Promise<ImportOutcome> {
  // Re-validate fresh against the current DB state rather than trusting the
  // earlier preview — this is a shared login used by 2 people, so state may
  // have changed in between.
  const rows = await parseAndValidate(type, formData);
  const preview = toPreview(rows);
  if (!preview.canImport) return preview;

  const supabase = await createClient();
  const resolved = rows.map((r) => r.resolved).filter((r) => r !== null);

  let rpcError: { message: string } | null = null;

  switch (type) {
    case "products": {
      ({ error: rpcError } = await supabase.rpc("import_products", {
        payload: resolved as ResolvedProduct[],
      }));
      break;
    }
    case "stores": {
      ({ error: rpcError } = await supabase.rpc("import_stores", {
        payload: resolved as ResolvedStore[],
      }));
      break;
    }
    case "stock": {
      const payload = buildStockPayload(resolved as ResolvedStockRow[]);
      ({ error: rpcError } = await supabase.rpc("import_stock", { payload }));
      break;
    }
    case "sales": {
      const payload = buildSalesPayload(resolved as ResolvedSalesRow[]);
      ({ error: rpcError } = await supabase.rpc("import_sales", { payload }));
      break;
    }
  }

  if (rpcError) return { error: ka.common.saveError };
  return { ok: true, count: resolved.length };
}
