// Pure aggregation over the reporting views' raw rows. No IO — see
// app/actions/reports.ts for the fetch + date-range filtering. Keeping
// this pure and colocated with tests follows lib/landed-cost/calculate.ts's
// convention.

export type SaleItemMarginRow = {
  sale_date: string;
  customer_id: string;
  customer_name: string;
  product_id: string;
  product_label: string;
  price_gel: number;
  landed_cost_gel: number;
  margin_gel: number;
};

export type StockSnapshotRow = {
  unit_id: string;
  serial: string;
  product_label: string;
  supplier_name: string;
  landed_cost_gel: number;
  days_in_stock: number;
};

export type WarrantyStatsRow = {
  product_id: string;
  product_label: string;
  supplier_id: string;
  supplier_name: string;
  has_claim: boolean;
};

export type Summary = {
  revenueGel: number;
  cogsGel: number;
  marginGel: number;
  marginPct: number;
  unitsSold: number;
};

export function summarize(rows: SaleItemMarginRow[]): Summary {
  const revenueGel = rows.reduce((sum, r) => sum + r.price_gel, 0);
  const cogsGel = rows.reduce((sum, r) => sum + r.landed_cost_gel, 0);
  const marginGel = rows.reduce((sum, r) => sum + r.margin_gel, 0);
  return {
    revenueGel,
    cogsGel,
    marginGel,
    marginPct: revenueGel > 0 ? (marginGel / revenueGel) * 100 : 0,
    unitsSold: rows.length,
  };
}

export type MonthlyPoint = {
  month: string; // "YYYY-MM"
  revenueGel: number;
  marginGel: number;
};

export function monthlySeries(rows: SaleItemMarginRow[]): MonthlyPoint[] {
  const byMonth = new Map<string, { revenueGel: number; marginGel: number }>();

  for (const row of rows) {
    const month = row.sale_date.slice(0, 7);
    const existing = byMonth.get(month) ?? { revenueGel: 0, marginGel: 0 };
    existing.revenueGel += row.price_gel;
    existing.marginGel += row.margin_gel;
    byMonth.set(month, existing);
  }

  return [...byMonth.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, v]) => ({ month, ...v }));
}

export type ByProductRow = {
  productId: string;
  productLabel: string;
  revenueGel: number;
  cogsGel: number;
  marginGel: number;
  marginPct: number;
  unitsSold: number;
};

export function byProduct(rows: SaleItemMarginRow[]): ByProductRow[] {
  const groups = new Map<string, SaleItemMarginRow[]>();
  for (const row of rows) {
    const list = groups.get(row.product_id);
    if (list) list.push(row);
    else groups.set(row.product_id, [row]);
  }

  return [...groups.entries()]
    .map(([productId, group]) => {
      const s = summarize(group);
      return {
        productId,
        productLabel: group[0].product_label,
        revenueGel: s.revenueGel,
        cogsGel: s.cogsGel,
        marginGel: s.marginGel,
        marginPct: s.marginPct,
        unitsSold: s.unitsSold,
      };
    })
    .sort((a, b) => b.marginGel - a.marginGel);
}

export type ByStoreRow = {
  customerId: string;
  customerName: string;
  revenueGel: number;
  marginGel: number;
  marginPct: number;
};

export function byStore(rows: SaleItemMarginRow[]): ByStoreRow[] {
  const groups = new Map<string, SaleItemMarginRow[]>();
  for (const row of rows) {
    const list = groups.get(row.customer_id);
    if (list) list.push(row);
    else groups.set(row.customer_id, [row]);
  }

  return [...groups.entries()]
    .map(([customerId, group]) => {
      const s = summarize(group);
      return {
        customerId,
        customerName: group[0].customer_name,
        revenueGel: s.revenueGel,
        marginGel: s.marginGel,
        marginPct: s.marginPct,
      };
    })
    .sort((a, b) => b.marginGel - a.marginGel);
}

export type StockSummary = {
  stockValueGel: number;
  unitsInStock: number;
};

export function stockSummary(rows: StockSnapshotRow[]): StockSummary {
  return {
    stockValueGel: rows.reduce((sum, r) => sum + r.landed_cost_gel, 0),
    unitsInStock: rows.length,
  };
}

export function slowStock(rows: StockSnapshotRow[], thresholdDays = 60): StockSnapshotRow[] {
  return rows
    .filter((r) => r.days_in_stock >= thresholdDays)
    .sort((a, b) => b.days_in_stock - a.days_in_stock);
}

export type WarrantyRateRow = {
  id: string;
  label: string;
  sold: number;
  claimed: number;
  ratePct: number;
};

function warrantyRateBy(
  rows: WarrantyStatsRow[],
  idKey: "product_id" | "supplier_id",
  labelKey: "product_label" | "supplier_name",
): WarrantyRateRow[] {
  const groups = new Map<string, WarrantyStatsRow[]>();
  for (const row of rows) {
    const key = row[idKey];
    const list = groups.get(key);
    if (list) list.push(row);
    else groups.set(key, [row]);
  }

  return [...groups.entries()]
    .map(([id, group]) => {
      const sold = group.length;
      const claimed = group.filter((r) => r.has_claim).length;
      return {
        id,
        label: group[0][labelKey],
        sold,
        claimed,
        ratePct: sold > 0 ? (claimed / sold) * 100 : 0,
      };
    })
    .sort((a, b) => b.ratePct - a.ratePct);
}

export function warrantyRateByProduct(rows: WarrantyStatsRow[]): WarrantyRateRow[] {
  return warrantyRateBy(rows, "product_id", "product_label");
}

export function warrantyRateBySupplier(rows: WarrantyStatsRow[]): WarrantyRateRow[] {
  return warrantyRateBy(rows, "supplier_id", "supplier_name");
}
