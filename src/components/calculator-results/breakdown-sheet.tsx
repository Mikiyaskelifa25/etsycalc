"use client";

import type { CurrencyCode } from "@/config/currencies";
import { getCurrency } from "@/config/currencies";
import { formatMoney, formatPercent, type Minor } from "@/lib/money";
import { cn } from "@/lib/utils/cn";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";

/* Sequential line-by-line results ledger shown inside the shadcn/ui Sheet.
   Sections carry a sign so fee and cost lines render as debits without each
   caller having to repeat the minus sign. */

export interface LedgerRow {
  label: string;
  amountMinor: Minor;
  hint?: string;
}

export interface LedgerSection {
  heading: string;
  sign: "credit" | "debit";
  rows: LedgerRow[];
  footer: { label: string; amountMinor: Minor };
}

export interface BreakdownResult {
  proceedsMinor: Minor;
  expensesPercent: number;
  profitMinor: Minor;
  marginPercent: number;
  perItemMinor: Minor;
  per100Sentence: string;
  isProfitable: boolean;
}

export function BreakdownSheet({
  open,
  onOpenChange,
  currency,
  orderLabel,
  sections,
  result,
  disclaimer,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currency: CurrencyCode;
  orderLabel: string;
  sections: LedgerSection[];
  result: BreakdownResult;
  disclaimer: string;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full gap-0 sm:max-w-md">
        <SheetHeader className="border-b border-line pb-4">
          <SheetTitle>Full results breakdown</SheetTitle>
          <SheetDescription>{orderLabel}</SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          <div className="space-y-6">
            {sections.map((section) => {
              const debit = section.sign === "debit";
              return (
                <section key={section.heading}>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-faint">
                    {section.heading}
                  </h3>
                  <ul className="mt-2 space-y-2">
                    {section.rows.map((row) => (
                      <li key={row.label} className="flex items-start justify-between gap-3 text-sm">
                        <span className="min-w-0 text-ink-soft">
                          {row.label}
                          {row.hint ? (
                            <span className="block text-xs leading-snug text-ink-faint">{row.hint}</span>
                          ) : null}
                        </span>
                        <span className="shrink-0 font-medium tabular-nums text-ink">
                          {debit ? "−" : ""}
                          {formatMoney(row.amountMinor, currency)}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-2 flex items-center justify-between gap-3 border-t border-line pt-2 text-sm">
                    <span className="font-semibold text-ink">{section.footer.label}</span>
                    <span
                      className={cn(
                        "shrink-0 font-bold tabular-nums",
                        debit ? "text-danger" : "text-ink",
                      )}
                    >
                      {debit ? "−" : ""}
                      {formatMoney(section.footer.amountMinor, currency)}
                    </span>
                  </div>
                </section>
              );
            })}

            <section
              className={cn(
                "rounded-xl border p-4",
                result.isProfitable ? "border-brand-border bg-brand-soft" : "border-danger/30 bg-danger-soft",
              )}
            >
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-faint">Result</h3>
              <dl className="mt-2 space-y-2 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-ink-soft">Estimated seller proceeds</dt>
                  <dd className="font-semibold tabular-nums text-ink">{formatMoney(result.proceedsMinor, currency)}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-ink-soft">Total expenses</dt>
                  <dd className="font-semibold tabular-nums text-ink">
                    {formatPercent(result.expensesPercent)} of revenue
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-ink-soft">Estimated net profit</dt>
                  <dd
                    className={cn(
                      "text-xl font-bold tabular-nums",
                      result.isProfitable ? "text-brand-strong" : "text-danger",
                    )}
                  >
                    {formatMoney(result.profitMinor, currency)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-ink-soft">Profit margin</dt>
                  <dd
                    className={cn(
                      "font-semibold tabular-nums",
                      result.isProfitable ? "text-brand-strong" : "text-danger",
                    )}
                  >
                    {formatPercent(result.marginPercent)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-ink-soft">Profit per item</dt>
                  <dd className="font-semibold tabular-nums text-ink">{formatMoney(result.perItemMinor, currency)}</dd>
                </div>
              </dl>
              <p className="mt-3 border-t border-line pt-3 text-xs leading-relaxed text-ink">
                {result.isProfitable ? (
                  <>
                    Out of every <span className="font-semibold">100 in sales</span>, you keep approximately{" "}
                    <span className="font-bold text-brand-strong">{result.per100Sentence}</span> after the expenses
                    included in this estimate.
                  </>
                ) : (
                  <span className="font-medium text-danger">
                    This order loses money — expenses exceed revenue. Raise your price or cut costs before listing at
                    these numbers.
                  </span>
                )}
              </p>
            </section>

            <p className="text-xs leading-relaxed text-ink-faint">{disclaimer}</p>
          </div>
        </div>

        <p className="border-t border-line px-4 py-3 text-[11px] text-ink-faint">
          Live view — figures follow the calculator instantly. Currency: {getCurrency(currency).symbol} {currency}
        </p>
      </SheetContent>
    </Sheet>
  );
}
