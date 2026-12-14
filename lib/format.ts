// Shared display formatting. See CLAUDE.md: dates as DD.MM.YYYY.

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
}

export function formatRate(rate: number): string {
  return rate.toFixed(4);
}

export function formatGel(amount: number): string {
  return `${amount.toFixed(2)} ₾`;
}

export function formatUsd(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}
