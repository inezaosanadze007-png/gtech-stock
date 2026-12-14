"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ka } from "@/lib/i18n/ka";
import {
  errorTextClass,
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/lib/ui";
import { formatGel, formatUsd } from "@/lib/format";
import { addUnit, removeUnit } from "@/app/actions/shipment-units";
import { BarcodeScanner } from "@/components/scanner/barcode-scanner";
import { ProductPicker } from "@/components/stock-in/product-picker";
import type { Database } from "@/lib/database.types";

type Unit = Database["public"]["Tables"]["units"]["Row"];
type Product = Pick<
  Database["public"]["Tables"]["products"]["Row"],
  "id" | "brand" | "model" | "name" | "capacity" | "barcode"
>;

type Mode = "idle" | "picking" | "pricing" | "scanning";

export function UnitsSection({
  shipmentId,
  units,
  products,
  disabled,
}: {
  shipmentId: string;
  units: Unit[];
  products: Product[];
  disabled: boolean;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("idle");
  const [productId, setProductId] = useState<string | null>(null);
  const [unitCostUsd, setUnitCostUsd] = useState("");
  const [batchErrors, setBatchErrors] = useState<string[]>([]);
  const [removing, setRemoving] = useState<string | null>(null);

  const productById = new Map(products.map((p) => [p.id, p]));

  function reset() {
    setMode("idle");
    setProductId(null);
    setUnitCostUsd("");
  }

  async function handleScanned(serial: string) {
    if (!productId) return;
    const result = await addUnit({
      shipmentId,
      productId,
      serial,
      unitCostUsd: Number(unitCostUsd),
    });
    if ("error" in result) {
      setBatchErrors((prev) => [...prev, result.error]);
    }
    router.refresh();
  }

  async function handleRemove(unitId: string) {
    setRemoving(unitId);
    await removeUnit(unitId);
    setRemoving(null);
    router.refresh();
  }

  const grouped = new Map<string, Unit[]>();
  for (const unit of units) {
    const list = grouped.get(unit.product_id) ?? [];
    list.push(unit);
    grouped.set(unit.product_id, list);
  }

  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold text-zinc-900">{ka.stockIn.units}</h2>

      {units.length === 0 && mode === "idle" && (
        <p className="mb-3 text-sm text-zinc-500">{ka.stockIn.noUnitsYet}</p>
      )}

      {units.length > 0 && (
        <div className="mb-3 space-y-3">
          {[...grouped.entries()].map(([pid, list]) => {
            const product = productById.get(pid);
            return (
              <div key={pid} className="rounded-xl border border-zinc-200 bg-white p-4">
                <p className="mb-2 text-sm font-medium text-zinc-900">
                  {product ? `${product.brand} ${product.model}` : ""}
                </p>
                <ul className="divide-y divide-zinc-100">
                  {list.map((unit) => (
                    <li
                      key={unit.id}
                      className="flex items-center justify-between py-2 text-sm"
                    >
                      <span className="text-zinc-700">{unit.serial}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-zinc-500">
                          {formatUsd(unit.unit_cost_usd)} · {formatGel(unit.landed_cost_gel)}
                        </span>
                        {!disabled && (
                          <button
                            type="button"
                            onClick={() => handleRemove(unit.id)}
                            disabled={removing === unit.id}
                            className="text-xs font-medium text-red-600 disabled:opacity-50"
                          >
                            {ka.stockIn.remove}
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}

      {!disabled && mode === "idle" && (
        <button
          type="button"
          onClick={() => setMode("picking")}
          className="rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-dark"
        >
          {ka.stockIn.addProductBatch}
        </button>
      )}

      {mode === "picking" && (
        <ProductPicker
          products={products}
          onSelect={(id) => {
            setProductId(id);
            setMode("pricing");
          }}
          onCancel={reset}
        />
      )}

      {mode === "pricing" && (
        <div className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4">
          <div>
            <label htmlFor="unitCostUsd" className={labelClass}>
              {ka.stockIn.unitPriceUsd}
            </label>
            <input
              id="unitCostUsd"
              type="number"
              inputMode="decimal"
              step="0.01"
              min={0}
              value={unitCostUsd}
              onChange={(e) => setUnitCostUsd(e.target.value)}
              autoFocus
              className={inputClass}
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setBatchErrors([]);
              setMode("scanning");
            }}
            disabled={!unitCostUsd || Number(unitCostUsd) < 0}
            className={primaryButtonClass}
          >
            {ka.stockIn.startScanning}
          </button>
          <button type="button" onClick={reset} className={secondaryButtonClass}>
            {ka.common.cancel}
          </button>
        </div>
      )}

      {mode === "scanning" && (
        <BarcodeScanner continuous onDetected={handleScanned} onClose={reset} />
      )}

      {batchErrors.length > 0 && mode === "idle" && (
        <ul className="mt-3 space-y-1">
          {batchErrors.map((message, i) => (
            <li key={i} className={errorTextClass}>
              {message}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
