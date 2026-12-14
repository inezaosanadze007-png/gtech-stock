"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { BrowserMultiFormatReader, type IScannerControls } from "@zxing/browser";
import { BarcodeFormat, DecodeHintType } from "@zxing/library";
import { ka } from "@/lib/i18n/ka";
import { inputClass, primaryButtonClass } from "@/lib/ui";

// Broad format list: product barcodes are EAN/UPC, but serial-number
// labels printed by hardware makers vary a lot (CODE_128, CODE_39, ITF
// are all common on asset/serial tags) — narrowing this to only EAN/UPC
// silently fails to decode anything else.
const HINTS = new Map<DecodeHintType, unknown>([
  [
    DecodeHintType.POSSIBLE_FORMATS,
    [
      BarcodeFormat.CODE_128,
      BarcodeFormat.CODE_39,
      BarcodeFormat.CODABAR,
      BarcodeFormat.ITF,
      BarcodeFormat.EAN_13,
      BarcodeFormat.EAN_8,
      BarcodeFormat.UPC_A,
      BarcodeFormat.UPC_E,
      BarcodeFormat.QR_CODE,
      BarcodeFormat.DATA_MATRIX,
    ],
  ],
  [DecodeHintType.TRY_HARDER, true],
]);

function vibrate() {
  if (typeof navigator !== "undefined" && navigator.vibrate) navigator.vibrate(200);
}

function cameraErrorMessage(error: unknown): string {
  const name = error instanceof Error ? error.name : "";
  switch (name) {
    case "NotAllowedError":
    case "SecurityError":
      return ka.scanner.permissionDenied;
    case "NotFoundError":
    case "OverconstrainedError":
      return ka.scanner.noCamera;
    default:
      return ka.scanner.cameraError;
  }
}

type ScannedEntry = {
  code: string;
  duplicate: boolean;
};

export type BarcodeScannerProps = {
  /** Called once per accepted scan (camera or manual/keyboard-wedge entry). */
  onDetected: (code: string) => void;
  /** Called when the scanner should close — after a single-mode hit, or the user cancels/finishes. */
  onClose: () => void;
  /**
   * Single mode (default) returns the first code and closes immediately —
   * for a single field like a product's barcode. Continuous mode keeps the
   * camera running for scanning many serials in a row, showing a running
   * list and flagging repeats — for bulk intake screens (e.g. stock-in).
   */
  continuous?: boolean;
};

export function BarcodeScanner({ onDetected, onClose, continuous = false }: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const manualInputRef = useRef<HTMLInputElement>(null);

  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualValue, setManualValue] = useState("");
  const [scanned, setScanned] = useState<ScannedEntry[]>([]);

  useEffect(() => {
    let cancelled = false;
    const reader = new BrowserMultiFormatReader(HINTS, { delayBetweenScanSuccess: 1500 });

    reader
      .decodeFromConstraints(
        {
          video: {
            facingMode: { ideal: "environment" },
            // Default camera resolution on many phones is too low to
            // resolve the narrow bars of a small serial-number barcode —
            // request a sharper stream (browsers clamp to the nearest
            // supported size, so this never fails as an "ideal" hint).
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
        },
        videoRef.current ?? undefined,
        (result) => {
          if (result && !cancelled) acceptCode(result.getText());
        },
      )
      .then((controls) => {
        if (cancelled) {
          controls.stop();
          return;
        }
        controlsRef.current = controls;
      })
      .catch((err) => {
        if (!cancelled) setCameraError(cameraErrorMessage(err));
      });

    return () => {
      cancelled = true;
      controlsRef.current?.stop();
      controlsRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function acceptCode(code: string) {
    vibrate();

    if (continuous) {
      setScanned((prev) => {
        const duplicate = prev.some((entry) => entry.code === code);
        return [...prev, { code, duplicate }];
      });
      onDetected(code);
      manualInputRef.current?.focus();
      return;
    }

    controlsRef.current?.stop();
    onDetected(code);
    onClose();
  }

  function handleManualSubmit(e: FormEvent) {
    e.preventDefault();
    const value = manualValue.trim();
    if (!value) return;
    setManualValue("");
    acceptCode(value);
  }

  if (typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex flex-col bg-black">
      <div className="flex items-center justify-between p-4">
        <span className="text-base font-medium text-white">{ka.scanner.title}</span>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg px-3 py-2 text-sm font-medium text-white active:bg-white/10"
        >
          {ka.common.cancel}
        </button>
      </div>

      <div className="relative flex-1 overflow-hidden bg-zinc-900">
        <video
          ref={videoRef}
          muted
          playsInline
          autoPlay
          className="h-full w-full object-cover"
        />

        {cameraError && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/80 p-6 text-center">
            <p className="text-sm text-white">{cameraError}</p>
          </div>
        )}
      </div>

      <div className="space-y-3 bg-white p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <form onSubmit={handleManualSubmit} className="flex gap-2">
          <input
            ref={manualInputRef}
            value={manualValue}
            onChange={(e) => setManualValue(e.target.value)}
            placeholder={ka.scanner.manualPlaceholder}
            autoFocus
            className={inputClass}
          />
          <button
            type="submit"
            className="shrink-0 rounded-lg bg-accent px-4 text-sm font-medium text-white"
          >
            {ka.common.add}
          </button>
        </form>

        {continuous && scanned.length > 0 && (
          <div className="max-h-40 overflow-y-auto rounded-lg border border-zinc-200">
            {[...scanned].reverse().map((entry, i) => (
              <div
                key={scanned.length - 1 - i}
                className={`flex items-center justify-between px-3 py-2 text-sm ${
                  entry.duplicate ? "bg-red-50 text-red-700" : "text-zinc-800"
                } ${i !== 0 ? "border-t border-zinc-100" : ""}`}
              >
                <span>{entry.code}</span>
                {entry.duplicate && (
                  <span className="text-xs font-medium">{ka.scanner.duplicate}</span>
                )}
              </div>
            ))}
          </div>
        )}

        {continuous && (
          <button type="button" onClick={onClose} className={primaryButtonClass}>
            {ka.scanner.done} ({scanned.length})
          </button>
        )}
      </div>
    </div>,
    document.body,
  );
}
