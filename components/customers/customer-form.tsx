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
  createCustomer,
  updateCustomer,
  setCustomerArchived,
} from "@/app/actions/customers";
import type { Database } from "@/lib/database.types";

type Customer = Database["public"]["Tables"]["customers"]["Row"];

export function CustomerForm({ customer }: { customer?: Customer }) {
  const router = useRouter();
  const [name, setName] = useState(customer?.name ?? "");
  const [taxId, setTaxId] = useState(customer?.tax_id ?? "");
  const [contactPerson, setContactPerson] = useState(customer?.contact_person ?? "");
  const [phone, setPhone] = useState(customer?.phone ?? "");
  const [address, setAddress] = useState(customer?.address ?? "");
  const [notes, setNotes] = useState(customer?.notes ?? "");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [archiveLoading, setArchiveLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const input = { name, taxId, contactPerson, phone, address, notes };
    const result = customer
      ? await updateCustomer(customer.id, input)
      : await createCustomer(input);

    setLoading(false);

    if ("error" in result) {
      setError(result.error);
      return;
    }

    router.push("/stores");
    router.refresh();
  }

  async function handleArchiveToggle() {
    if (!customer) return;
    setArchiveLoading(true);
    await setCustomerArchived(customer.id, !customer.archived);
    router.push("/stores");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="name" className={labelClass}>
          {ka.stores.name}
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
        <label htmlFor="taxId" className={labelClass}>
          {ka.stores.taxId}
        </label>
        <input
          id="taxId"
          value={taxId}
          onChange={(e) => setTaxId(e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="contactPerson" className={labelClass}>
          {ka.stores.contactPerson}
        </label>
        <input
          id="contactPerson"
          value={contactPerson}
          onChange={(e) => setContactPerson(e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="phone" className={labelClass}>
          {ka.stores.phone}
        </label>
        <input
          id="phone"
          type="tel"
          inputMode="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="address" className={labelClass}>
          {ka.stores.address}
        </label>
        <input
          id="address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="notes" className={labelClass}>
          {ka.stores.notes}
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

      {customer && (
        <button
          type="button"
          onClick={handleArchiveToggle}
          disabled={archiveLoading}
          className={secondaryButtonClass}
        >
          {customer.archived ? ka.common.unarchive : ka.common.archive}
        </button>
      )}

      <Link
        href="/stores"
        className="block text-center text-sm font-medium text-zinc-500"
      >
        {ka.common.cancel}
      </Link>
    </form>
  );
}
