"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ka } from "@/lib/i18n/ka";
import {
  errorTextClass,
  inputClass,
  labelClass,
  primaryButtonClass,
} from "@/lib/ui";
import { createShipment, updateShipment } from "@/app/actions/shipments";
import { getLastUsedRate } from "@/app/actions/exchange-rate";
import { KursiLinkButton } from "@/components/exchange-rate/kursi-link-button";
import type { AllocationMethod, Database } from "@/lib/database.types";

type Shipment = Database["public"]["Tables"]["shipments"]["Row"];
type Supplier = Pick<Database["public"]["Tables"]["suppliers"]["Row"], "id" | "name">;

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function ShipmentForm({
  suppliers,
  defaultAllocation,
  shipment,
  onSaved,
}: {
  suppliers: Supplier[];
  defaultAllocation: AllocationMethod;
  shipment?: Shipment;
  onSaved?: () => void;
}) {
  const router = useRouter();
  const [supplierId, setSupplierId] = useState(shipment?.supplier_id ?? suppliers[0]?.id ?? "");
  const [date, setDate] = useState(shipment?.date ?? todayIso());
  const [supplierInvoiceNo, setSupplierInvoiceNo] = useState(
    shipment?.supplier_invoice_no ?? "",
  );
  const [allocationMethod, setAllocationMethod] = useState<AllocationMethod>(
    shipment?.allocation_method ?? defaultAllocation,
  );
  const [rate, setRate] = useState(shipment ? String(shipment.rate) : "");
  const [showLastUsedHint, setShowLastUsedHint] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (shipment) return; // keep the stored rate as-is for an existing shipment
    let active = true;
    getLastUsedRate().then((lastRate) => {
      if (!active || lastRate === null) return;
      setRate(String(lastRate));
      setShowLastUsedHint(true);
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const input = {
      supplierId,
      date,
      supplierInvoiceNo,
      allocationMethod,
      rate: Number(rate),
    };

    const result = shipment
      ? await updateShipment(shipment.id, input)
      : await createShipment(input);

    setLoading(false);

    if ("error" in result) {
      setError(result.error);
      return;
    }

    if (shipment) {
      onSaved?.();
      router.refresh();
    } else {
      router.push(`/stock-in/${result.id}`);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="supplierId" className={labelClass}>
          {ka.stockIn.supplier}
        </label>
        <select
          id="supplierId"
          value={supplierId}
          onChange={(e) => setSupplierId(e.target.value)}
          required
          className={inputClass}
        >
          {suppliers.length === 0 && <option value="">{ka.stockIn.selectSupplier}</option>}
          {suppliers.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="date" className={labelClass}>
          {ka.stockIn.date}
        </label>
        <input
          id="date"
          type="date"
          value={date}
          max={todayIso()}
          onChange={(e) => setDate(e.target.value)}
          required
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="supplierInvoiceNo" className={labelClass}>
          {ka.stockIn.invoiceNo}
        </label>
        <input
          id="supplierInvoiceNo"
          value={supplierInvoiceNo}
          onChange={(e) => setSupplierInvoiceNo(e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="allocationMethod" className={labelClass}>
          {ka.stockIn.allocationMethod}
        </label>
        <select
          id="allocationMethod"
          value={allocationMethod}
          onChange={(e) => setAllocationMethod(e.target.value as AllocationMethod)}
          className={inputClass}
        >
          <option value="by_value">{ka.settings.allocationByValue}</option>
          <option value="by_quantity">{ka.settings.allocationByQuantity}</option>
        </select>
      </div>

      <div>
        <label htmlFor="rate" className={labelClass}>
          {ka.stockIn.rate}
        </label>
        <div className="flex gap-2">
          <input
            id="rate"
            type="number"
            inputMode="decimal"
            step="0.0001"
            min={0}
            value={rate}
            onChange={(e) => {
              setRate(e.target.value);
              setShowLastUsedHint(false);
            }}
            required
            className={inputClass}
          />
          <KursiLinkButton />
        </div>
        {showLastUsedHint && (
          <p className="mt-1 text-xs text-zinc-500">{ka.exchangeRate.lastUsedRateHint}</p>
        )}
      </div>

      {error && <p className={errorTextClass}>{error}</p>}

      <button type="submit" disabled={loading} className={primaryButtonClass}>
        {ka.common.save}
      </button>
    </form>
  );
}
