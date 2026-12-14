"use client";

import { useMemo, useState } from "react";
import { ka } from "@/lib/i18n/ka";
import { errorTextClass, inputClass, secondaryButtonClass } from "@/lib/ui";
import { BarcodeScanner } from "@/components/scanner/barcode-scanner";
import type { Database } from "@/lib/database.types";

type Product = Pick<
  Database["public"]["Tables"]["products"]["Row"],
  "id" | "brand" | "model" | "name" | "capacity" | "barcode"
>;

export function ProductPicker({
  products,
  onSelect,
  onCancel,
}: {
  products: Product[];
  onSelect: (productId: string) => void;
  onCancel: () => void;
}) {
  const [query, setQuery] = useState("");
  const [scannerOpen, setScannerOpen] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.brand.toLowerCase().includes(q) ||
        p.model.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        (p.barcode ?? "").toLowerCase().includes(q),
    );
  }, [products, query]);

  function handleScanned(code: string) {
    const match = products.find((p) => p.barcode === code);
    if (match) {
      onSelect(match.id);
      return;
    }
    setQuery(code);
    setNotFound(true);
  }

  return (
    <div className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4">
      <div className="flex gap-2">
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setNotFound(false);
          }}
          placeholder={ka.stockIn.productSearchPlaceholder}
          autoFocus
          className={inputClass}
        />
        <button
          type="button"
          onClick={() => setScannerOpen(true)}
          className="shrink-0 rounded-lg border border-zinc-300 px-4 text-sm font-medium text-zinc-700 active:bg-zinc-50"
        >
          {ka.stockIn.scanProduct}
        </button>
      </div>

      {notFound && <p className={errorTextClass}>{ka.stockIn.productNotFound}</p>}

      <ul className="max-h-64 divide-y divide-zinc-100 overflow-y-auto rounded-lg border border-zinc-200">
        {filtered.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              onClick={() => onSelect(p.id)}
              className="block w-full px-3 py-2.5 text-left active:bg-zinc-50"
            >
              <p className="text-sm font-medium text-zinc-900">
                {p.brand} {p.model}
              </p>
              <p className="text-sm text-zinc-500">
                {p.name}
                {p.capacity ? ` · ${p.capacity}` : ""}
              </p>
            </button>
          </li>
        ))}
      </ul>

      <button type="button" onClick={onCancel} className={secondaryButtonClass}>
        {ka.common.cancel}
      </button>

      {scannerOpen && (
        <BarcodeScanner onDetected={handleScanned} onClose={() => setScannerOpen(false)} />
      )}
    </div>
  );
}
