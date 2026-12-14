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
import {
  createSupplier,
  updateSupplier,
  setSupplierArchived,
} from "@/app/actions/suppliers";
import type { Database } from "@/lib/database.types";

type Supplier = Database["public"]["Tables"]["suppliers"]["Row"];

export function SupplierForm({ supplier }: { supplier?: Supplier }) {
  const router = useRouter();
  const [name, setName] = useState(supplier?.name ?? "");
  const [country, setCountry] = useState(supplier?.country ?? "");
  const [contact, setContact] = useState(supplier?.contact ?? "");
  const [notes, setNotes] = useState(supplier?.notes ?? "");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [archiveLoading, setArchiveLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const input = { name, country, contact, notes };
    const result = supplier
      ? await updateSupplier(supplier.id, input)
      : await createSupplier(input);

    setLoading(false);

    if ("error" in result) {
      setError(result.error);
      return;
    }

    router.push("/suppliers");
    router.refresh();
  }

  async function handleArchiveToggle() {
    if (!supplier) return;
    setArchiveLoading(true);
    await setSupplierArchived(supplier.id, !supplier.archived);
    router.push("/suppliers");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="name" className={labelClass}>
          {ka.suppliers.name}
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
        <label htmlFor="country" className={labelClass}>
          {ka.suppliers.country}
        </label>
        <input
          id="country"
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="contact" className={labelClass}>
          {ka.suppliers.contact}
        </label>
        <input
          id="contact"
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="notes" className={labelClass}>
          {ka.suppliers.notes}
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

      {supplier && (
        <button
          type="button"
          onClick={handleArchiveToggle}
          disabled={archiveLoading}
          className={secondaryButtonClass}
        >
          {supplier.archived ? ka.common.unarchive : ka.common.archive}
        </button>
      )}

      <Link
        href="/suppliers"
        className="block text-center text-sm font-medium text-zinc-500"
      >
        {ka.common.cancel}
      </Link>
    </form>
  );
}
