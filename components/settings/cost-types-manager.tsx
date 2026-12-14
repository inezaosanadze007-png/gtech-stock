"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ka } from "@/lib/i18n/ka";
import {
  errorTextClass,
  inputClass,
  labelClass,
  primaryButtonClass,
} from "@/lib/ui";
import {
  createCostType,
  updateCostType,
  setCostTypeArchived,
  moveCostType,
} from "@/app/actions/cost-types";
import type { Currency, Database } from "@/lib/database.types";

type CostType = Database["public"]["Tables"]["cost_types"]["Row"];

const currencySelectClass =
  "rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900";

export function CostTypesManager({ costTypes }: { costTypes: CostType[] }) {
  const router = useRouter();
  const [showAddForm, setShowAddForm] = useState(false);

  const active = costTypes.filter((c) => !c.archived);
  const archived = costTypes.filter((c) => c.archived);

  function refresh() {
    router.refresh();
  }

  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-zinc-900">
          {ka.settings.costTypesTitle}
        </h2>
        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="rounded-lg bg-accent px-3 py-2 text-sm font-medium text-white hover:bg-accent-dark"
        >
          {ka.settings.costTypesAdd}
        </button>
      </div>

      {showAddForm && (
        <AddCostTypeForm
          onDone={() => {
            setShowAddForm(false);
            refresh();
          }}
        />
      )}

      <ul className="space-y-2">
        {active.map((costType, index) => (
          <CostTypeRow
            key={`${costType.id}:${costType.updated_at}`}
            costType={costType}
            isFirst={index === 0}
            isLast={index === active.length - 1}
            onChanged={refresh}
          />
        ))}
      </ul>

      {archived.length > 0 && (
        <div className="mt-4">
          <p className="mb-2 text-sm font-medium text-zinc-500">{ka.common.archived}</p>
          <ul className="space-y-2">
            {archived.map((costType) => (
              <CostTypeRow
                key={`${costType.id}:${costType.updated_at}`}
                costType={costType}
                isFirst
                isLast
                onChanged={refresh}
              />
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function AddCostTypeForm({ onDone }: { onDone: () => void }) {
  const [nameKa, setNameKa] = useState("");
  const [defaultCurrency, setDefaultCurrency] = useState<Currency>("GEL");
  const [includeInLandedCost, setIncludeInLandedCost] = useState(true);
  const [isImportVat, setIsImportVat] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const result = await createCostType({
      nameKa,
      defaultCurrency,
      includeInLandedCost,
      isImportVat,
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
      className="mb-3 space-y-3 rounded-xl border border-zinc-200 bg-white p-4"
    >
      <div>
        <label htmlFor="newCostTypeName" className={labelClass}>
          {ka.settings.costTypeName}
        </label>
        <input
          id="newCostTypeName"
          value={nameKa}
          onChange={(e) => setNameKa(e.target.value)}
          required
          className={inputClass}
        />
      </div>

      <div className="flex items-center gap-3">
        <label htmlFor="newCostTypeCurrency" className="text-sm font-medium text-zinc-700">
          {ka.settings.costTypeCurrency}
        </label>
        <select
          id="newCostTypeCurrency"
          value={defaultCurrency}
          onChange={(e) => setDefaultCurrency(e.target.value as Currency)}
          className={currencySelectClass}
        >
          <option value="GEL">₾ GEL</option>
          <option value="USD">$ USD</option>
        </select>
      </div>

      <label className="flex items-center gap-2 text-sm text-zinc-700">
        <input
          type="checkbox"
          checked={includeInLandedCost}
          onChange={(e) => setIncludeInLandedCost(e.target.checked)}
          className="h-4 w-4 rounded border-zinc-300"
        />
        {ka.settings.costTypeIncludeInLanded}
      </label>

      <label className="flex items-center gap-2 text-sm text-zinc-700">
        <input
          type="checkbox"
          checked={isImportVat}
          onChange={(e) => setIsImportVat(e.target.checked)}
          className="h-4 w-4 rounded border-zinc-300"
        />
        {ka.settings.costTypeIsImportVat}
      </label>

      {error && <p className={errorTextClass}>{error}</p>}

      <button type="submit" disabled={loading} className={primaryButtonClass}>
        {ka.common.save}
      </button>
    </form>
  );
}

function CostTypeRow({
  costType,
  isFirst,
  isLast,
  onChanged,
}: {
  costType: CostType;
  isFirst: boolean;
  isLast: boolean;
  onChanged: () => void;
}) {
  const [nameKa, setNameKa] = useState(costType.name_ka);
  const [defaultCurrency, setDefaultCurrency] = useState<Currency>(
    costType.default_currency,
  );
  const [includeInLandedCost, setIncludeInLandedCost] = useState(
    costType.include_in_landed_cost,
  );
  const [isImportVat, setIsImportVat] = useState(costType.is_import_vat);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const dirty =
    nameKa !== costType.name_ka ||
    defaultCurrency !== costType.default_currency ||
    includeInLandedCost !== costType.include_in_landed_cost ||
    isImportVat !== costType.is_import_vat;

  async function handleSave() {
    setError(null);
    setSaving(true);

    const result = await updateCostType(costType.id, {
      nameKa,
      defaultCurrency,
      includeInLandedCost,
      isImportVat,
    });

    setSaving(false);

    if ("error" in result) {
      setError(result.error);
      return;
    }

    onChanged();
  }

  async function handleArchiveToggle() {
    setError(null);
    setSaving(true);
    const result = await setCostTypeArchived(costType.id, !costType.archived);
    setSaving(false);

    if ("error" in result) {
      setError(result.error);
      return;
    }

    onChanged();
  }

  async function handleMove(direction: "up" | "down") {
    setError(null);
    setSaving(true);
    const result = await moveCostType(costType.id, direction);
    setSaving(false);

    if ("error" in result) {
      setError(result.error);
      return;
    }

    onChanged();
  }

  return (
    <li
      className={`rounded-xl border border-zinc-200 bg-white p-4 ${
        costType.archived ? "opacity-60" : ""
      }`}
    >
      <div className="mb-3 flex items-center gap-2">
        <div className="flex flex-col">
          <button
            type="button"
            onClick={() => handleMove("up")}
            disabled={isFirst || saving || costType.archived}
            aria-label={ka.settings.moveUp}
            className="flex h-6 w-6 items-center justify-center text-zinc-400 disabled:opacity-30"
          >
            ▲
          </button>
          <button
            type="button"
            onClick={() => handleMove("down")}
            disabled={isLast || saving || costType.archived}
            aria-label={ka.settings.moveDown}
            className="flex h-6 w-6 items-center justify-center text-zinc-400 disabled:opacity-30"
          >
            ▼
          </button>
        </div>

        <input
          value={nameKa}
          onChange={(e) => setNameKa(e.target.value)}
          disabled={costType.archived}
          className={`${inputClass} flex-1`}
        />
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-4">
        <select
          value={defaultCurrency}
          onChange={(e) => setDefaultCurrency(e.target.value as Currency)}
          disabled={costType.archived}
          className={currencySelectClass}
        >
          <option value="GEL">₾ GEL</option>
          <option value="USD">$ USD</option>
        </select>

        <label className="flex items-center gap-2 text-sm text-zinc-700">
          <input
            type="checkbox"
            checked={includeInLandedCost}
            onChange={(e) => setIncludeInLandedCost(e.target.checked)}
            disabled={costType.archived}
            className="h-4 w-4 rounded border-zinc-300"
          />
          {ka.settings.costTypeIncludeInLanded}
        </label>

        <label className="flex items-center gap-2 text-sm text-zinc-700">
          <input
            type="checkbox"
            checked={isImportVat}
            onChange={(e) => setIsImportVat(e.target.checked)}
            disabled={costType.archived}
            className="h-4 w-4 rounded border-zinc-300"
          />
          {ka.settings.costTypeIsImportVat}
        </label>
      </div>

      {error && <p className={`${errorTextClass} mb-2`}>{error}</p>}

      <div className="flex gap-2">
        {dirty && !costType.archived && (
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="rounded-lg bg-accent px-3 py-2 text-sm font-medium text-white hover:bg-accent-dark disabled:opacity-60"
          >
            {ka.common.save}
          </button>
        )}
        <button
          type="button"
          onClick={handleArchiveToggle}
          disabled={saving}
          className="rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-60"
        >
          {costType.archived ? ka.common.unarchive : ka.common.archive}
        </button>
      </div>
    </li>
  );
}
