"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ka } from "@/lib/i18n/ka";
import { errorTextClass, inputClass, labelClass, primaryButtonClass } from "@/lib/ui";
import { createSale, updateSale } from "@/app/actions/sales";
import { getLastUsedRate } from "@/app/actions/exchange-rate";
import { KursiLinkButton } from "@/components/exchange-rate/kursi-link-button";
import { CustomerPicker } from "@/components/sale/customer-picker";
import type { Database } from "@/lib/database.types";

type Sale = Database["public"]["Tables"]["sales"]["Row"];
type Customer = Pick<Database["public"]["Tables"]["customers"]["Row"], "id" | "name">;

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function SaleForm({
  customers,
  sale,
  onSaved,
}: {
  customers: Customer[];
  sale?: Sale;
  onSaved?: () => void;
}) {
  const router = useRouter();
  const [customerId, setCustomerId] = useState(sale?.customer_id ?? "");
  const [date, setDate] = useState(sale?.date ?? todayIso());
  const [invoiceNo, setInvoiceNo] = useState(sale?.invoice_no ?? "");
  const [rate, setRate] = useState(sale ? String(sale.rate) : "");
  const [showLastUsedHint, setShowLastUsedHint] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (sale) return; // keep the stored rate as-is for an existing sale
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

    const input = { customerId, date, invoiceNo, rate: Number(rate) };
    const result = sale ? await updateSale(sale.id, input) : await createSale(input);

    setLoading(false);

    if ("error" in result) {
      setError(result.error);
      return;
    }

    if (sale) {
      onSaved?.();
      router.refresh();
    } else {
      router.push(`/sale/${result.id}`);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className={labelClass}>{ka.sale.store}</label>
        <CustomerPicker customers={customers} value={customerId} onChange={setCustomerId} />
      </div>

      <div>
        <label htmlFor="date" className={labelClass}>
          {ka.sale.date}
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
        <label htmlFor="invoiceNo" className={labelClass}>
          {ka.sale.invoiceNo}
        </label>
        <input
          id="invoiceNo"
          value={invoiceNo}
          onChange={(e) => setInvoiceNo(e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="rate" className={labelClass}>
          {ka.sale.rate}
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

      <button type="submit" disabled={loading || !customerId} className={primaryButtonClass}>
        {ka.common.save}
      </button>
    </form>
  );
}
