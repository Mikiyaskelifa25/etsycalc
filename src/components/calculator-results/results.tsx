import { getCurrency, type CurrencyCode } from "@/config/currencies";
import { formatMoney, type Minor } from "@/lib/money";
import { cn } from "@/lib/utils/cn";
import { ChevronDown, Info, ShieldAlert } from "lucide-react";
import type { ReactNode } from "react";

export type ResultTone = "neutral" | "positive" | "negative" | "brand";

const toneClasses: Record<ResultTone, string> = {
  neutral: "text-ink",
  positive: "text-brand-strong",
  negative: "text-danger",
  brand: "text-brand-strong",
};

export interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
  tone?: ResultTone;
  emphasis?: boolean;
  wide?: boolean;
}

export function StatCard({ label, value, hint, tone = "neutral", emphasis, wide }: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border p-4 transition-colors",
        emphasis ? "border-brand-border bg-brand-soft" : "border-line bg-surface",
        wide && "col-span-2 sm:col-span-3",
      )}
    >
      <p className="text-xs font-medium text-ink-soft">{label}</p>
      <p className={cn("mt-1 text-xl font-bold tabular-nums sm:text-2xl", toneClasses[tone])}>{value}</p>
      {hint ? <p className="mt-1 text-xs leading-snug text-ink-faint">{hint}</p> : null}
    </div>
  );
}

export function ResultsGrid({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("grid grid-cols-2 gap-3 sm:grid-cols-3", className)}>{children}</div>
  );
}

/** Fee fields shared by the Etsy and marketplace engines. */
export interface FeeLineLike {
  kind: string;
  label: string;
  amountMinor: Minor;
  formula: string;
  note?: string;
}

export function FeeBreakdownList({
  lines,
  currency,
  title = "Fee breakdown",
}: {
  lines: FeeLineLike[];
  currency: CurrencyCode;
  title?: string;
}) {
  if (lines.length === 0) return null;
  return (
    <div>
      <h4 className="text-sm font-semibold text-ink">{title}</h4>
      <ul className="mt-2 divide-y divide-line">
        {lines.map((line, index) => (
          <li key={`${line.kind}-${index}`}>
            <details className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-md py-2.5 pr-1 hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
                <span className="flex min-w-0 items-center gap-1.5 text-sm text-ink">
                  <span className="truncate">{line.label}</span>
                  {line.note ? (
                    <ChevronDown
                      className="h-3.5 w-3.5 shrink-0 text-ink-faint transition-transform group-open:rotate-180"
                      aria-hidden
                    />
                  ) : null}
                </span>
                <span className="shrink-0 text-sm font-semibold tabular-nums text-ink">
                  −{formatMoney(line.amountMinor, currency)}
                </span>
              </summary>
              {line.note || line.formula ? (
                <div className="pb-3 text-xs leading-relaxed text-ink-faint">
                  <p>
                    <span className="font-medium text-ink-soft">How it&apos;s calculated:</span> {line.formula}
                  </p>
                  {line.note ? <p className="mt-1">{line.note}</p> : null}
                </div>
              ) : null}
            </details>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function WarningsList({ warnings }: { warnings: string[] }) {
  if (warnings.length === 0) return null;
  return (
    <div role="status" className="rounded-xl border border-warning/30 bg-warning-soft p-4">
      <p className="flex items-center gap-2 text-sm font-semibold text-warning">
        <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden />
        Check these before you rely on the numbers
      </p>
      <ul className="mt-2 list-disc space-y-1 pl-6 text-xs leading-relaxed text-ink-soft">
        {warnings.map((warning) => (
          <li key={warning}>{warning}</li>
        ))}
      </ul>
    </div>
  );
}

export function LossBanner({ revenue, currency }: { revenue: Minor; currency: CurrencyCode }) {
  return (
    <div role="alert" className="rounded-xl border border-danger/30 bg-danger-soft p-4 text-sm text-danger">
      <span className="font-semibold">This order loses money.</span> Expenses exceed the{" "}
      {formatMoney(revenue, currency)} of revenue — raise your price or cut costs before listing at these numbers.
    </div>
  );
}

export function KeptPer100({ sentence }: { sentence: string }) {
  return (
    <div className="rounded-xl border border-brand-border bg-brand-soft p-4 text-sm leading-relaxed text-ink">
      Out of every {""}
      <span className="font-semibold">100 in sales</span>, you keep approximately{" "}
      <span className="font-bold text-brand-strong">{sentence}</span> after the expenses included in this estimate.
    </div>
  );
}

export function Disclaimer({ text }: { text: string }) {
  return (
    <p className="flex gap-2 rounded-xl bg-background p-4 text-xs leading-relaxed text-ink-faint">
      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
      <span>{text}</span>
    </p>
  );
}

export function ExampleBanner({ children }: { children: ReactNode }) {
  return (
    <div className="no-print rounded-xl border border-info/25 bg-info-soft px-4 py-3 text-xs font-medium leading-relaxed text-info">
      {children}
    </div>
  );
}

export function CurrencyTag({ currency }: { currency: CurrencyCode }) {
  return (
    <span className="inline-flex items-center rounded-md bg-background px-2 py-0.5 text-xs font-semibold text-ink-soft">
      {getCurrency(currency).symbol} {currency}
    </span>
  );
}
