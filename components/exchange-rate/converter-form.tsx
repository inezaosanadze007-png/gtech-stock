"use client";

import { useEffect, useState } from "react";
import { ka } from "@/lib/i18n/ka";
import { inputClass, labelClass } from "@/lib/ui";
import { getLastUsedRate } from "@/app/actions/exchange-rate";
import { KursiLinkButton } from "@/components/exchange-rate/kursi-link-button";

type Direction = "usd_to_gel" | "gel_to_usd";

export function ConverterForm() {
  const [amount, setAmount] = useState("1");
  const [direction, setDirection] = useState<Direction>("usd_to_gel");
  const [rate, setRate] = useState("");
  const [showLastUsedHint, setShowLastUsedHint] = useState(false);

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

  const amountNumber = Number(amount);
  const rateNumber = Number(rate);
  const result =
    Number.isFinite(amountNumber) && Number.isFinite(rateNumber) && rateNumber > 0
      ? direction === "usd_to_gel"
        ? amountNumber * rateNumber
        : amountNumber / rateNumber
      : null;

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="amount" className={labelClass}>
          {ka.exchangeRate.amount}
        </label>
        <input
          id="amount"
          type="number"
          inputMode="decimal"
          min={0}
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="direction" className={labelClass}>
          {ka.exchangeRate.direction}
        </label>
        <select
          id="direction"
          value={direction}
          onChange={(e) => setDirection(e.target.value as Direction)}
          className={inputClass}
        >
          <option value="usd_to_gel">{ka.exchangeRate.usdToGel}</option>
          <option value="gel_to_usd">{ka.exchangeRate.gelToUsd}</option>
        </select>
      </div>

      <div>
        <label htmlFor="rate" className={labelClass}>
          {ka.exchangeRate.rate}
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
            className={inputClass}
          />
          <KursiLinkButton />
        </div>
        {showLastUsedHint && (
          <p className="mt-1 text-xs text-zinc-500">{ka.exchangeRate.lastUsedRateHint}</p>
        )}
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-4">
        <p className="mb-1 text-sm text-zinc-500">{ka.exchangeRate.result}</p>

        {result !== null ? (
          <p className="text-2xl font-semibold text-zinc-900">
            {result.toFixed(2)} {direction === "usd_to_gel" ? "₾" : "$"}
          </p>
        ) : (
          <p className="text-lg text-zinc-400">...</p>
        )}
      </div>
    </div>
  );
}
