"use client";

import { COMMON_CURRENCIES, getCurrency, type CurrencyCode } from "@/config/currencies";
import { OFFSITE_ADS } from "@/config/etsy-fees";
import { CalculatorActions } from "@/components/calculator-results/calculator-actions";
import {
  Disclaimer,
  ExampleBanner,
  FeeBreakdownList,
  ResultsGrid,
  StatCard,
  WarningsList,
} from "@/components/calculator-results/results";
import { MoneyField, SelectField } from "@/components/calculators/fields";
import { Toggle } from "@/components/ui/toggle";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trackEvent } from "@/lib/analytics/gtag";
import { parseMoneyField } from "@/lib/calculators";
import { usePersistentState } from "@/lib/hooks/use-persistent-state";
import { formatBp, formatMoney, maxMinor, minMinor, mulBasisPoints, percentOf, type Minor } from "@/lib/money";
import { CALCULATOR_DISCLAIMER } from "@/lib/seo/schema";
import type { FeeLine } from "@/lib/calculators/etsy-fees";
import type { ReportPayload } from "@/types/calculator";
import { useEffect, useMemo, useRef } from "react";

const STORAGE_KEY = "etsycalc:offsite-ads-calculator:v1";

interface OffsiteForm {
  orderTotal: string;
  currency: CurrencyCode;
  thresholdReached: boolean;
}

const DEFAULTS: OffsiteForm = {
  orderTotal: "45.00",
  currency: "USD",
  thresholdReached: false,
};

const currencyOptions = [
  ...COMMON_CURRENCIES.slice(0, 6),
  ...COMMON_CURRENCIES.slice(6),
].map((code) => ({ value: code, label: `${getCurrency(code).symbol} ${code}` }));

export function OffsiteAdsCalculator() {
  const [form, setForm] = usePersistentState<OffsiteForm>(STORAGE_KEY, DEFAULTS);
  const startedRef = useRef(false);
  const completedRef = useRef(false);

  function handleFirstInteraction() {
    if (startedRef.current) return;
    startedRef.current = true;
    trackEvent("calculator_started", { calculator: "offsite-ads" });
    trackEvent("calculator_used", { calculator: "offsite-ads" });
  }

  const parsed = useMemo(() => {
    const total = parseMoneyField(form.orderTotal, form.currency, { label: "Order total" });
    return { total, errors: { orderTotal: total.error } };
  }, [form]);

  const result = useMemo(() => {
    if (parsed.total.value <= 0n) return null;
    const rateBp = form.thresholdReached ? OFFSITE_ADS.discountedRateBp : OFFSITE_ADS.standardRateBp;
    const rawFee = mulBasisPoints(parsed.total.value, rateBp);
    const capAppliesDirectly = form.currency === OFFSITE_ADS.maxFeeCurrency;
    const fee: Minor = capAppliesDirectly ? minMinor(rawFee, OFFSITE_ADS.maxFeePerOrderMinor) : rawFee;
    const capped = capAppliesDirectly && rawFee > OFFSITE_ADS.maxFeePerOrderMinor;
    const netProceeds = parsed.total.value - fee;
    const withoutAds = parsed.total.value;
    return {
      rateBp,
      rawFee,
      fee,
      capped,
      capAppliesDirectly,
      netProceeds,
      feePercent: percentOf(fee, parsed.total.value),
      proceedsLostPercent: percentOf(fee, withoutAds),
    };
  }, [parsed.total.value, form.thresholdReached, form.currency]);

  useEffect(() => {
    if (!completedRef.current && result) {
      completedRef.current = true;
      trackEvent("calculator_completed", { calculator: "offsite-ads" });
    }
  }, [result]);

  function handleFirstChange() {
    handleFirstInteraction();
  }

  const currency = form.currency;

  const lines: FeeLine[] = result
    ? [
        {
          kind: "offsite-ads",
          label: `Offsite Ads fee (${formatBp(result.rateBp)}${form.thresholdReached ? " — threshold reached" : ""})`,
          amountMinor: result.fee,
          formula: `${formatBp(result.rateBp)} × ${formatMoney(parsed.total.value, currency)}`,
          note: result.capped
            ? "Capped at Etsy's maximum of $100.00 per attributed order — without the cap this order's fee would be higher."
            : result.capAppliesDirectly
              ? "Etsy caps Offsite Ads fees at $100 per order; this fee is below the cap."
              : `Fees are shown in ${currency}. Etsy's US$100-per-order cap applies in USD and is not converted here.`,
        },
      ]
    : [];

  function buildPayload(): ReportPayload {
    return {
      calculator: "offsite-ads",
      calculatorName: "Etsy Offsite Ads Calculator",
      currency,
      generatedAt: new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }),
      feeDataVersion: "2026-12-01.1",
      inputs: [
        { label: "Order total (incl. shipping)", value: formatMoney(parsed.total.value, currency), section: "inputs" },
        { label: "Order currency", value: currency, section: "inputs" },
        { label: "Threshold reached", value: form.thresholdReached ? "yes (12% rate)" : "no (15% rate)", section: "inputs" },
      ],
      results: result
        ? [
            { label: "Offsite Ads fee", value: formatMoney(result.fee, currency), section: "results" },
            { label: "Fee as % of order", value: `${result.feePercent.toFixed(1)}%`, section: "results" },
            { label: "Net proceeds after fee", value: formatMoney(result.netProceeds, currency), section: "results" },
            { label: "Proceeds without Offsite Ads", value: formatMoney(parsed.total.value, currency), section: "results" },
            { label: "Difference", value: formatMoney(parsed.total.value - result.netProceeds, currency), section: "results" },
          ]
        : [],
      disclaimer: CALCULATOR_DISCLAIMER,
    };
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-8 xl:gap-10" id="offsite-ads-calculator">
      <form
        className="no-print space-y-4 lg:col-span-7"
        onFocusCapture={handleFirstInteraction}
        onSubmit={(e) => e.preventDefault()}
        aria-label="Etsy Offsite Ads calculator inputs"
      >
        <ExampleBanner>
          Offsite Ads fees apply to the whole attributed order, including shipping — enter the full order total.
        </ExampleBanner>

        <Card>
          <CardHeader>
            <CardTitle>Attributed order</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <MoneyField
              id="offsite-total"
              label="Order total"
              perUnit="incl. shipping"
              currency={currency}
              value={form.orderTotal}
              onChange={(v) => {
                handleFirstChange();
                setForm((f) => ({ ...f, orderTotal: v }));
              }}
              error={parsed.errors.orderTotal}
              hint="Item price + shipping + gift wrap for the order Etsy advertised."
              className="col-span-2"
            />
            <SelectField
              id="offsite-currency"
              label="Order currency"
              value={form.currency}
              onChange={(v) => {
                handleFirstChange();
                setForm((f) => ({ ...f, currency: v as CurrencyCode }));
              }}
              options={currencyOptions}
              hint="The US$100 per-order cap is applied exactly on USD orders."
            />
            <div className="rounded-xl border border-line bg-background p-4">
              <Toggle
                id="offsite-threshold"
                label="Reached US$10,000 in sales (past 365 days)"
                checked={form.thresholdReached}
                onChange={(v) => {
                  handleFirstChange();
                  setForm((f) => ({ ...f, thresholdReached: v }));
                }}
                hint="Threshold sellers pay 12% instead of 15%."
              />
            </div>
          </CardContent>
        </Card>
      </form>

      <div className="lg:col-span-5">
        <div className="space-y-4 lg:sticky lg:top-24" id="results">
          {!result ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-sm font-semibold text-ink">Enter an order total to see the Offsite Ads fee.</p>
                <p className="mt-2 text-xs text-ink-faint">Results update instantly as you type.</p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Offsite Ads result
                  <span className="inline-flex items-center rounded-md bg-background px-2 py-0.5 text-xs font-semibold text-ink-soft">
                    {getCurrency(currency).symbol} {currency}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <ResultsGrid>
                  <StatCard
                    label="Offsite Ads fee"
                    value={formatMoney(result.fee, currency)}
                    emphasis
                    tone="negative"
                    hint={`${formatBp(result.rateBp)} of ${formatMoney(parsed.total.value, currency)}${result.capped ? " (capped at $100.00)" : ""}`}
                  />
                  <StatCard
                    label="Maximum applicable fee"
                    value={formatMoney(
                      result.capAppliesDirectly ? OFFSITE_ADS.maxFeePerOrderMinor : result.rawFee,
                      currency,
                    )}
                    hint={result.capAppliesDirectly ? "Etsy's per-order cap is $100.00" : `No cap applied in ${currency}`}
                  />
                  <StatCard label="Net proceeds after the ad fee" value={formatMoney(result.netProceeds, currency)} tone="positive" emphasis />
                  <StatCard label="Fee as a share of the order" value={`${result.feePercent.toFixed(1)}%`} />
                </ResultsGrid>

                <div className="rounded-xl border border-line bg-background p-4">
                  <p className="text-sm font-semibold text-ink">Same order without Offsite Ads</p>
                  <dl className="mt-2 space-y-1.5 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-ink-soft">Seller proceeds, ordinary sale</dt>
                      <dd className="font-semibold tabular-nums text-ink">{formatMoney(parsed.total.value, currency)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-ink-soft">Proceeds lost to the ad fee</dt>
                      <dd className="font-semibold tabular-nums text-danger">−{formatMoney(result.fee, currency)}</dd>
                    </div>
                    <div className="flex justify-between border-t border-line pt-1.5">
                      <dt className="font-medium text-ink">You keep vs ordinary sale</dt>
                      <dd className="font-bold tabular-nums text-brand-strong">
                        {formatMoney(maxMinor(0n, parsed.total.value - result.netProceeds), currency)} less
                      </dd>
                    </div>
                  </dl>
                </div>

                <FeeBreakdownList lines={lines} currency={currency} title="How the fee was calculated" />
                <WarningsList
                  warnings={
                    result.capAppliesDirectly
                      ? []
                      : [`The US$100 per-order cap was not applied because this order is in ${currency}; convert the order to USD (or check your account) for the exact capped fee.`]
                  }
                />

                <CalculatorActions calculator="offsite-ads" payload={buildPayload} onReset={() => setForm(DEFAULTS)} />
                <Disclaimer text={CALCULATOR_DISCLAIMER} />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
