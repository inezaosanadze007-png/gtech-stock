"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ka } from "@/lib/i18n/ka";
import { inputClass } from "@/lib/ui";
import type { Database } from "@/lib/database.types";

type Product = Database["public"]["Tables"]["products"]["Row"];

export function ProductList({ products }: { products: Product[] }) {
  const [query, setQuery] = useState("");
  const [showArchived, setShowArchived] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (!showArchived && p.archived) return false;
      if (!q) return true;
      return (
        p.brand.toLowerCase().includes(q) ||
        p.model.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        (p.barcode ?? "").toLowerCase().includes(q)
      );
    });
  }, [products, query, showArchived]);

  return (
    <div>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={ka.products.searchPlaceholder}
        className={`${inputClass} mb-3`}
      />

      <label className="mb-3 flex items-center gap-2 text-sm text-zinc-600">
        <input
          type="checkbox"
          checked={showArchived}
          onChange={(e) => setShowArchived(e.target.checked)}
          className="h-4 w-4 rounded border-zinc-300"
        />
        {ka.common.showArchived}
      </label>

      {filtered.length === 0 ? (
        <p className="py-8 text-center text-sm text-zinc-500">{ka.products.empty}</p>
      ) : (
        <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white">
          {filtered.map((p) => (
            <li key={p.id}>
              <Link
                href={`/products/${p.id}`}
                className="block px-4 py-3.5 active:bg-zinc-50"
              >
                <p className="truncate text-sm font-medium text-zinc-900">
                  {p.brand} {p.model}
                  {p.archived && (
                    <span className="ml-2 rounded bg-zinc-100 px-1.5 py-0.5 text-xs font-normal text-zinc-500">
                      {ka.common.archived}
                    </span>
                  )}
                </p>
                <p className="truncate text-sm text-zinc-500">
                  {p.name}
                  {p.capacity ? ` · ${p.capacity}` : ""}
                  {p.barcode ? ` · ${p.barcode}` : ""}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
