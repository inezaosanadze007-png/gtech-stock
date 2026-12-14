// Every rate is typed in by hand now (see CLAUDE.md "Currency"): positive,
// and at most 4 decimal places.

export function isValidRate(rate: number): boolean {
  if (!Number.isFinite(rate) || rate <= 0) return false;
  const scaled = rate * 10000;
  return Math.abs(scaled - Math.round(scaled)) < 1e-6;
}
