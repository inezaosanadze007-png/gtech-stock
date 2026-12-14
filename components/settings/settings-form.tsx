"use client";

import { useState, type FormEvent } from "react";
import { ka } from "@/lib/i18n/ka";
import { errorTextClass, inputClass, labelClass, primaryButtonClass } from "@/lib/ui";
import { updateSettings } from "@/app/actions/settings";
import type { AllocationMethod, Database } from "@/lib/database.types";

type Settings = Database["public"]["Tables"]["settings"]["Row"];

export function SettingsForm({ settings }: { settings: Settings }) {
  const [vatRegistered, setVatRegistered] = useState(settings.vat_registered);
  const [defaultAllocation, setDefaultAllocation] = useState<AllocationMethod>(
    settings.default_allocation,
  );
  const [defaultWarrantyMonths, setDefaultWarrantyMonths] = useState(
    String(settings.default_warranty_months),
  );
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    setLoading(true);

    const result = await updateSettings({
      vatRegistered,
      defaultAllocation,
      defaultWarrantyMonths: Number(defaultWarrantyMonths),
    });

    setLoading(false);

    if ("error" in result) {
      setError(result.error);
      return;
    }

    setSaved(true);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="flex items-start gap-3 rounded-xl border border-zinc-200 bg-white p-4">
          <input
            type="checkbox"
            checked={vatRegistered}
            onChange={(e) => setVatRegistered(e.target.checked)}
            className="mt-0.5 h-5 w-5 rounded border-zinc-300"
          />
          <span>
            <span className="block text-sm font-medium text-zinc-900">
              {ka.settings.vatRegistered}
            </span>
            <span className="block text-sm text-zinc-500">{ka.settings.vatExplanation}</span>
          </span>
        </label>
      </div>

      <div>
        <label htmlFor="defaultAllocation" className={labelClass}>
          {ka.settings.defaultAllocation}
        </label>
        <select
          id="defaultAllocation"
          value={defaultAllocation}
          onChange={(e) => setDefaultAllocation(e.target.value as AllocationMethod)}
          className={inputClass}
        >
          <option value="by_value">{ka.settings.allocationByValue}</option>
          <option value="by_quantity">{ka.settings.allocationByQuantity}</option>
        </select>
      </div>

      <div>
        <label htmlFor="defaultWarrantyMonths" className={labelClass}>
          {ka.settings.defaultWarrantyMonths}
        </label>
        <input
          id="defaultWarrantyMonths"
          type="number"
          inputMode="numeric"
          min={1}
          value={defaultWarrantyMonths}
          onChange={(e) => setDefaultWarrantyMonths(e.target.value)}
          required
          className={inputClass}
        />
      </div>

      {error && <p className={errorTextClass}>{error}</p>}
      {saved && !error && <p className="text-sm text-green-600">{ka.settings.saved}</p>}

      <button type="submit" disabled={loading} className={primaryButtonClass}>
        {ka.common.save}
      </button>
    </form>
  );
}
