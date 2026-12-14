"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ka } from "@/lib/i18n/ka";
import { errorTextClass, inputClass } from "@/lib/ui";
import { formatGel, formatPercent } from "@/lib/format";
import { addSaleItem, removeSaleItem, updateSaleItemPrice } from "@/app/actions/sales";
import { BarcodeScanner } from "@/components/scanner/barcode-scanner";
import type { Database } from "@/lib/database.types";

type SaleItem = Database["public"]["Tables"]["sale_items"]["Row"];
type UnitInfo = { id: string; serial: string; landed_cost_gel: number; product_id: string };
type Product = Pick<Database["public"]["Tables"]["products"]["Row"], "id" | "brand" | "model">;

export function ItemsSection({
  saleId,
  items,
  unitById,
  products,
}: {
  saleId: string;
  items: SaleItem[];
  unitById: Map<string, UnitInfo>;
  products: Product[];
}) {
  const router = useRouter();
  const [scanning, setScanning] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});
  const [savingPrice, setSavingPrice] = useState<string | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);

  const productById = new Map(products.map((p) => [p.id, p]));

  async function handleScanned(serial: string) {
    const result = await addSaleItem({ saleId, serial });
    if ("error" in result) {
      setErrors((prev) => [...prev, result.error]);
    }
    router.refresh();
  }

  function priceValue(item: SaleItem): string {
    return priceDrafts[item.id] ?? String(item.price_gel);
  }

  async function handlePriceCommit(item: SaleItem) {
    const raw = priceDrafts[item.id];
    if (raw === undefined) return;
    const priceGel = Number(raw);
    if (!Number.isFinite(priceGel) || priceGel < 0) return;

    setSavingPrice(item.id);
    await updateSaleItemPrice(item.id, priceGel);
    setSavingPrice(null);
    setPriceDrafts((prev) => {
      const next = { ...prev };
      delete next[item.id];
      return next;
    });
    router.refresh();
  }

  async function handleRemove(itemId: string) {
    setRemoving(itemId);
    await removeSaleItem(itemId);
    setRemoving(null);
    router.refresh();
  }

  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold text-zinc-900">{ka.sale.items}</h2>

      {items.length === 0 && !scanning && (
        <p className="mb-3 text-sm text-zinc-500">{ka.sale.noItemsYet}</p>
      )}

      {items.length > 0 && (
        <ul className="mb-3 divide-y divide-zinc-100 rounded-xl border border-zinc-200 bg-white">
          {items.map((item) => {
            const unit = unitById.get(item.unit_id);
            const product = unit ? productById.get(unit.product_id) : undefined;
            const landedCost = unit?.landed_cost_gel ?? 0;
            const marginGel = item.price_gel - landedCost;
            const marginPct = landedCost > 0 ? (marginGel / landedCost) * 100 : null;

            return (
              <li key={item.id} className="p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-zinc-900">
                      {product ? `${product.brand} ${product.model}` : ""}
                    </p>
                    <p className="truncate text-sm text-zinc-500">
                      {unit?.serial} · {ka.sale.landedCost}: {formatGel(landedCost)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemove(item.id)}
                    disabled={removing === item.id}
                    className="shrink-0 text-xs font-medium text-red-600 disabled:opacity-50"
                  >
                    {ka.sale.remove}
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    min={0}
                    value={priceValue(item)}
                    onChange={(e) =>
                      setPriceDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))
                    }
                    onBlur={() => handlePriceCommit(item)}
                    disabled={savingPrice === item.id}
                    className={`${inputClass} w-28`}
                  />
                  <div className="text-sm">
                    <span className={marginGel < 0 ? "text-red-600" : "text-green-600"}>
                      {formatGel(marginGel)}
                    </span>
                    {marginPct !== null && (
                      <span className="text-zinc-500"> · {formatPercent(marginPct)}</span>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <button
        type="button"
        onClick={() => {
          setErrors([]);
          setScanning(true);
        }}
        className="rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-dark"
      >
        {ka.sale.startScanning}
      </button>

      {scanning && (
        <BarcodeScanner continuous onDetected={handleScanned} onClose={() => setScanning(false)} />
      )}

      {errors.length > 0 && !scanning && (
        <ul className="mt-3 space-y-1">
          {errors.map((message, i) => (
            <li key={i} className={errorTextClass}>
              {message}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
