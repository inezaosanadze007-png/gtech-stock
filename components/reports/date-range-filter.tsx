"use client";

import { ka } from "@/lib/i18n/ka";
import { inputClass } from "@/lib/ui";

export type Preset = "this_month" | "last_month" | "this_year" | "custom";

const PRESETS: Preset[] = ["this_month", "last_month", "this_year", "custom"];

const PRESET_LABELS: Record<Preset, string> = {
  this_month: ka.reports.filter.thisMonth,
  last_month: ka.reports.filter.lastMonth,
  this_year: ka.reports.filter.thisYear,
  custom: ka.reports.filter.custom,
};

export function DateRangeFilter({
  preset,
  customStart,
  customEnd,
  onPresetChange,
  onCustomStartChange,
  onCustomEndChange,
}: {
  preset: Preset;
  customStart: string;
  customEnd: string;
  onPresetChange: (preset: Preset) => void;
  onCustomStartChange: (value: string) => void;
  onCustomEndChange: (value: string) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPresetChange(p)}
            className={`rounded-lg px-3 py-2 text-sm font-medium ${
              preset === p
                ? "bg-accent text-white"
                : "border border-zinc-300 text-zinc-700 active:bg-zinc-50"
            }`}
          >
            {PRESET_LABELS[p]}
          </button>
        ))}
      </div>

      {preset === "custom" && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-zinc-500">{ka.reports.filter.from}</span>
          <input
            type="date"
            value={customStart}
            max={customEnd}
            onChange={(e) => onCustomStartChange(e.target.value)}
            className={inputClass}
          />
          <span className="text-sm text-zinc-500">{ka.reports.filter.to}</span>
          <input
            type="date"
            value={customEnd}
            min={customStart}
            onChange={(e) => onCustomEndChange(e.target.value)}
            className={inputClass}
          />
        </div>
      )}
    </div>
  );
}
