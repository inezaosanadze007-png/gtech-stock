"use client";

import { useState, type ChangeEvent } from "react";
import {
  ka,
  importSummaryMessage,
  importSuccessMessage,
} from "@/lib/i18n/ka";
import { errorTextClass, primaryButtonClass } from "@/lib/ui";
import { previewImport, confirmImport, type ImportPreview } from "@/app/actions/import";
import type { ImportType } from "@/lib/import/schema";

const TYPES: ImportType[] = ["products", "stores", "stock", "sales"];

export function ImportScreen() {
  const [type, setType] = useState<ImportType>("products");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [checking, setChecking] = useState(false);
  const [importing, setImporting] = useState(false);
  const [resultMessage, setResultMessage] = useState<string | null>(null);
  const [resultError, setResultError] = useState<string | null>(null);

  function reset() {
    setPreview(null);
    setResultMessage(null);
    setResultError(null);
  }

  function handleTypeChange(next: ImportType) {
    setType(next);
    setFile(null);
    reset();
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    setFile(e.target.files?.[0] ?? null);
    reset();
  }

  async function handleCheck() {
    if (!file) return;
    reset();
    setChecking(true);
    const formData = new FormData();
    formData.set("file", file);
    const result = await previewImport(type, formData);
    setChecking(false);
    setPreview(result);
  }

  async function handleImport() {
    if (!file) return;
    setResultMessage(null);
    setResultError(null);
    setImporting(true);

    const formData = new FormData();
    formData.set("file", file);
    const result = await confirmImport(type, formData);

    setImporting(false);

    if ("error" in result) {
      setResultError(result.error);
      return;
    }

    if ("ok" in result) {
      setResultMessage(importSuccessMessage(result.count));
      setFile(null);
      setPreview(null);
      return;
    }

    // Still has errors — the underlying data changed since the preview.
    setPreview(result);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {TYPES.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => handleTypeChange(t)}
            className={`rounded-lg px-3 py-2 text-sm font-medium ${
              type === t
                ? "bg-accent text-white"
                : "border border-zinc-300 text-zinc-700 active:bg-zinc-50"
            }`}
          >
            {ka.import.typeLabels[t]}
          </button>
        ))}
      </div>

      <a
        href={`/api/import-templates/${type}`}
        className="inline-block text-sm font-medium text-accent underline"
      >
        {ka.import.downloadTemplate}
      </a>

      <div className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4">
        <input
          type="file"
          accept=".xlsx"
          onChange={handleFileChange}
          className="block w-full text-sm text-zinc-700"
        />

        <button
          type="button"
          onClick={handleCheck}
          disabled={!file || checking}
          className={primaryButtonClass}
        >
          {checking ? ka.import.checking : ka.import.check}
        </button>
      </div>

      {preview && (
        <div className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4">
          <p className="text-sm font-medium text-zinc-700">
            {importSummaryMessage(preview.okCount, preview.errorCount)}
          </p>

          <ul className="max-h-80 space-y-2 overflow-y-auto">
            {preview.rows.map((row) => (
              <li
                key={row.rowNumber}
                className={`rounded-lg border p-2.5 text-sm ${
                  row.errors.length > 0 ? "border-red-200 bg-red-50" : "border-zinc-100"
                }`}
              >
                <p className="font-medium text-zinc-900">
                  {ka.import.row} {row.rowNumber} · {row.summary}
                </p>
                {row.errors.map((err, i) => (
                  <p key={i} className={errorTextClass}>
                    {err}
                  </p>
                ))}
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={handleImport}
            disabled={!preview.canImport || importing}
            className={primaryButtonClass}
          >
            {importing ? ka.import.importing : ka.import.confirmImport}
          </button>
        </div>
      )}

      {resultMessage && <p className="text-sm font-medium text-green-700">{resultMessage}</p>}
      {resultError && <p className={errorTextClass}>{resultError}</p>}
    </div>
  );
}
