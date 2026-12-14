import { describe, expect, it } from "vitest";
import { costLineAmountGel } from "./cost-line-amount-gel";

describe("costLineAmountGel", () => {
  it("returns the GEL amount unchanged for a GEL line", () => {
    expect(costLineAmountGel("GEL", 123.45, 2.6)).toBe(123.45);
  });

  it("converts a USD line to GEL at the given rate, rounded to 2 decimals", () => {
    expect(costLineAmountGel("USD", 100, 2.567)).toBe(256.7);
  });

  it("rounds half-cent USD conversions consistently", () => {
    expect(costLineAmountGel("USD", 10, 2.555)).toBe(25.55);
  });
});
