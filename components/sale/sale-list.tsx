"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ka } from "@/lib/i18n/ka";
import { inputClass } from "@/lib/ui";
import { formatDate, formatGel } from "@/lib/format";
import type { Database } from "@/lib/database.types";

type Sale = Database["public"]["Tables"]["sales"]["Row"];

export function SaleList({
  sales,
  customerNameById,
  serialsById,
  totalById,
}: {
  sales: Sale[];
  customerNameById: Map<string, string>;
  serialsById: Map<string, string[]>;
  totalById: Map<string, number>;
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sales;
    return sales.filter((s) => {
      const customerName = customerNameById.get(s.customer_id) ?? "";
      if (customerName.toLowerCase().includes(q)) return true;
      if ((s.invoice_no ?? "").toLowerCase().includes(q)) return true;
      const serials = serialsById.get(s.id) ?? [];
      return serials.some((serial) => serial.toLowerCase().includes(q));
    });
  }, [sales, query, customerNameById, serialsById]);

  const sorted = [...filtered].sort((a, b) => b.date.localeCompare(a.date));

  if (sales.length === 0) {
    return <p className="py-8 text-center text-sm text-zinc-500">{ka.sale.empty}</p>;
  }

  return (
    <div>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={ka.sale.searchPlaceholder}
        className={`${inputClass} mb-3`}
      />

      {sorted.length === 0 ? (
        <p className="py-8 text-center text-sm text-zinc-500">{ka.sale.empty}</p>
      ) : (
        <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white">
          {sorted.map((sale) => (
            <li key={sale.id}>
              <Link
                href={`/sale/${sale.id}`}
                className="flex items-center justify-between px-4 py-3.5 active:bg-zinc-50"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-zinc-900">
                    {customerNameById.get(sale.customer_id) ?? ""}
                    {sale.invoice_no && ` · №${sale.invoice_no}`}
                  </p>
                  <p className="truncate text-sm text-zinc-500">{formatDate(sale.date)}</p>
                </div>
                <p className="shrink-0 text-sm font-medium text-zinc-900">
                  {formatGel(totalById.get(sale.id) ?? 0)}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
