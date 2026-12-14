// Warranty end date = sale date + product warranty months. Computed once
// at sale time and never recalculated later. See CLAUDE.md "Key behaviour".

export function warrantyEndDate(saleDateIso: string, warrantyMonths: number): string {
  const [year, month, day] = saleDateIso.split("-").map(Number);
  const end = new Date(Date.UTC(year, month - 1 + warrantyMonths, day));
  return end.toISOString().slice(0, 10);
}
