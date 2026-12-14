"use client";

import { useState } from "react";
import { ka } from "@/lib/i18n/ka";
import { formatDate, formatRate } from "@/lib/format";
import { ShipmentForm } from "@/components/stock-in/shipment-form";
import type { AllocationMethod, Database } from "@/lib/database.types";

type Shipment = Database["public"]["Tables"]["shipments"]["Row"];
type Supplier = Pick<Database["public"]["Tables"]["suppliers"]["Row"], "id" | "name">;

const allocationLabel: Record<AllocationMethod, string> = {
  by_value: ka.settings.allocationByValue,
  by_quantity: ka.settings.allocationByQuantity,
};

export function ShipmentHeader({
  shipment,
  supplierName,
  suppliers,
}: {
  shipment: Shipment;
  supplierName: string;
  suppliers: Supplier[];
}) {
  const [editing, setEditing] = useState(false);
  const isDraft = shipment.status === "draft";

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-4">
      <div className="mb-3 flex items-start justify-between">
        <div>
          <p className="text-base font-semibold text-zinc-900">
            {supplierName}
            {shipment.supplier_invoice_no && ` · №${shipment.supplier_invoice_no}`}
          </p>
          <p className="text-sm text-zinc-500">{formatDate(shipment.date)}</p>
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
            isDraft ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700"
          }`}
        >
          {isDraft ? ka.stockIn.statusDraft : ka.stockIn.statusFinalized}
        </span>
      </div>

      {!editing && (
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-zinc-600">
          <span>
            {ka.stockIn.allocationMethod}: {allocationLabel[shipment.allocation_method]}
          </span>
          <span>
            {ka.stockIn.rate}: {formatRate(shipment.rate)}
          </span>
        </div>
      )}

      {isDraft && !editing && (
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="mt-3 text-sm font-medium text-accent"
        >
          {ka.common.edit}
        </button>
      )}

      {isDraft && editing && (
        <div className="mt-3">
          <ShipmentForm
            suppliers={suppliers}
            defaultAllocation={shipment.allocation_method}
            shipment={shipment}
            onSaved={() => setEditing(false)}
          />
        </div>
      )}
    </section>
  );
}
