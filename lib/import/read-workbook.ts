// Reads an uploaded workbook's first sheet into field-keyed rows, matching
// columns against lib/import/schema.ts by Georgian header text (trimmed,
// case-insensitive) rather than position — tolerant of reordered columns.

import * as XLSX from "xlsx";
import { importColumns, type ImportType } from "./schema";

export type SheetRow = {
  // 1-based spreadsheet row number (header is row 1) — used in error
  // messages so they point at the exact row to fix.
  rowNumber: number;
  values: Record<string, unknown>;
};

function normalizeHeader(header: string): string {
  return header.trim().toLowerCase();
}

function isBlankRow(row: unknown[]): boolean {
  return row.every((cell) => cell === "" || cell === null || cell === undefined);
}

export function readSheetRows(buffer: Buffer, type: ImportType): SheetRow[] {
  const workbook = XLSX.read(buffer, { type: "buffer", cellDates: true });
  const sheetName = workbook.SheetNames[0];
  const sheet = sheetName ? workbook.Sheets[sheetName] : undefined;
  if (!sheet) return [];

  const matrix: unknown[][] = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "" });
  if (matrix.length === 0) return [];

  const headerRow = matrix[0].map((cell) => normalizeHeader(String(cell ?? "")));
  const columns = importColumns[type];

  const keyByColumnIndex = new Map<number, string>();
  headerRow.forEach((header, index) => {
    const column = columns.find((c) => normalizeHeader(c.headerKa) === header);
    if (column) keyByColumnIndex.set(index, column.key);
  });

  const rows: SheetRow[] = [];
  for (let i = 1; i < matrix.length; i++) {
    const line = matrix[i];
    if (isBlankRow(line)) continue;

    const values: Record<string, unknown> = {};
    keyByColumnIndex.forEach((key, index) => {
      values[key] = line[index];
    });

    rows.push({ rowNumber: i + 1, values });
  }

  return rows;
}
