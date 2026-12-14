"use client";

import { useState } from "react";
import { ka } from "@/lib/i18n/ka";
import { formatGel, formatPercent } from "@/lib/format";
import { getReportsData, type ReportsData } from "@/app/actions/reports";
import { getPresetRange, type RangePreset } from "@/lib/reports/date-range";
import { DateRangeFilter, type Preset } from "./date-range-filter";
import { StatCard } from "./stat-card";
import { MonthlyChart } from "./monthly-chart";
import { ReportTable } from "./report-table";

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function ReportsScreen({ initialData }: { initialData: ReportsData }) {
  const [preset, setPreset] = useState<Preset>("this_month");
  const [customStart, setCustomStart] = useState(todayIso());
  const [customEnd, setCustomEnd] = useState(todayIso());
  const [data, setData] = useState<ReportsData>(initialData);
  const [loading, setLoading] = useState(false);

  async function loadRange(start: string, end: string) {
    setLoading(true);
    const result = await getReportsData(start, end);
    setData(result);
    setLoading(false);
  }

  function handlePresetChange(next: Preset) {
    setPreset(next);
    if (next === "custom") {
      loadRange(customStart, customEnd);
    } else {
      const range = getPresetRange(next as RangePreset, todayIso());
      loadRange(range.start, range.end);
    }
  }

  function handleCustomStartChange(value: string) {
    setCustomStart(value);
    loadRange(value, customEnd);
  }

  function handleCustomEndChange(value: string) {
    setCustomEnd(value);
    loadRange(customStart, value);
  }

  return (
    <div className={`space-y-8 transition-opacity ${loading ? "opacity-60" : ""}`}>
      <DateRangeFilter
        preset={preset}
        customStart={customStart}
        customEnd={customEnd}
        onPresetChange={handlePresetChange}
        onCustomStartChange={handleCustomStartChange}
        onCustomEndChange={handleCustomEndChange}
      />

      <section className="space-y-6">
        <h2 className="text-lg font-semibold text-zinc-900">{ka.reports.periodSection}</h2>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard label={ka.reports.cards.revenue} value={formatGel(data.summary.revenueGel)} />
          <StatCard label={ka.reports.cards.cogs} value={formatGel(data.summary.cogsGel)} />
          <StatCard
            label={ka.reports.cards.margin}
            value={`${formatGel(data.summary.marginGel)} · ${formatPercent(data.summary.marginPct)}`}
          />
          <StatCard label={ka.reports.cards.unitsSold} value={String(data.summary.unitsSold)} />
        </div>

        <MonthlyChart data={data.monthly} />

        <ReportTable
          title={ka.reports.tables.byProduct.title}
          filename="margin-by-product.xlsx"
          columns={[
            { key: "productLabel", label: ka.reports.tables.byProduct.product },
            {
              key: "revenueGel",
              label: ka.reports.tables.byProduct.revenue,
              align: "right",
              format: (v) => formatGel(v as number),
            },
            {
              key: "cogsGel",
              label: ka.reports.tables.byProduct.cogs,
              align: "right",
              format: (v) => formatGel(v as number),
            },
            {
              key: "marginGel",
              label: ka.reports.tables.byProduct.margin,
              align: "right",
              format: (v) => formatGel(v as number),
            },
            {
              key: "marginPct",
              label: ka.reports.tables.byProduct.marginPct,
              align: "right",
              format: (v) => formatPercent(v as number),
            },
            { key: "unitsSold", label: ka.reports.tables.byProduct.unitsSold, align: "right" },
          ]}
          rows={data.byProduct}
        />

        <ReportTable
          title={ka.reports.tables.byStore.title}
          filename="revenue-by-store.xlsx"
          columns={[
            { key: "customerName", label: ka.reports.tables.byStore.store },
            {
              key: "revenueGel",
              label: ka.reports.tables.byStore.revenue,
              align: "right",
              format: (v) => formatGel(v as number),
            },
            {
              key: "marginGel",
              label: ka.reports.tables.byStore.margin,
              align: "right",
              format: (v) => formatGel(v as number),
            },
            {
              key: "marginPct",
              label: ka.reports.tables.byStore.marginPct,
              align: "right",
              format: (v) => formatPercent(v as number),
            },
          ]}
          rows={data.byStore}
        />
      </section>

      <div className="border-t border-zinc-200 pt-8">
        <section className="space-y-6">
          <h2 className="text-lg font-semibold text-zinc-900">{ka.reports.currentSection}</h2>

          <div className="grid grid-cols-2 gap-3">
            <StatCard label={ka.reports.cards.stockValue} value={formatGel(data.stockSummary.stockValueGel)} />
            <StatCard label={ka.reports.cards.unitsInStock} value={String(data.stockSummary.unitsInStock)} />
          </div>

          <ReportTable
            title={ka.reports.tables.slowStock.title}
            filename="slow-stock.xlsx"
            columns={[
              { key: "serial", label: ka.reports.tables.slowStock.serial },
              { key: "product_label", label: ka.reports.tables.slowStock.product },
              { key: "supplier_name", label: ka.reports.tables.slowStock.supplier },
              { key: "days_in_stock", label: ka.reports.tables.slowStock.daysInStock, align: "right" },
              {
                key: "landed_cost_gel",
                label: ka.reports.tables.slowStock.landedCost,
                align: "right",
                format: (v) => formatGel(v as number),
              },
            ]}
            rows={data.slowStock}
          />

          <ReportTable
            title={ka.reports.tables.warrantyByProduct.title}
            filename="warranty-by-product.xlsx"
            columns={[
              { key: "label", label: ka.reports.tables.warrantyByProduct.product },
              { key: "sold", label: ka.reports.tables.warrantyByProduct.sold, align: "right" },
              { key: "claimed", label: ka.reports.tables.warrantyByProduct.claimed, align: "right" },
              {
                key: "ratePct",
                label: ka.reports.tables.warrantyByProduct.ratePct,
                align: "right",
                format: (v) => formatPercent(v as number),
              },
            ]}
            rows={data.warrantyByProduct}
          />

          <ReportTable
            title={ka.reports.tables.warrantyBySupplier.title}
            filename="warranty-by-supplier.xlsx"
            columns={[
              { key: "label", label: ka.reports.tables.warrantyBySupplier.supplier },
              { key: "sold", label: ka.reports.tables.warrantyBySupplier.sold, align: "right" },
              { key: "claimed", label: ka.reports.tables.warrantyBySupplier.claimed, align: "right" },
              {
                key: "ratePct",
                label: ka.reports.tables.warrantyBySupplier.ratePct,
                align: "right",
                format: (v) => formatPercent(v as number),
              },
            ]}
            rows={data.warrantyBySupplier}
          />
        </section>
      </div>
    </div>
  );
}
