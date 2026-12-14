"use server";

import { createClient } from "@/lib/supabase/server";
import {
  summarize,
  monthlySeries,
  byProduct,
  byStore,
  stockSummary,
  slowStock,
  warrantyRateByProduct,
  warrantyRateBySupplier,
  type Summary,
  type MonthlyPoint,
  type ByProductRow,
  type ByStoreRow,
  type StockSummary,
  type StockSnapshotRow,
  type WarrantyRateRow,
} from "@/lib/reports/aggregate";

export type ReportsData = {
  summary: Summary;
  monthly: MonthlyPoint[];
  byProduct: ByProductRow[];
  byStore: ByStoreRow[];
  stockSummary: StockSummary;
  slowStock: StockSnapshotRow[];
  warrantyByProduct: WarrantyRateRow[];
  warrantyBySupplier: WarrantyRateRow[];
};

export async function getReportsData(startDate: string, endDate: string): Promise<ReportsData> {
  const supabase = await createClient();

  const [{ data: marginRows }, { data: stockRows }, { data: warrantyRows }] = await Promise.all([
    supabase
      .from("v_sale_item_margins")
      .select("*")
      .gte("sale_date", startDate)
      .lte("sale_date", endDate),
    supabase.from("v_stock_snapshot").select("*"),
    supabase.from("v_unit_warranty_stats").select("*"),
  ]);

  const margins = marginRows ?? [];
  const stock = stockRows ?? [];
  const warranty = warrantyRows ?? [];

  return {
    summary: summarize(margins),
    monthly: monthlySeries(margins),
    byProduct: byProduct(margins),
    byStore: byStore(margins),
    stockSummary: stockSummary(stock),
    slowStock: slowStock(stock),
    warrantyByProduct: warrantyRateByProduct(warranty),
    warrantyBySupplier: warrantyRateBySupplier(warranty),
  };
}
