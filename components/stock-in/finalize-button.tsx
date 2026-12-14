"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ka } from "@/lib/i18n/ka";
import { errorTextClass, primaryButtonClass } from "@/lib/ui";
import { finalizeShipment } from "@/app/actions/shipments";

export function FinalizeButton({ shipmentId }: { shipmentId: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleFinalize() {
    setLoading(true);
    setError(null);
    const result = await finalizeShipment(shipmentId);
    setLoading(false);

    if ("error" in result) {
      setError(result.error);
      return;
    }

    router.refresh();
  }

  if (!confirming) {
    return (
      <button type="button" onClick={() => setConfirming(true)} className={primaryButtonClass}>
        {ka.stockIn.finalize}
      </button>
    );
  }

  return (
    <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-4">
      <p className="text-sm text-zinc-700">{ka.stockIn.finalizeConfirm}</p>
      {error && <p className={errorTextClass}>{error}</p>}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleFinalize}
          disabled={loading}
          className={primaryButtonClass}
        >
          {ka.stockIn.finalize}
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          disabled={loading}
          className="shrink-0 rounded-lg border border-zinc-300 px-4 text-sm font-medium text-zinc-700"
        >
          {ka.common.cancel}
        </button>
      </div>
    </div>
  );
}
