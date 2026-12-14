import type { SheetRow } from "./read-workbook";
import type { ValidatedRow } from "./types";
import { ka, missingFieldMessage, duplicateInFileMessage } from "@/lib/i18n/ka";

export type ResolvedStore = {
  name: string;
  tax_id: string | null;
  contact_person: string | null;
  phone: string | null;
  address: string | null;
  notes: string | null;
};

export async function validateStores(rows: SheetRow[]): Promise<ValidatedRow<ResolvedStore>[]> {
  const seenNames = new Set<string>();

  return rows.map((row) => {
    const errors: string[] = [];
    const name = String(row.values.name ?? "").trim();
    const taxId = String(row.values.taxId ?? "").trim();
    const contactPerson = String(row.values.contactPerson ?? "").trim();
    const phone = String(row.values.phone ?? "").trim();
    const address = String(row.values.address ?? "").trim();
    const notes = String(row.values.notes ?? "").trim();

    if (!name) {
      errors.push(missingFieldMessage(ka.stores.name));
    } else {
      const key = name.toLowerCase();
      if (seenNames.has(key)) errors.push(duplicateInFileMessage(ka.stores.name));
      seenNames.add(key);
    }

    return {
      rowNumber: row.rowNumber,
      summary: name || `${ka.import.row} ${row.rowNumber}`,
      errors,
      resolved:
        errors.length === 0
          ? {
              name,
              tax_id: taxId || null,
              contact_person: contactPerson || null,
              phone: phone || null,
              address: address || null,
              notes: notes || null,
            }
          : null,
    };
  });
}
