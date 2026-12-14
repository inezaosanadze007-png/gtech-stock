import { createClient } from "@/lib/supabase/server";
import { parseImportDate, parseImportNumber } from "./parse";
import { isValidRate } from "@/lib/exchange-rate/validate-rate";
import { warrantyEndDate } from "@/lib/sale/warranty-end";
import type { SheetRow } from "./read-workbook";
import type { ValidatedRow } from "./types";
import {
  ka,
  missingFieldMessage,
  badDateMessage,
  badNumberMessage,
  duplicateInFileMessage,
  unknownStoreMessage,
  unknownSerialMessage,
  unitNotAvailableMessage,
} from "@/lib/i18n/ka";

export type ResolvedSalesRow = {
  customerId: string;
  unitId: string;
  date: string;
  invoiceNo: string | null;
  priceGel: number;
  rate: number;
  warrantyEnd: string | null;
};

type BuiltRow = {
  rowNumber: number;
  summary: string;
  errors: string[];
  resolved: ResolvedSalesRow | null;
  groupKey: string | null;
};

export async function validateSales(rows: SheetRow[]): Promise<ValidatedRow<ResolvedSalesRow>[]> {
  const supabase = await createClient();

  const [{ data: customers }, { data: units }] = await Promise.all([
    supabase.from("customers").select("id, name").eq("archived", false),
    supabase.from("units").select("id, serial, status, product_id"),
  ]);

  const customerByName = new Map((customers ?? []).map((c) => [c.name.trim().toLowerCase(), c.id]));
  const unitBySerial = new Map((units ?? []).map((u) => [u.serial, u]));

  const productIds = [...new Set((units ?? []).map((u) => u.product_id))];
  const { data: products } =
    productIds.length > 0
      ? await supabase.from("products").select("id, warranty_months").in("id", productIds)
      : { data: [] };
  const warrantyMonthsByProductId = new Map((products ?? []).map((p) => [p.id, p.warranty_months]));

  const seenSerials = new Set<string>();

  const built: BuiltRow[] = rows.map((row) => {
    const errors: string[] = [];
    const storeName = String(row.values.store ?? "").trim();
    const serial = String(row.values.serial ?? "").trim();
    const invoiceNo = String(row.values.invoiceNo ?? "").trim();

    if (!storeName) errors.push(missingFieldMessage(ka.sale.store));
    const customerId = storeName ? (customerByName.get(storeName.toLowerCase()) ?? null) : null;
    if (storeName && !customerId) errors.push(unknownStoreMessage(storeName));

    let unitRow: { id: string; serial: string; status: string; product_id: string } | null = null;
    if (!serial) {
      errors.push(missingFieldMessage(ka.sale.serial));
    } else {
      unitRow = unitBySerial.get(serial) ?? null;
      if (!unitRow) {
        errors.push(unknownSerialMessage(serial));
      } else if (unitRow.status !== "in_stock") {
        errors.push(unitNotAvailableMessage(serial, ka.stockIn.unitStatusLabels[unitRow.status as keyof typeof ka.stockIn.unitStatusLabels]));
      }

      if (seenSerials.has(serial)) errors.push(duplicateInFileMessage(ka.sale.serial));
      seenSerials.add(serial);
    }

    const date = parseImportDate(row.values.date);
    if (!date) errors.push(badDateMessage(ka.sale.date));

    const priceGel = parseImportNumber(row.values.priceGel);
    if (priceGel === null || priceGel < 0) errors.push(badNumberMessage(ka.sale.priceGel));

    const rate = parseImportNumber(row.values.rate);
    if (rate === null || !isValidRate(rate)) errors.push(ka.exchangeRate.invalidRate);

    let warrantyEnd: string | null = null;
    const warrantyEndCell = row.values.warrantyEnd;
    if (warrantyEndCell !== undefined && warrantyEndCell !== "") {
      warrantyEnd = parseImportDate(warrantyEndCell);
      if (warrantyEnd === null) errors.push(badDateMessage(ka.lookup.warrantyEnd));
    } else if (unitRow && date) {
      warrantyEnd = warrantyEndDate(date, warrantyMonthsByProductId.get(unitRow.product_id) ?? 0);
    }

    const summary = `${serial || `${ka.import.row} ${row.rowNumber}`} · ${storeName}`;

    const resolved: ResolvedSalesRow | null =
      errors.length === 0 && customerId && unitRow && date && priceGel !== null && rate !== null
        ? { customerId, unitId: unitRow.id, date, invoiceNo: invoiceNo || null, priceGel, rate, warrantyEnd }
        : null;

    return {
      rowNumber: row.rowNumber,
      summary,
      errors,
      resolved,
      groupKey: resolved ? `${customerId}|${date}|${invoiceNo}` : null,
    };
  });

  // sales.rate is one column on the sale header, not per item — every row
  // grouped into the same sale (store+date+invoice) must agree on it.
  const rateByGroup = new Map<string, number>();
  for (const row of built) {
    if (!row.resolved || !row.groupKey) continue;
    if (!rateByGroup.has(row.groupKey)) rateByGroup.set(row.groupKey, row.resolved.rate);
  }

  for (const row of built) {
    if (!row.resolved || !row.groupKey) continue;
    const groupRate = rateByGroup.get(row.groupKey);
    if (groupRate !== undefined && groupRate !== row.resolved.rate) {
      row.errors.push(ka.import.rateMismatchInGroup);
      row.resolved = null;
    }
  }

  return built.map(({ rowNumber, summary, errors, resolved }) => ({ rowNumber, summary, errors, resolved }));
}
