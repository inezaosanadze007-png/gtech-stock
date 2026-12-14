"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ka } from "@/lib/i18n/ka";
import {
  errorTextClass,
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/lib/ui";
import { formatDate, formatGel, formatRate, formatUsd } from "@/lib/format";
import { addPayment, removePayment } from "@/app/actions/supplier-payments";
import { getLastUsedRate } from "@/app/actions/exchange-rate";
import { weightedAverageRate } from "@/lib/landed-cost/weighted-average-rate";
import { KursiLinkButton } from "@/components/exchange-rate/kursi-link-button";
import type { Database } from "@/lib/database.types";

type Payment = Database["public"]["Tables"]["supplier_payments"]["Row"];

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function PaymentsSection({
  shipmentId,
  payments,
  totalUnitCostUsd,
  disabled,
}: {
  shipmentId: string;
  payments: Payment[];
  totalUnitCostUsd: number;
  disabled: boolean;
}) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);

  const totalPaidUsd = payments.reduce((sum, p) => sum + p.amount_usd, 0);
  const avgRate = weightedAverageRate(
    payments.map((p) => ({ amountUsd: p.amount_usd, rate: p.rate })),
  );
  const mismatch = Math.abs(totalPaidUsd - totalUnitCostUsd) > 0.01;

  async function handleRemove(id: string) {
    setRemoving(id);
    await removePayment(id);
    setRemoving(null);
    router.refresh();
  }

  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold text-zinc-900">{ka.stockIn.payments}</h2>

      {payments.length === 0 ? (
        <p className="mb-3 text-sm text-zinc-500">{ka.stockIn.noPaymentsYet}</p>
      ) : (
        <ul className="mb-3 divide-y divide-zinc-100 rounded-xl border border-zinc-200 bg-white px-4">
          {payments.map((p) => (
            <li key={p.id} className="flex items-center justify-between py-2.5 text-sm">
              <span className="text-zinc-700">
                {formatDate(p.date)} · {formatUsd(p.amount_usd)} @ {formatRate(p.rate)}
              </span>
              <div className="flex items-center gap-3">
                <span className="text-zinc-500">{formatGel(p.amount_gel)}</span>
                {!disabled && (
                  <button
                    type="button"
                    onClick={() => handleRemove(p.id)}
                    disabled={removing === p.id}
                    className="text-xs font-medium text-red-600 disabled:opacity-50"
                  >
                    {ka.stockIn.remove}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {payments.length > 0 && avgRate !== null && (
        <p className="mb-2 text-sm text-zinc-600">
          {ka.stockIn.weightedAvgRate}: {formatRate(avgRate)}
        </p>
      )}

      {mismatch && <p className={`mb-3 ${errorTextClass}`}>{ka.stockIn.paymentMismatchWarning}</p>}

      {!disabled && !adding && (
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-dark"
        >
          {ka.stockIn.addPayment}
        </button>
      )}

      {adding && (
        <AddPaymentForm
          shipmentId={shipmentId}
          onDone={() => {
            setAdding(false);
            router.refresh();
          }}
          onCancel={() => setAdding(false)}
        />
      )}
    </section>
  );
}

function AddPaymentForm({
  shipmentId,
  onDone,
  onCancel,
}: {
  shipmentId: string;
  onDone: () => void;
  onCancel: () => void;
}) {
  const [date, setDate] = useState(todayIso());
  const [amountUsd, setAmountUsd] = useState("");
  const [rate, setRate] = useState("");
  const [showLastUsedHint, setShowLastUsedHint] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    getLastUsedRate().then((lastRate) => {
      if (!active || lastRate === null) return;
      setRate(String(lastRate));
      setShowLastUsedHint(true);
    });
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const result = await addPayment({
      shipmentId,
      date,
      amountUsd: Number(amountUsd),
      rate: Number(rate),
    });

    setLoading(false);

    if ("error" in result) {
      setError(result.error);
      return;
    }

    onDone();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4"
    >
      <div>
        <label htmlFor="paymentDate" className={labelClass}>
          {ka.stockIn.date}
        </label>
        <input
          id="paymentDate"
          type="date"
          value={date}
          max={todayIso()}
          onChange={(e) => setDate(e.target.value)}
          required
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="amountUsd" className={labelClass}>
          {ka.stockIn.amountUsd}
        </label>
        <input
          id="amountUsd"
          type="number"
          inputMode="decimal"
          step="0.01"
          min={0}
          value={amountUsd}
          onChange={(e) => setAmountUsd(e.target.value)}
          required
          autoFocus
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="paymentRate" className={labelClass}>
          {ka.stockIn.rate}
        </label>
        <div className="flex gap-2">
          <input
            id="paymentRate"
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
      <button type="button" onClick={onCancel} className={secondaryButtonClass}>
        {ka.common.cancel}
      </button>
    </form>
  );
}
