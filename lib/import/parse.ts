// Pure cell parsing/grouping helpers for Excel import. No IO — see
// lib/import/validate-*.ts for the DB-touching checks.

const DMY = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/;
const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function isValidYmd(y: number, m: number, d: number): boolean {
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

// Accepts a real Excel date cell (a JS Date, when the workbook was read
// with cellDates: true) or a typed DD.MM.YYYY / YYYY-MM-DD string. Anything
// else, or an impossible calendar date, returns null.
export function parseImportDate(cell: unknown): string | null {
  if (cell instanceof Date) {
    if (Number.isNaN(cell.getTime())) return null;
    const y = cell.getUTCFullYear();
    const m = cell.getUTCMonth() + 1;
    const d = cell.getUTCDate();
    return isValidYmd(y, m, d) ? `${y}-${pad(m)}-${pad(d)}` : null;
  }

  if (typeof cell !== "string") return null;
  const value = cell.trim();

  const dmy = DMY.exec(value);
  if (dmy) {
    const day = Number(dmy[1]);
    const month = Number(dmy[2]);
    const year = Number(dmy[3]);
    return isValidYmd(year, month, day) ? `${year}-${pad(month)}-${pad(day)}` : null;
  }

  const iso = ISO.exec(value);
  if (iso) {
    const year = Number(iso[1]);
    const month = Number(iso[2]);
    const day = Number(iso[3]);
    return isValidYmd(year, month, day) ? value : null;
  }

  return null;
}

export function parseImportNumber(cell: unknown): number | null {
  if (typeof cell === "number") return Number.isFinite(cell) ? cell : null;
  if (typeof cell === "string") {
    const value = cell.trim().replace(",", ".");
    if (!value) return null;
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

export function groupRows<T>(rows: T[], keyFn: (row: T) => string): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const row of rows) {
    const key = keyFn(row);
    const list = groups.get(key);
    if (list) list.push(row);
    else groups.set(key, [row]);
  }
  return groups;
}
