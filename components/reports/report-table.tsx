"use client";

import * as XLSX from "xlsx";
import { ka } from "@/lib/i18n/ka";

export type ReportColumn<T> = {
  key: keyof T;
  label: string;
  align?: "left" | "right";
  format?: (value: T[keyof T]) => string;
};

export function ReportTable<T extends Record<string, unknown>>({
  title,
  columns,
  rows,
  filename,
}: {
  title: string;
  columns: ReportColumn<T>[];
  rows: T[];
  filename: string;
}) {
  function handleExport() {
    const data = rows.map((row) => {
      const obj: Record<string, unknown> = {};
      for (const col of columns) {
        obj[col.label] = row[col.key];
      }
      return obj;
    });

    const sheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, sheet, "Sheet1");
    XLSX.writeFile(workbook, filename);
  }

  return (
    <section>
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-zinc-900">{title}</h3>
        <button
          type="button"
          onClick={handleExport}
          disabled={rows.length === 0}
          className="shrink-0 text-sm font-medium text-accent underline disabled:opacity-50"
        >
          {ka.reports.exportButton}
        </button>
      </div>

      {rows.length === 0 ? (
        <p className="py-6 text-center text-sm text-zinc-500">{ka.reports.empty}</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-200">
                {columns.map((col) => (
                  <th
                    key={String(col.key)}
                    className={`whitespace-nowrap px-3 py-2 font-medium text-zinc-500 ${
                      col.align === "right" ? "text-right" : "text-left"
                    }`}
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {rows.map((row, i) => (
                <tr key={i}>
                  {columns.map((col) => (
                    <td
                      key={String(col.key)}
                      className={`whitespace-nowrap px-3 py-2 tabular-nums text-zinc-800 ${
                        col.align === "right" ? "text-right" : "text-left"
                      }`}
                    >
                      {col.format ? col.format(row[col.key]) : String(row[col.key] ?? "")}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
