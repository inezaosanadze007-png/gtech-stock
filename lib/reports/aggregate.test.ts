import { describe, expect, it } from "vitest";
import {
  summarize,
  monthlySeries,
  byProduct,
  byStore,
  stockSummary,
  slowStock,
  warrantyRateByProduct,
  warrantyRateBySupplier,
  type SaleItemMarginRow,
  type StockSnapshotRow,
  type WarrantyStatsRow,
} from "./aggregate";

function saleItem(overrides: Partial<SaleItemMarginRow> = {}): SaleItemMarginRow {
  return {
    sale_date: "2026-03-10",
    customer_id: "cust-1",
    customer_name: "Store A",
    product_id: "prod-1",
    product_label: "Samsung 870",
    price_gel: 100,
    landed_cost_gel: 60,
    margin_gel: 40,
    ...overrides,
  };
}

describe("summarize", () => {
  it("sums revenue/cogs/margin and computes margin %", () => {
    const rows = [saleItem(), saleItem({ price_gel: 200, landed_cost_gel: 120, margin_gel: 80 })];
    expect(summarize(rows)).toEqual({
      revenueGel: 300,
      cogsGel: 180,
      marginGel: 120,
      marginPct: 40,
      unitsSold: 2,
    });
  });

  it("guards divide-by-zero when there's no revenue", () => {
    expect(summarize([]).marginPct).toBe(0);
  });
});

describe("monthlySeries", () => {
  it("buckets by YYYY-MM and sorts ascending", () => {
    const rows = [
      saleItem({ sale_date: "2026-03-05", price_gel: 100, margin_gel: 40 }),
      saleItem({ sale_date: "2026-01-20", price_gel: 50, margin_gel: 10 }),
      saleItem({ sale_date: "2026-03-28", price_gel: 30, margin_gel: 5 }),
    ];
    expect(monthlySeries(rows)).toEqual([
      { month: "2026-01", revenueGel: 50, marginGel: 10 },
      { month: "2026-03", revenueGel: 130, marginGel: 45 },
    ]);
  });
});

describe("byProduct", () => {
  it("groups by product and sorts by margin desc", () => {
    const rows = [
      saleItem({ product_id: "a", product_label: "A", margin_gel: 10 }),
      saleItem({ product_id: "b", product_label: "B", margin_gel: 50 }),
      saleItem({ product_id: "a", product_label: "A", margin_gel: 10 }),
    ];
    const result = byProduct(rows);
    expect(result.map((r) => r.productId)).toEqual(["b", "a"]);
    expect(result[1].unitsSold).toBe(2);
    expect(result[1].marginGel).toBe(20);
  });
});

describe("byStore", () => {
  it("groups by customer and sorts by margin desc", () => {
    const rows = [
      saleItem({ customer_id: "x", customer_name: "X", margin_gel: 5 }),
      saleItem({ customer_id: "y", customer_name: "Y", margin_gel: 90 }),
    ];
    const result = byStore(rows);
    expect(result.map((r) => r.customerId)).toEqual(["y", "x"]);
  });
});

function stockRow(overrides: Partial<StockSnapshotRow> = {}): StockSnapshotRow {
  return {
    unit_id: "u1",
    serial: "SN1",
    product_label: "Samsung 870",
    supplier_name: "Supplier X",
    landed_cost_gel: 60,
    days_in_stock: 10,
    ...overrides,
  };
}

describe("stockSummary", () => {
  it("sums landed cost and counts units", () => {
    expect(stockSummary([stockRow({ landed_cost_gel: 60 }), stockRow({ landed_cost_gel: 40 })])).toEqual({
      stockValueGel: 100,
      unitsInStock: 2,
    });
  });
});

describe("slowStock", () => {
  it("filters by threshold and sorts oldest first", () => {
    const rows = [
      stockRow({ unit_id: "a", days_in_stock: 10 }),
      stockRow({ unit_id: "b", days_in_stock: 90 }),
      stockRow({ unit_id: "c", days_in_stock: 60 }),
    ];
    expect(slowStock(rows).map((r) => r.unit_id)).toEqual(["b", "c"]);
  });
});

function warrantyRow(overrides: Partial<WarrantyStatsRow> = {}): WarrantyStatsRow {
  return {
    product_id: "p1",
    product_label: "Samsung 870",
    supplier_id: "s1",
    supplier_name: "Supplier X",
    has_claim: false,
    ...overrides,
  };
}

describe("warrantyRateByProduct", () => {
  it("computes claimed/sold per product", () => {
    const rows = [
      warrantyRow({ product_id: "p1", has_claim: true }),
      warrantyRow({ product_id: "p1", has_claim: false }),
      warrantyRow({ product_id: "p2", has_claim: false }),
    ];
    const result = warrantyRateByProduct(rows);
    const p1 = result.find((r) => r.id === "p1")!;
    expect(p1).toMatchObject({ sold: 2, claimed: 1, ratePct: 50 });
  });
});

describe("warrantyRateBySupplier", () => {
  it("computes claimed/sold per supplier", () => {
    const rows = [
      warrantyRow({ supplier_id: "s1", has_claim: true }),
      warrantyRow({ supplier_id: "s1", has_claim: true }),
    ];
    const result = warrantyRateBySupplier(rows);
    expect(result[0]).toMatchObject({ id: "s1", sold: 2, claimed: 2, ratePct: 100 });
  });
});
