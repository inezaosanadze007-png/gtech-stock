"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ka } from "@/lib/i18n/ka";
import { formatDate } from "@/lib/format";
import type { Database, WarrantyClaimStatus } from "@/lib/database.types";

type Claim = Database["public"]["Tables"]["warranty_claims"]["Row"] & {
  units: {
    serial: string;
    products: { brand: string; model: string } | null;
  } | null;
};

const CLAIM_STATUSES: WarrantyClaimStatus[] = [
  "open",
  "sent_to_supplier",
  "repaired",
  "replaced",
  "refunded",
  "rejected",
];

export function ClaimsList({ claims }: { claims: Claim[] }) {
  const [status, setStatus] = useState<WarrantyClaimStatus | "all">("all");

  const filtered = useMemo(
    () => (status === "all" ? claims : claims.filter((c) => c.status === status)),
    [claims, status],
  );

  return (
    <div>
      <div className="mb-4 flex items-center gap-2">
        <label htmlFor="statusFilter" className="text-sm font-medium text-zinc-700">
          {ka.warrantyClaims.filterByStatus}
        </label>
        <select
          id="statusFilter"
          value={status}
          onChange={(e) => setStatus(e.target.value as WarrantyClaimStatus | "all")}
          className="rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900"
        >
          <option value="all">{ka.warrantyClaims.allStatuses}</option>
          {CLAIM_STATUSES.map((s) => (
            <option key={s} value={s}>
              {ka.warrantyClaims.statusLabels[s]}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <p className="py-8 text-center text-sm text-zinc-500">{ka.warrantyClaims.empty}</p>
      ) : (
        <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white">
          {filtered.map((claim) => (
            <li key={claim.id}>
              <Link
                href={`/lookup?serial=${encodeURIComponent(claim.units?.serial ?? "")}`}
                className="block px-4 py-3.5 active:bg-zinc-50"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-medium text-zinc-900">
                    {claim.units?.products
                      ? `${claim.units.products.brand} ${claim.units.products.model}`
                      : ""}
                    {claim.units?.serial ? ` · ${claim.units.serial}` : ""}
                  </p>
                  <span className="shrink-0 rounded bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600">
                    {ka.warrantyClaims.statusLabels[claim.status]}
                  </span>
                </div>
                <p className="truncate text-sm text-zinc-500">
                  {formatDate(claim.date_received)} · {claim.issue}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
