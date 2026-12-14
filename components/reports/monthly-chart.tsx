"use client";

import { useId, useState } from "react";
import { ka } from "@/lib/i18n/ka";
import { formatGel, formatPercent } from "@/lib/format";
import { ReportTable } from "./report-table";
import type { MonthlyPoint } from "@/lib/reports/aggregate";

// Both series are GEL amounts on one axis — never a dual-axis chart (see
// the dataviz skill's anti-patterns). Colors are categorical slots 1 & 2
// from the skill's reference palette, validated for this surface via
// scripts/validate_palette.js "#2a78d6,#eb6834" --mode light --surface "#ffffff".
const REVENUE_COLOR = "#2a78d6";
const MARGIN_COLOR = "#eb6834";

const WIDTH = 640;
const HEIGHT = 280;
const PADDING = { top: 16, right: 16, bottom: 28, left: 56 };

function formatMonthLabel(month: string): string {
  const [y, m] = month.split("-");
  return `${m}.${y}`;
}

function formatAxisNumber(n: number): string {
  return Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

function niceMax(value: number): number {
  if (value <= 0) return 10;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const normalized = value / magnitude;
  const niceNormalized = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;
  return niceNormalized * magnitude;
}

type Hovered = { index: number };

export function MonthlyChart({ data }: { data: MonthlyPoint[] }) {
  const [hovered, setHovered] = useState<Hovered | null>(null);
  const titleId = useId();

  const tableRows = data.map((d) => ({
    month: formatMonthLabel(d.month),
    revenueGel: d.revenueGel,
    marginGel: d.marginGel,
    marginPct: d.revenueGel > 0 ? (d.marginGel / d.revenueGel) * 100 : 0,
  }));

  const plotWidth = WIDTH - PADDING.left - PADDING.right;
  const plotHeight = HEIGHT - PADDING.top - PADDING.bottom;

  const maxValue = niceMax(Math.max(0, ...data.flatMap((d) => [d.revenueGel, d.marginGel])));
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => maxValue * f);

  function yFor(value: number): number {
    return PADDING.top + plotHeight - (value / maxValue) * plotHeight;
  }

  const groupWidth = data.length > 0 ? plotWidth / data.length : plotWidth;
  const barWidth = Math.max(4, Math.min(24, groupWidth / 2 - 4));
  const baseline = yFor(0);

  return (
    <section>
      <h3 id={titleId} className="mb-3 text-base font-semibold text-zinc-900">
        {ka.reports.monthlyChartTitle}
      </h3>

      {data.length === 0 ? (
        <p className="py-6 text-center text-sm text-zinc-500">{ka.reports.empty}</p>
      ) : (
        <div className="relative rounded-xl border border-zinc-200 bg-white p-4">
          <div className="mb-3 flex items-center gap-4 text-sm text-zinc-700">
            <span className="flex items-center gap-1.5">
              <span
                className="inline-block h-0.5 w-4 rounded-full"
                style={{ backgroundColor: REVENUE_COLOR }}
              />
              {ka.reports.legendRevenue}
            </span>
            <span className="flex items-center gap-1.5">
              <span
                className="inline-block h-0.5 w-4 rounded-full"
                style={{ backgroundColor: MARGIN_COLOR }}
              />
              {ka.reports.legendMargin}
            </span>
          </div>

          <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-labelledby={titleId} className="w-full">
            {yTicks.map((tick, i) => (
              <g key={i}>
                <line
                  x1={PADDING.left}
                  x2={WIDTH - PADDING.right}
                  y1={yFor(tick)}
                  y2={yFor(tick)}
                  stroke="#e1e0d9"
                  strokeWidth={1}
                />
                <text
                  x={PADDING.left - 8}
                  y={yFor(tick)}
                  textAnchor="end"
                  dominantBaseline="middle"
                  className="fill-zinc-400 text-[10px]"
                >
                  {formatAxisNumber(tick)}
                </text>
              </g>
            ))}

            {data.map((d, i) => {
              const groupX = PADDING.left + i * groupWidth;
              const revenueX = groupX + groupWidth / 2 - barWidth - 1;
              const marginX = groupX + groupWidth / 2 + 1;
              const revenueY = yFor(d.revenueGel);
              const marginY = yFor(d.marginGel);
              const isHovered = hovered?.index === i;

              return (
                <g key={d.month}>
                  <rect
                    x={revenueX}
                    y={revenueY}
                    width={barWidth}
                    height={Math.max(0, baseline - revenueY)}
                    rx={4}
                    fill={REVENUE_COLOR}
                    opacity={hovered && !isHovered ? 0.6 : 1}
                    tabIndex={0}
                    onMouseEnter={() => setHovered({ index: i })}
                    onMouseLeave={() => setHovered(null)}
                    onFocus={() => setHovered({ index: i })}
                    onBlur={() => setHovered(null)}
                  >
                    <title>
                      {formatMonthLabel(d.month)} · {ka.reports.legendRevenue}: {formatGel(d.revenueGel)}
                    </title>
                  </rect>
                  <rect
                    x={marginX}
                    y={marginY}
                    width={barWidth}
                    height={Math.max(0, baseline - marginY)}
                    rx={4}
                    fill={MARGIN_COLOR}
                    opacity={hovered && !isHovered ? 0.6 : 1}
                    tabIndex={0}
                    onMouseEnter={() => setHovered({ index: i })}
                    onMouseLeave={() => setHovered(null)}
                    onFocus={() => setHovered({ index: i })}
                    onBlur={() => setHovered(null)}
                  >
                    <title>
                      {formatMonthLabel(d.month)} · {ka.reports.legendMargin}: {formatGel(d.marginGel)}
                    </title>
                  </rect>
                  <text
                    x={groupX + groupWidth / 2}
                    y={HEIGHT - PADDING.bottom + 16}
                    textAnchor="middle"
                    className="fill-zinc-400 text-[10px]"
                  >
                    {formatMonthLabel(d.month)}
                  </text>
                </g>
              );
            })}

            <line
              x1={PADDING.left}
              x2={WIDTH - PADDING.right}
              y1={baseline}
              y2={baseline}
              stroke="#c3c2b7"
              strokeWidth={1}
            />
          </svg>

          {hovered && (
            <div
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-[calc(100%+8px)] rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs shadow-sm"
              style={{
                left: `${((PADDING.left + hovered.index * groupWidth + groupWidth / 2) / WIDTH) * 100}%`,
                top: `${(Math.min(yFor(data[hovered.index].revenueGel), yFor(data[hovered.index].marginGel)) / HEIGHT) * 100}%`,
              }}
            >
              <p className="font-medium text-zinc-900">{formatMonthLabel(data[hovered.index].month)}</p>
              <p className="text-zinc-600">
                {ka.reports.legendRevenue}: <span className="font-medium text-zinc-900">{formatGel(data[hovered.index].revenueGel)}</span>
              </p>
              <p className="text-zinc-600">
                {ka.reports.legendMargin}: <span className="font-medium text-zinc-900">{formatGel(data[hovered.index].marginGel)}</span>
              </p>
            </div>
          )}
        </div>
      )}

      <div className="mt-4">
        <ReportTable
          title={ka.reports.tables.monthly.title}
          filename="monthly-revenue-margin.xlsx"
          columns={[
            { key: "month", label: ka.reports.tables.monthly.month },
            {
              key: "revenueGel",
              label: ka.reports.tables.monthly.revenue,
              align: "right",
              format: (v) => formatGel(v as number),
            },
            {
              key: "marginGel",
              label: ka.reports.tables.monthly.margin,
              align: "right",
              format: (v) => formatGel(v as number),
            },
            {
              key: "marginPct",
              label: ka.reports.tables.monthly.marginPct,
              align: "right",
              format: (v) => formatPercent(v as number),
            },
          ]}
          rows={tableRows}
        />
      </div>
    </section>
  );
}
