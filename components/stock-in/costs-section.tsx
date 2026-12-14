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
import { formatDate, formatGel } from "@/lib/format";
import { addShipmentCost, removeShipmentCost } from "@/app/actions/shipment-costs";
import { createCostType } from "@/app/actions/cost-types";
import { getLastUsedRate } from "@/app/actions/exchange-rate";
import { KursiLinkButton } from "@/components/exchange-rate/kursi-link-button";
import type { Currency, Database } from "@/lib/database.types";

type ShipmentCost = Database["public"]["Tables"]["shipment_costs"]["Row"];
type CostType = Database["public"]["Tables"]["cost_types"]["Row"];

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function CostsSection({
  shipmentId,
  costs,
  costTypes,
  disabled,
}: {
  shipmentId: string;
  costs: ShipmentCost[];
  costTypes: CostType[];
  disabled: boolean;
}) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);

  const activeCostTypes = costTypes.filter((t) => !t.archived);
  const costTypeById = new Map(costTypes.map((t) => [t.id, t]));

  async function handleRemove(id: string) {
    setRemoving(id);
    await removeShipmentCost(id);
    setRemoving(null);
    router.refresh();
  }

  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold text-zinc-900">{ka.stockIn.costs}</h2>

      {costs.length === 0 ? (
        <p className="mb-3 text-sm text-zinc-500">{ka.stockIn.noCostsYet}</p>
      ) : (
        <ul className="mb-3 divide-y divide-zinc-100 rounded-xl border border-zinc-200 bg-white px-4">
          {costs.map((c) => (
            <li key={c.id} className="flex items-center justify-between py-2.5 text-sm">
              <div className="min-w-0">
                <p className="truncate text-zinc-800">
                  {costTypeById.get(c.cost_type_id)?.name_ka ?? ""}
                </p>
                <p className="truncate text-xs text-zinc-500">
                  {formatDate(c.date)}
                  {c.note ? ` · ${c.note}` : ""}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span className="text-zinc-500">{formatGel(c.amount_gel)}</span>
                {!disabled && (
                  <button
                    type="button"
                    onClick={() => handleRemove(c.id)}
                    disabled={removing === c.id}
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

      {!disabled && !adding && (
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-dark"
        >
          {ka.stockIn.addCost}
        </button>
      )}

      {adding && (
        <AddCostForm
          shipmentId={shipmentId}
          costTypes={activeCostTypes}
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

function AddCostForm({
  shipmentId,
  costTypes,
  onDone,
  onCancel,
}: {
  shipmentId: string;
  costTypes: CostType[];
  onDone: () => void;
  onCancel: () => void;
}) {
  const initialCurrency = costTypes[0]?.default_currency ?? "GEL";
  const [costTypeId, setCostTypeId] = useState(costTypes[0]?.id ?? "");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState<Currency>(initialCurrency);
  const [date, setDate] = useState(todayIso());
  const [rate, setRate] = useState("1");
  const [lastUsedRate, setLastUsedRate] = useState<number | null>(null);
  const [showLastUsedHint, setShowLastUsedHint] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showNewType, setShowNewType] = useState(false);

  useEffect(() => {
    let active = true;
    getLastUsedRate().then((result) => {
      if (!active || result === null) return;
      setLastUsedRate(result);
      if (initialCurrency === "USD") {
        setRate(String(result));
        setShowLastUsedHint(true);
      }
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function applyCurrency(nextCurrency: Currency) {
    setCurrency(nextCurrency);
    if (nextCurrency === "USD") {
      if (lastUsedRate !== null) {
        setRate(String(lastUsedRate));
        setShowLastUsedHint(true);
      } else {
        setRate("");
        setShowLastUsedHint(false);
      }
    } else {
      setRate("1");
      setShowLastUsedHint(false);
    }
  }

  function handleCostTypeChange(id: string) {
    setCostTypeId(id);
    const type = costTypes.find((t) => t.id === id);
    if (type) applyCurrency(type.default_currency);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const result = await addShipmentCost({
      shipmentId,
      costTypeId,
      amount: Number(amount),
      currency,
      date,
      rate: Number(rate),
      note,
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
        <label htmlFor="costTypeId" className={labelClass}>
          {ka.stockIn.costType}
        </label>
        <select
          id="costTypeId"
          value={costTypeId}
          onChange={(e) => handleCostTypeChange(e.target.value)}
          required
          className={inputClass}
        >
          {costTypes.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name_ka}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setShowNewType((v) => !v)}
          className="mt-1.5 text-sm font-medium text-accent"
        >
          {ka.stockIn.newCostTypeShortcut}
        </button>
      </div>

      {showNewType && (
        <NewCostTypeShortcut
          onCreated={() => {
            setShowNewType(false);
          }}
        />
      )}

      <div className="flex gap-2">
        <div className="flex-1">
          <label htmlFor="amount" className={labelClass}>
            {ka.stockIn.amount}
          </label>
          <input
            id="amount"
            type="number"
            inputMode="decimal"
            step="0.01"
            min={0}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            autoFocus
            className={inputClass}
          />
        </div>
        <div className="w-28">
          <label htmlFor="currency" className={labelClass}>
            {ka.stockIn.currency}
          </label>
          <select
            id="currency"
            value={currency}
            onChange={(e) => applyCurrency(e.target.value as Currency)}
            className={inputClass}
          >
            <option value="GEL">₾ GEL</option>
            <option value="USD">$ USD</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="costDate" className={labelClass}>
          {ka.stockIn.date}
        </label>
        <input
          id="costDate"
          type="date"
          value={date}
          max={todayIso()}
          onChange={(e) => setDate(e.target.value)}
          required
          className={inputClass}
        />
      </div>

      {currency === "USD" && (
        <div>
          <label htmlFor="costRate" className={labelClass}>
            {ka.stockIn.rate}
          </label>
          <div className="flex gap-2">
            <input
              id="costRate"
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
      )}

      <div>
        <label htmlFor="costNote" className={labelClass}>
          {ka.stockIn.note}
        </label>
        <input id="costNote" value={note} onChange={(e) => setNote(e.target.value)} className={inputClass} />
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

function NewCostTypeShortcut({ onCreated }: { onCreated: () => void }) {
  const router = useRouter();
  const [nameKa, setNameKa] = useState("");
  const [defaultCurrency, setDefaultCurrency] = useState<Currency>("GEL");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleCreate() {
    if (!nameKa.trim()) {
      setError(ka.common.requiredField);
      return;
    }
    setError(null);
    setLoading(true);

    const result = await createCostType({
      nameKa,
      defaultCurrency,
      includeInLandedCost: true,
      isImportVat: false,
    });

    setLoading(false);

    if ("error" in result) {
      setError(result.error);
      return;
    }

    router.refresh();
    onCreated();
  }

  return (
    <div className="space-y-2 rounded-lg border border-zinc-200 bg-zinc-50 p-3">
      <input
        value={nameKa}
        onChange={(e) => setNameKa(e.target.value)}
        placeholder={ka.settings.costTypeName}
        className={inputClass}
      />
      <select
        value={defaultCurrency}
        onChange={(e) => setDefaultCurrency(e.target.value as Currency)}
        className={inputClass}
      >
        <option value="GEL">₾ GEL</option>
        <option value="USD">$ USD</option>
      </select>
      {error && <p className={errorTextClass}>{error}</p>}
      <button
        type="button"
        onClick={handleCreate}
        disabled={loading}
        className="rounded-lg bg-accent px-3 py-2 text-sm font-medium text-white hover:bg-accent-dark disabled:opacity-60"
      >
        {ka.common.add}
      </button>
    </div>
  );
}
