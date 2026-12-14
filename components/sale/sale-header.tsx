"use client";

import { useState } from "react";
import { ka } from "@/lib/i18n/ka";
import { formatDate, formatRate } from "@/lib/format";
import { SaleForm } from "@/components/sale/sale-form";
import type { Database } from "@/lib/database.types";

type Sale = Database["public"]["Tables"]["sales"]["Row"];
type Customer = Pick<Database["public"]["Tables"]["customers"]["Row"], "id" | "name">;

export function SaleHeader({
  sale,
  customerName,
  customers,
}: {
  sale: Sale;
  customerName: string;
  customers: Customer[];
}) {
  const [editing, setEditing] = useState(false);

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-4">
      <div className="mb-3">
        <p className="text-base font-semibold text-zinc-900">
          {customerName}
          {sale.invoice_no && ` · №${sale.invoice_no}`}
        </p>
        <p className="text-sm text-zinc-500">{formatDate(sale.date)}</p>
      </div>

      {!editing && (
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-zinc-600">
          <span>
            {ka.sale.rate}: {formatRate(sale.rate)}
          </span>
        </div>
      )}

      {!editing && (
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="mt-3 text-sm font-medium text-accent"
        >
          {ka.common.edit}
        </button>
      )}

      {editing && (
        <div className="mt-3">
          <SaleForm customers={customers} sale={sale} onSaved={() => setEditing(false)} />
        </div>
      )}
    </section>
  );
}
