// Pure landed-cost allocation. No IO — see CLAUDE.md "Landed cost".
// Totals must match exactly after rounding, so indirect cost is allocated
// in integer cents and the last unit absorbs whatever remainder is left
// over from rounding every other unit's share.

export type AllocationMethod = "by_value" | "by_quantity";

export type LandedCostUnit = {
  id: string;
  unitCostGel: number;
};

export type LandedCostLine = {
  amountGel: number;
  includeInLandedCost: boolean;
  isImportVat: boolean;
};

export type LandedCostInput = {
  // Order matters: pass units sorted by created_at asc, id asc — the LAST
  // element absorbs the rounding remainder.
  units: LandedCostUnit[];
  costLines: LandedCostLine[];
  allocationMethod: AllocationMethod;
  vatRegistered: boolean;
};

export type LandedCostUnitResult = {
  id: string;
  unitCostGel: number;
  allocatedCostGel: number;
  landedCostGel: number;
};

export type LandedCostResult = {
  units: LandedCostUnitResult[];
  totalDirectCostGel: number;
  totalIndirectCostGel: number;
  totalExcludedVatGel: number;
  totalLandedCostGel: number;
};

function isEligible(line: LandedCostLine, vatRegistered: boolean): boolean {
  if (!line.includeInLandedCost) return false;
  if (vatRegistered && line.isImportVat) return false;
  return true;
}

function toCents(gel: number): number {
  return Math.round(gel * 100);
}

function fromCents(cents: number): number {
  return cents / 100;
}

// Splits `totalCents` across `n` units as evenly as possible; the last
// unit gets whatever remainder is left after flooring the equal share.
function splitEqually(totalCents: number, n: number): number[] {
  const base = Math.floor(totalCents / n);
  const remainder = totalCents - base * n;
  const cents = new Array<number>(n).fill(base);
  cents[n - 1] += remainder;
  return cents;
}

// Splits `totalCents` proportionally to `weights` (same length as the
// result). Every unit but the last is rounded independently; the last
// unit takes the difference so the total always matches exactly.
function splitByWeight(totalCents: number, weights: number[]): number[] {
  const n = weights.length;
  const cents = new Array<number>(n).fill(0);
  let allocated = 0;
  for (let i = 0; i < n - 1; i++) {
    const share = Math.round(totalCents * weights[i]);
    cents[i] = share;
    allocated += share;
  }
  cents[n - 1] = totalCents - allocated;
  return cents;
}

export function calculateLandedCost(input: LandedCostInput): LandedCostResult {
  const { units, costLines, allocationMethod, vatRegistered } = input;

  let totalIndirectCostGel = 0;
  let totalExcludedVatGel = 0;
  for (const line of costLines) {
    if (isEligible(line, vatRegistered)) {
      totalIndirectCostGel += line.amountGel;
    } else {
      totalExcludedVatGel += line.amountGel;
    }
  }

  const totalDirectCostGel = units.reduce((sum, u) => sum + u.unitCostGel, 0);

  if (units.length === 0) {
    return {
      units: [],
      totalDirectCostGel,
      totalIndirectCostGel,
      totalExcludedVatGel,
      totalLandedCostGel: totalDirectCostGel + totalIndirectCostGel,
    };
  }

  const totalCents = toCents(totalIndirectCostGel);

  let allocatedCents: number[];
  if (allocationMethod === "by_quantity" || totalDirectCostGel === 0) {
    allocatedCents = splitEqually(totalCents, units.length);
  } else {
    const weights = units.map((u) => u.unitCostGel / totalDirectCostGel);
    allocatedCents = splitByWeight(totalCents, weights);
  }

  const resultUnits: LandedCostUnitResult[] = units.map((unit, i) => {
    const allocatedCostGel = fromCents(allocatedCents[i]);
    return {
      id: unit.id,
      unitCostGel: unit.unitCostGel,
      allocatedCostGel,
      landedCostGel: unit.unitCostGel + allocatedCostGel,
    };
  });

  return {
    units: resultUnits,
    totalDirectCostGel,
    totalIndirectCostGel,
    totalExcludedVatGel,
    totalLandedCostGel: totalDirectCostGel + totalIndirectCostGel,
  };
}
