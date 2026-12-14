import Link from "next/link";
import { ka } from "@/lib/i18n/ka";
import { formatDate, formatGel } from "@/lib/format";
import type { Database } from "@/lib/database.types";

type Shipment = Database["public"]["Tables"]["shipments"]["Row"];

export function ShipmentList({
  shipments,
  supplierNameById,
  landedCostById,
}: {
  shipments: Shipment[];
  supplierNameById: Map<string, string>;
  landedCostById: Map<string, number>;
}) {
  if (shipments.length === 0) {
    return <p className="py-8 text-center text-sm text-zinc-500">{ka.stockIn.empty}</p>;
  }

  const sorted = [...shipments].sort((a, b) => {
    if (a.status !== b.status) return a.status === "draft" ? -1 : 1;
    return b.date.localeCompare(a.date);
  });

  return (
    <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white">
      {sorted.map((shipment) => (
        <li key={shipment.id}>
          <Link
            href={`/stock-in/${shipment.id}`}
            className="flex items-center justify-between px-4 py-3.5 active:bg-zinc-50"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-zinc-900">
                {supplierNameById.get(shipment.supplier_id) ?? ""}
                {shipment.supplier_invoice_no && ` · №${shipment.supplier_invoice_no}`}
              </p>
              <p className="truncate text-sm text-zinc-500">{formatDate(shipment.date)}</p>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-sm font-medium text-zinc-900">
                {formatGel(landedCostById.get(shipment.id) ?? 0)}
              </p>
              <span
                className={`text-xs ${
                  shipment.status === "draft" ? "text-amber-600" : "text-green-600"
                }`}
              >
                {shipment.status === "draft"
                  ? ka.stockIn.statusDraft
                  : ka.stockIn.statusFinalized}
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
