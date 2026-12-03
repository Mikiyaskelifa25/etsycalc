"use client";

import { buildCopyText, downloadPdfReport, type ReportPayload } from "@/lib/report/pdf";
import { trackEvent } from "@/lib/analytics/gtag";
import { cn } from "@/lib/utils/cn";
import { Copy, Download, Printer, RotateCcw } from "lucide-react";
import { useState } from "react";
import { useFlash } from "@/lib/hooks/use-flash";

interface CalculatorActionsProps {
  payload: () => ReportPayload;
  onReset: () => void;
  resetLabel?: string;
  calculator: string;
  className?: string;
}

/**
 * Reset / Copy / PDF / Print actions shared by every calculator.
 * All four are fully functional; the PDF is generated client-side.
 */
export function CalculatorActions({ payload, onReset, resetLabel = "Reset calculator", calculator, className }: CalculatorActionsProps) {
  const [flash, showFlash] = useFlash();
  const [busy, setBusy] = useState<"copy" | "pdf" | null>(null);

  async function handleCopy() {
    setBusy("copy");
    let ok = true;
    try {
      await navigator.clipboard?.writeText(buildCopyText(payload()));
    } catch {
      ok = false;
    }
    setBusy(null);
    trackEvent("results_copied", { calculator });
    showFlash(ok ? "Results copied to your clipboard." : "Copying failed — select the text manually.");
  }

  async function handlePdf() {
    setBusy("pdf");
    const ok = await downloadPdfReport(payload());
    setBusy(null);
    trackEvent("pdf_report_downloaded", { calculator });
    showFlash(ok ? "PDF report downloaded." : "Could not generate the PDF on this device.");
  }

  return (
    <div className={cn("no-print relative", className)}>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            onReset();
            trackEvent("calculator_reset", { calculator });
            showFlash("Calculator reset to the example values.");
          }}
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-line-strong bg-surface px-3 text-sm font-medium text-ink transition-colors hover:border-brand-border hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <RotateCcw className="h-4 w-4" aria-hidden />
          {resetLabel}
        </button>
        <button
          type="button"
          onClick={handleCopy}
          disabled={busy !== null}
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-line-strong bg-surface px-3 text-sm font-medium text-ink transition-colors hover:border-brand-border hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-60"
        >
          <Copy className="h-4 w-4" aria-hidden />
          {busy === "copy" ? "Copying…" : "Copy results"}
        </button>
        <button
          type="button"
          onClick={handlePdf}
          disabled={busy !== null}
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-line-strong bg-surface px-3 text-sm font-medium text-ink transition-colors hover:border-brand-border hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-60"
        >
          <Download className="h-4 w-4" aria-hidden />
          {busy === "pdf" ? "Preparing…" : "Download PDF report"}
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-line-strong bg-surface px-3 text-sm font-medium text-ink transition-colors hover:border-brand-border hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <Printer className="h-4 w-4" aria-hidden />
          Print results
        </button>
      </div>
      <p aria-live="polite" className={flash ? "mt-2 text-xs font-medium text-brand-strong" : "sr-only"}>
        {flash ?? ""}
      </p>
    </div>
  );
}
