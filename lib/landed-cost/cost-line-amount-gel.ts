// Converts one money line to GEL at the rate used, per CLAUDE.md
// "Currency": "Every money row saves: amount, currency, rate used, rate
// date, amount_gel." A GEL line needs no conversion; a USD line is
// converted and rounded to 2 decimals.

import type { Currency } from "@/lib/database.types";

export function costLineAmountGel(currency: Currency, amount: number, rate: number): number {
  if (currency === "GEL") return amount;
  return Math.round(amount * rate * 100) / 100;
}
