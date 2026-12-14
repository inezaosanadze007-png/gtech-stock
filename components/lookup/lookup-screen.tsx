"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ka } from "@/lib/i18n/ka";
import { errorTextClass, inputClass, labelClass, primaryButtonClass, secondaryButtonClass } from "@/lib/ui";
import { formatDate, formatGel, formatUsd } from "@/lib/format";
import { lookupSerial, type LookupResult } from "@/app/actions/lookup";
import { createWarrantyClaim, updateWarrantyClaim } from "@/app/actions/warranty-claims";
import { BarcodeScanner } from "@/components/scanner/barcode-scanner";
import type { Database, WarrantyClaimStatus } from "@/lib/database.types";

type WarrantyClaim = Database["public"]["Tables"]["warranty_claims"]["Row"];

type Badge = "not_gtech" | "not_sold" | "under_warranty" | "warranty_expired";

const CLAIM_STATUSES: WarrantyClaimStatus[] = [
  "open",
  "sent_to_supplier",
  "repaired",
  "replaced",
  "refunded",
  "rejected",
];

const selectClass =
  "w-full rounded-lg border border-zinc-300 px-3 py-2.5 text-base text-zinc-900 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30";

const badgeClasses: Record<Badge, string> = {
  not_gtech: "bg-zinc-800 text-white",
  not_sold: "bg-amber-100 text-amber-800",
  under_warranty: "bg-green-100 text-green-800",
  warranty_expired: "bg-red-100 text-red-800",
};

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function badgeFor(result: LookupResult): { badge: Badge; label: string } {
  if (!result.found) return { badge: "not_gtech", label: ka.lookup.badgeNotGtech };
  if (!result.sale) return { badge: "not_sold", label: ka.lookup.badgeNotSold };
  if (result.sale.warranty_end && result.sale.warranty_end < todayIso()) {
    return { badge: "warranty_expired", label: ka.lookup.badgeWarrantyExpired };
  }
  return { badge: "under_warranty", label: ka.lookup.badgeUnderWarranty };
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="text-zinc-500">{label}</span>
      <span className="text-right font-medium text-zinc-900">{value}</span>
    </div>
  );
}

export function LookupScreen({ initialSerial }: { initialSerial: string }) {
  const [serialInput, setSerialInput] = useState(initialSerial);
  const [result, setResult] = useState<LookupResult | null>(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const didInit = useRef(false);

  async function runLookup(serial: string) {
    const value = serial.trim();
    if (!value) return;
    setLoading(true);
    const r = await lookupSerial(value);
    setResult(r);
    setSearched(true);
    setLoading(false);
  }

  useEffect(() => {
    if (didInit.current) return;
    didInit.current = true;
    if (initialSerial.trim()) runLookup(initialSerial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    runLookup(serialInput);
  }

  function handleScanned(code: string) {
    setSerialInput(code);
    runLookup(code);
  }

  function refresh() {
    if (result?.found) runLookup(result.unit.serial);
  }

  const { badge, label } = result ? badgeFor(result) : { badge: null, label: "" };

  return (
    <div className="mx-auto max-w-2xl space-y-4 p-4 md:p-8">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          value={serialInput}
          onChange={(e) => setSerialInput(e.target.value)}
          placeholder={ka.lookup.placeholder}
          autoFocus
          className={inputClass}
        />
        <button
          type="button"
          onClick={() => setScanning(true)}
          className="shrink-0 rounded-lg border border-zinc-300 px-4 text-sm font-medium text-zinc-700 active:bg-zinc-50"
        >
          {ka.lookup.scan}
        </button>
        <button
          type="submit"
          disabled={loading}
          className="shrink-0 rounded-lg bg-accent px-4 text-sm font-medium text-white disabled:opacity-60"
        >
          {loading ? ka.lookup.searching : ka.lookup.search}
        </button>
      </form>

      {scanning && <BarcodeScanner onDetected={handleScanned} onClose={() => setScanning(false)} />}

      {searched && result && badge && (
        <div className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5">
          <span
            className={`inline-block rounded-full px-3 py-1 text-sm font-semibold ${badgeClasses[badge]}`}
          >
            {label}
          </span>

          {result.found ? (
            <>
              <div className="space-y-1.5 text-sm">
                <Row
                  label={ka.lookup.product}
                  value={`${result.product.brand} ${result.product.model}${
                    result.product.capacity ? ` · ${result.product.capacity}` : ""
                  }`}
                />
                <Row label={ka.lookup.status} value={ka.stockIn.unitStatusLabels[result.unit.status]} />
                <Row
                  label={ka.lookup.shipment}
                  value={
                    result.shipment.supplier_invoice_no
                      ? `№${result.shipment.supplier_invoice_no} (${formatDate(result.shipment.date)})`
                      : formatDate(result.shipment.date)
                  }
                />
                <Row label={ka.lookup.supplier} value={result.supplier.name} />
                <Row label={ka.lookup.landedCost} value={formatGel(result.unit.landed_cost_gel)} />
              </div>

              {result.sale && (
                <div className="space-y-1.5 border-t border-zinc-100 pt-4 text-sm">
                  <Row label={ka.lookup.store} value={result.customer?.name ?? ""} />
                  {result.customer?.phone && <Row label={ka.lookup.phone} value={result.customer.phone} />}
                  <Row label={ka.lookup.saleDate} value={formatDate(result.sale.date)} />
                  {result.sale.invoice_no && (
                    <Row label={ka.lookup.invoiceNo} value={result.sale.invoice_no} />
                  )}
                  <Row
                    label={ka.lookup.price}
                    value={`${formatGel(result.sale.price_gel)}${
                      result.sale.price_usd ? ` / ${formatUsd(result.sale.price_usd)}` : ""
                    }`}
                  />
                  {result.sale.warranty_end && (
                    <Row label={ka.lookup.warrantyEnd} value={formatDate(result.sale.warranty_end)} />
                  )}
                </div>
              )}

              <ClaimsSection
                unitId={result.unit.id}
                claims={result.claims}
                canOpen={!!result.sale}
                onChanged={refresh}
              />
            </>
          ) : (
            <p className="text-sm text-zinc-500">{ka.lookup.notFound}</p>
          )}
        </div>
      )}
    </div>
  );
}

function ClaimsSection({
  unitId,
  claims,
  canOpen,
  onChanged,
}: {
  unitId: string;
  claims: WarrantyClaim[];
  canOpen: boolean;
  onChanged: () => void;
}) {
  const [adding, setAdding] = useState(false);

  return (
    <div className="space-y-3 border-t border-zinc-100 pt-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-zinc-900">{ka.lookup.claimsHistory}</h3>
        {canOpen && !adding && (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="text-sm font-medium text-accent"
          >
            {ka.lookup.openClaim}
          </button>
        )}
      </div>

      {adding && (
        <NewClaimForm
          unitId={unitId}
          onDone={() => {
            setAdding(false);
            onChanged();
          }}
          onCancel={() => setAdding(false)}
        />
      )}

      {claims.length === 0 && !adding ? (
        <p className="text-sm text-zinc-500">{ka.lookup.noClaimsYet}</p>
      ) : (
        <ul className="space-y-2">
          {claims.map((claim) => (
            <ClaimRow key={claim.id} claim={claim} onChanged={onChanged} />
          ))}
        </ul>
      )}

      <Link href="/lookup/claims" className="inline-block text-sm text-zinc-500 underline">
        {ka.lookup.allClaims}
      </Link>
    </div>
  );
}

function NewClaimForm({
  unitId,
  onDone,
  onCancel,
}: {
  unitId: string;
  onDone: () => void;
  onCancel: () => void;
}) {
  const [dateReceived, setDateReceived] = useState(todayIso());
  const [issue, setIssue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const result = await createWarrantyClaim({ unitId, dateReceived, issue });

    setLoading(false);

    if ("error" in result) {
      setError(result.error);
      return;
    }

    onDone();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-xl border border-zinc-200 p-3">
      <div>
        <label htmlFor="claimDateReceived" className={labelClass}>
          {ka.warrantyClaims.dateReceived}
        </label>
        <input
          id="claimDateReceived"
          type="date"
          value={dateReceived}
          max={todayIso()}
          onChange={(e) => setDateReceived(e.target.value)}
          required
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="claimIssue" className={labelClass}>
          {ka.warrantyClaims.issue}
        </label>
        <textarea
          id="claimIssue"
          value={issue}
          onChange={(e) => setIssue(e.target.value)}
          required
          rows={3}
          autoFocus
          className={inputClass}
        />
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

function ClaimRow({ claim, onChanged }: { claim: WarrantyClaim; onChanged: () => void }) {
  const [editing, setEditing] = useState(false);
  const [status, setStatus] = useState<WarrantyClaimStatus>(claim.status);
  const [resolution, setResolution] = useState(claim.resolution ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setError(null);
    setSaving(true);

    const result = await updateWarrantyClaim(claim.id, { status, resolution });

    setSaving(false);

    if ("error" in result) {
      setError(result.error);
      return;
    }

    setEditing(false);
    onChanged();
  }

  return (
    <li className="rounded-xl border border-zinc-200 bg-white p-3 text-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="font-medium text-zinc-900">{formatDate(claim.date_received)}</span>
        <span className="rounded bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600">
          {ka.warrantyClaims.statusLabels[claim.status]}
        </span>
      </div>
      <p className="mt-1 text-zinc-700">{claim.issue}</p>
      {claim.resolution && !editing && (
        <p className="mt-1 text-zinc-500">
          {ka.warrantyClaims.resolution}: {claim.resolution}
        </p>
      )}

      {editing ? (
        <div className="mt-2 space-y-2">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as WarrantyClaimStatus)}
            className={selectClass}
          >
            {CLAIM_STATUSES.map((s) => (
              <option key={s} value={s}>
                {ka.warrantyClaims.statusLabels[s]}
              </option>
            ))}
          </select>
          <textarea
            value={resolution}
            onChange={(e) => setResolution(e.target.value)}
            placeholder={ka.warrantyClaims.resolution}
            rows={2}
            className={inputClass}
          />
          {error && <p className={errorTextClass}>{error}</p>}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="rounded-lg bg-accent px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
            >
              {ka.common.save}
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700"
            >
              {ka.common.cancel}
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="mt-2 text-xs font-medium text-accent"
        >
          {ka.common.edit}
        </button>
      )}
    </li>
  );
}
