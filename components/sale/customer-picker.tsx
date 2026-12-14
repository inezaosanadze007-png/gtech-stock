"use client";

import { useMemo, useState } from "react";
import { ka } from "@/lib/i18n/ka";
import { errorTextClass, inputClass, secondaryButtonClass } from "@/lib/ui";
import { createCustomer } from "@/app/actions/customers";

type Customer = { id: string; name: string };

export function CustomerPicker({
  customers,
  value,
  onChange,
}: {
  customers: Customer[];
  value: string;
  onChange: (id: string) => void;
}) {
  const [list, setList] = useState(customers);
  const [picking, setPicking] = useState(false);
  const [query, setQuery] = useState("");
  const [addingNew, setAddingNew] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const selected = list.find((c) => c.id === value);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter((c) => c.name.toLowerCase().includes(q));
  }, [list, query]);

  function openAddNew() {
    setNewName(query);
    setAddingNew(true);
    setError(null);
  }

  async function handleAddNew() {
    if (!newName.trim()) {
      setError(ka.common.requiredField);
      return;
    }
    setSaving(true);
    setError(null);

    const result = await createCustomer({
      name: newName,
      taxId: "",
      contactPerson: "",
      phone: newPhone,
      address: "",
      notes: "",
    });

    setSaving(false);

    if ("error" in result) {
      setError(result.error);
      return;
    }

    const created = { id: result.id, name: newName.trim() };
    setList((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
    onChange(created.id);
    setAddingNew(false);
    setPicking(false);
    setQuery("");
    setNewName("");
    setNewPhone("");
  }

  if (!picking) {
    return (
      <button
        type="button"
        onClick={() => setPicking(true)}
        className={`${inputClass} text-left ${selected ? "" : "text-zinc-400"}`}
      >
        {selected?.name ?? ka.sale.selectStore}
      </button>
    );
  }

  return (
    <div className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4">
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={ka.stores.searchPlaceholder}
        autoFocus
        className={inputClass}
      />

      <ul className="max-h-56 divide-y divide-zinc-100 overflow-y-auto rounded-lg border border-zinc-200">
        {filtered.map((c) => (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => {
                onChange(c.id);
                setPicking(false);
                setQuery("");
              }}
              className="block w-full px-3 py-2.5 text-left text-sm text-zinc-900 active:bg-zinc-50"
            >
              {c.name}
            </button>
          </li>
        ))}
        {filtered.length === 0 && (
          <li className="px-3 py-2.5 text-sm text-zinc-500">{ka.stores.empty}</li>
        )}
      </ul>

      {!addingNew && (
        <button type="button" onClick={openAddNew} className="text-sm font-medium text-accent">
          {ka.sale.addStoreInline}
        </button>
      )}

      {addingNew && (
        <div className="space-y-3 rounded-lg border border-zinc-200 p-3">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={ka.stores.name}
            autoFocus
            className={inputClass}
          />
          <input
            value={newPhone}
            onChange={(e) => setNewPhone(e.target.value)}
            placeholder={ka.stores.phone}
            type="tel"
            inputMode="tel"
            className={inputClass}
          />
          {error && <p className={errorTextClass}>{error}</p>}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleAddNew}
              disabled={saving}
              className="rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60"
            >
              {ka.common.save}
            </button>
            <button
              type="button"
              onClick={() => setAddingNew(false)}
              className="text-sm font-medium text-zinc-500"
            >
              {ka.common.cancel}
            </button>
          </div>
        </div>
      )}

      <button type="button" onClick={() => setPicking(false)} className={secondaryButtonClass}>
        {ka.common.cancel}
      </button>
    </div>
  );
}
