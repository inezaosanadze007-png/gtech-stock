"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ka } from "@/lib/i18n/ka";
import {
  errorTextClass,
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/lib/ui";
import { createProduct, updateProduct, setProductArchived } from "@/app/actions/products";
import { BarcodeScanner } from "@/components/scanner/barcode-scanner";
import type { Database } from "@/lib/database.types";

type Product = Database["public"]["Tables"]["products"]["Row"];

export function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const [brand, setBrand] = useState(product?.brand ?? "");
  const [model, setModel] = useState(product?.model ?? "");
  const [name, setName] = useState(product?.name ?? "");
  const [capacity, setCapacity] = useState(product?.capacity ?? "");
  const [barcode, setBarcode] = useState(product?.barcode ?? "");
  const [warrantyMonths, setWarrantyMonths] = useState(
    String(product?.warranty_months ?? 36),
  );
  const [notes, setNotes] = useState(product?.notes ?? "");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [archiveLoading, setArchiveLoading] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const input = {
      brand,
      model,
      name,
      capacity,
      barcode,
      warrantyMonths: Number(warrantyMonths),
      notes,
    };

    const result = product
      ? await updateProduct(product.id, input)
      : await createProduct(input);

    setLoading(false);

    if ("error" in result) {
      setError(result.error);
      return;
    }

    router.push("/products");
    router.refresh();
  }

  async function handleArchiveToggle() {
    if (!product) return;
    setArchiveLoading(true);
    await setProductArchived(product.id, !product.archived);
    router.push("/products");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="brand" className={labelClass}>
          {ka.products.brand}
        </label>
        <input
          id="brand"
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          required
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="model" className={labelClass}>
          {ka.products.model}
        </label>
        <input
          id="model"
          value={model}
          onChange={(e) => setModel(e.target.value)}
          required
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="name" className={labelClass}>
          {ka.products.name}
        </label>
        <input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="capacity" className={labelClass}>
          {ka.products.capacity}
        </label>
        <input
          id="capacity"
          value={capacity}
          onChange={(e) => setCapacity(e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="barcode" className={labelClass}>
          {ka.products.barcode}
        </label>
        <div className="flex gap-2">
          <input
            id="barcode"
            value={barcode}
            onChange={(e) => setBarcode(e.target.value)}
            className={inputClass}
          />
          <button
            type="button"
            onClick={() => setScannerOpen(true)}
            className="shrink-0 rounded-lg border border-zinc-300 px-4 text-sm font-medium text-zinc-700 active:bg-zinc-50"
          >
            {ka.products.scan}
          </button>
        </div>
      </div>

      {scannerOpen && (
        <BarcodeScanner
          onDetected={(code) => setBarcode(code)}
          onClose={() => setScannerOpen(false)}
        />
      )}

      <div>
        <label htmlFor="warrantyMonths" className={labelClass}>
          {ka.products.warrantyMonths}
        </label>
        <input
          id="warrantyMonths"
          type="number"
          inputMode="numeric"
          min={1}
          value={warrantyMonths}
          onChange={(e) => setWarrantyMonths(e.target.value)}
          required
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="notes" className={labelClass}>
          {ka.products.notes}
        </label>
        <textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          className={inputClass}
        />
      </div>

      {error && <p className={errorTextClass}>{error}</p>}

      <button type="submit" disabled={loading} className={primaryButtonClass}>
        {ka.common.save}
      </button>

      {product && (
        <button
          type="button"
          onClick={handleArchiveToggle}
          disabled={archiveLoading}
          className={secondaryButtonClass}
        >
          {product.archived ? ka.common.unarchive : ka.common.archive}
        </button>
      )}

      <Link
        href="/products"
        className="block text-center text-sm font-medium text-zinc-500"
      >
        {ka.common.cancel}
      </Link>
    </form>
  );
}
