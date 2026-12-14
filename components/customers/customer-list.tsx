"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ka } from "@/lib/i18n/ka";
import { inputClass } from "@/lib/ui";
import type { Database } from "@/lib/database.types";

type Customer = Database["public"]["Tables"]["customers"]["Row"];

export function CustomerList({ customers }: { customers: Customer[] }) {
  const [query, setQuery] = useState("");
  const [showArchived, setShowArchived] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return customers.filter((c) => {
      if (!showArchived && c.archived) return false;
      if (!q) return true;
      return c.name.toLowerCase().includes(q);
    });
  }, [customers, query, showArchived]);

  return (
    <div>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={ka.stores.searchPlaceholder}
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
        <p className="py-8 text-center text-sm text-zinc-500">{ka.stores.empty}</p>
      ) : (
        <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white">
          {filtered.map((c) => (
            <li key={c.id}>
              <Link
                href={`/stores/${c.id}`}
                className="block px-4 py-3.5 active:bg-zinc-50"
              >
                <p className="truncate text-sm font-medium text-zinc-900">
                  {c.name}
                  {c.archived && (
                    <span className="ml-2 rounded bg-zinc-100 px-1.5 py-0.5 text-xs font-normal text-zinc-500">
                      {ka.common.archived}
                    </span>
                  )}
                </p>
                {c.contact_person && (
                  <p className="truncate text-sm text-zinc-500">{c.contact_person}</p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
