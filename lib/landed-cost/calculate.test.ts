import { describe, expect, it } from "vitest";
import { calculateLandedCost, type LandedCostLine, type LandedCostUnit } from "./calculate";

const unit = (id: string, unitCostGel: number): LandedCostUnit => ({ id, unitCostGel });

const line = (
  amountGel: number,
  overrides: Partial<Omit<LandedCostLine, "amountGel">> = {},
): LandedCostLine => ({
  amountGel,
  includeInLandedCost: true,
  isImportVat: false,
  ...overrides,
});

function sumLandedCostCents(result: ReturnType<typeof calculateLandedCost>): number {
  return result.units.reduce((sum, u) => sum + Math.round(u.landedCostGel * 100), 0);
}

describe("calculateLandedCost", () => {
  it("splits indirect cost proportionally to unit value with by_value", () => {
    const result = calculateLandedCost({
      units: [unit("a", 100.01), unit("b", 100.02), unit("c", 100.03)],
      costLines: [line(10)],
      allocationMethod: "by_value",
      vatRegistered: false,
    });

    expect(result.totalDirectCostGel).toBeCloseTo(300.06, 2);
    expect(result.totalIndirectCostGel).toBe(10);
    expect(result.totalLandedCostGel).toBeCloseTo(310.06, 2);
    // Totals must match exactly after rounding.
    expect(sumLandedCostCents(result)).toBe(Math.round(result.totalLandedCostGel * 100));
  });

  it("splits indirect cost equally with by_quantity, remainder on the last unit", () => {
    const result = calculateLandedCost({
      units: [unit("a", 50), unit("b", 50), unit("c", 50)],
      costLines: [line(100)],
      allocationMethod: "by_quantity",
      vatRegistered: false,
    });

    expect(result.units[0].allocatedCostGel).toBe(33.33);
    expect(result.units[1].allocatedCostGel).toBe(33.33);
    expect(result.units[2].allocatedCostGel).toBe(33.34);
    expect(sumLandedCostCents(result)).toBe(Math.round(result.totalLandedCostGel * 100));
  });

  it("falls back to an equal split for by_value when total direct cost is zero", () => {
    const result = calculateLandedCost({
      units: [unit("a", 0), unit("b", 0)],
      costLines: [line(10)],
      allocationMethod: "by_value",
      vatRegistered: false,
    });

    expect(result.units[0].allocatedCostGel).toBe(5);
    expect(result.units[1].allocatedCostGel).toBe(5);
  });

  it("excludes import VAT from the landed cost total when VAT-registered", () => {
    const result = calculateLandedCost({
      units: [unit("a", 100)],
      costLines: [line(20, { isImportVat: true }), line(5)],
      allocationMethod: "by_quantity",
      vatRegistered: true,
    });

    expect(result.totalIndirectCostGel).toBe(5);
    expect(result.totalExcludedVatGel).toBe(20);
    expect(result.totalLandedCostGel).toBe(105);
  });

  it("includes import VAT in the landed cost total when not VAT-registered", () => {
    const result = calculateLandedCost({
      units: [unit("a", 100)],
      costLines: [line(20, { isImportVat: true }), line(5)],
      allocationMethod: "by_quantity",
      vatRegistered: false,
    });

    expect(result.totalIndirectCostGel).toBe(25);
    expect(result.totalExcludedVatGel).toBe(0);
    expect(result.totalLandedCostGel).toBe(125);
  });

  it("excludes a cost line whose type is marked not included in landed cost, regardless of VAT", () => {
    const result = calculateLandedCost({
      units: [unit("a", 100)],
      costLines: [line(15, { includeInLandedCost: false })],
      allocationMethod: "by_quantity",
      vatRegistered: false,
    });

    expect(result.totalIndirectCostGel).toBe(0);
    expect(result.totalExcludedVatGel).toBe(15);
  });

  it("sums cost lines regardless of their original currency once converted to GEL", () => {
    // One line entered in USD (already converted to amountGel by the caller)
    // and one entered in GEL mixed in the same shipment.
    const result = calculateLandedCost({
      units: [unit("a", 100)],
      costLines: [line(12.34), line(7.66)],
      allocationMethod: "by_quantity",
      vatRegistered: false,
    });

    expect(result.totalIndirectCostGel).toBe(20);
  });

  it("returns no allocation but still totals costs when there are no units yet", () => {
    const result = calculateLandedCost({
      units: [],
      costLines: [line(50)],
      allocationMethod: "by_value",
      vatRegistered: false,
    });

    expect(result.units).toEqual([]);
    expect(result.totalDirectCostGel).toBe(0);
    expect(result.totalIndirectCostGel).toBe(50);
    expect(result.totalLandedCostGel).toBe(50);
  });
});
