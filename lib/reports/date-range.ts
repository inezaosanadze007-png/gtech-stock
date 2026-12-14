// Pure date-range presets for the reports page filter. `today` is an ISO
// (YYYY-MM-DD) date string, passed in rather than read from `Date.now()`
// internally so this stays testable.

export type RangePreset = "this_month" | "last_month" | "this_year";

export type DateRange = {
  start: string;
  end: string;
};

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function toIso(y: number, m: number, d: number): string {
  return `${y}-${pad(m)}-${pad(d)}`;
}

function lastDayOfMonth(y: number, m: number): number {
  // Day 0 of next month = last day of this month.
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

export function getPresetRange(preset: RangePreset, today: string): DateRange {
  const [y, m] = today.split("-").map(Number);

  switch (preset) {
    case "this_month":
      return { start: toIso(y, m, 1), end: today };
    case "last_month": {
      const prevMonth = m === 1 ? 12 : m - 1;
      const prevYear = m === 1 ? y - 1 : y;
      return {
        start: toIso(prevYear, prevMonth, 1),
        end: toIso(prevYear, prevMonth, lastDayOfMonth(prevYear, prevMonth)),
      };
    }
    case "this_year":
      return { start: toIso(y, 1, 1), end: today };
  }
}
