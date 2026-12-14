// Weighted average USD/GEL rate across several supplier payments — see
// CLAUDE.md "Landed cost": "If the supplier was paid in several parts,
// use the weighted average rate of those payments."

export type WeightedRatePayment = {
  amountUsd: number;
  rate: number;
};

export function weightedAverageRate(payments: WeightedRatePayment[]): number | null {
  if (payments.length === 0) return null;

  let totalUsd = 0;
  let totalGel = 0;
  for (const payment of payments) {
    totalUsd += payment.amountUsd;
    totalGel += payment.amountUsd * payment.rate;
  }

  return totalGel / totalUsd;
}
