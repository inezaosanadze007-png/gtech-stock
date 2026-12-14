import { describe, expect, it } from "vitest";
import { weightedAverageRate } from "./weighted-average-rate";

describe("weightedAverageRate", () => {
  it("returns null when there are no payments", () => {
    expect(weightedAverageRate([])).toBeNull();
  });

  it("returns the rate itself for a single payment", () => {
    expect(weightedAverageRate([{ amountUsd: 1000, rate: 2.6 }])).toBe(2.6);
  });

  it("weighs each payment by its USD amount", () => {
    // 1000 USD @ 2.6 and 3000 USD @ 2.8 -> (2600 + 8400) / 4000 = 2.75
    const rate = weightedAverageRate([
      { amountUsd: 1000, rate: 2.6 },
      { amountUsd: 3000, rate: 2.8 },
    ]);

    expect(rate).toBeCloseTo(2.75, 10);
  });
});
