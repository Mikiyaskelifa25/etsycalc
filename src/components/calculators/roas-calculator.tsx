"use client";

import { getCurrency, type CurrencyCode } from "@/config/currencies";
import { ETSY_FEES_VERSION, getCountryFees, listCountryOptions } from "@/config/etsy-fees";
import { CalculatorActions } from "@/components/calculator-results/calculator-actions";
import { Disclaimer, ExampleBanner, ResultsGrid, StatCard, WarningsList } from "@/components/calculator-results/results";
import { MoneyField, NumberField, SelectField } from "@/components/calculators/fields";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trackEvent } from "@/lib/analytics/gtag";
import { computeRoas, countryRateSummary, parseIntField, parseMoneyField } from "@/lib/calculators";
import { usePersistentState } from "@/lib/hooks/use-persistent-state";
import { formatMoney, formatPercent, mulBasisPoints } from "@/lib/money";
import { CALCULATOR_DISCLAIMER } from "@/lib/seo/schema";
import type { ReportPayload } from "@/types/calculator";
import { AlertTriangle, TrendingDown, TrendingUp } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";

const STORAGE_KEY = "etsycalc:roas-calculator:v1";

interface RoasForm {
  adSpend: string;
  attributedRevenue: string;
  attributedOrders: string;
  costPerSale: string;
  shippingActualPerSale: string;
  listingFee: string;
  countryCode: string;
  currency: CurrencyCode;
}

const DEFAULTS: RoasForm = {
  adSpend: "25.00",
  attributedRevenue: "125.00",
  attributedOrders: "5",
  costPerSale: "7.00",
  shippingActualPerSale: "4.20",
  listingFee: "0.20",
  countryCode: "US",
  currency: "USD",
};

const countryOptions = listCountryOptions().map((c) => ({ value: c.code, label: `${c.name} (${c.currency})` }));

export function RoasCalculator() {
  const [form, setForm] = usePersistentState<RoasForm>(STORAGE_KEY, DEFAULTS);
  const startedRef = useRef(false);
  const completedRef = useRef(false);

  function handleFirstInteraction() {
    if (startedRef.current) return;
    startedRef.current = true;
    trackEvent("calculator_started", { calculator: "roas" });
    trackEvent("calculator_used", { calculator: "roas" });
  }

  function update<K extends keyof RoasForm>(key: K) {
    return (value: RoasForm[K]) => {
      handleFirstInteraction();
      setForm((f) => ({ ...f, [key]: value }));
    };
  }

  function handleCountryChange(code: string) {
    handleFirstInteraction();
    const country = getCountryFees(code);
    setForm((f) => ({ ...f, countryCode: code, currency: country ? country.currency : f.currency }));
    trackEvent("country_selected", { country: code });
  }

  const parsed = useMemo(() => {
    const errors: Record<string, string> = {};
    const put = <T,>(key: string, field: { value: T; error: string | null }): T => {
      if (field.error) errors[key] = field.error;
      return field.value;
    };
    const cur = form.currency;
    const adSpend = put("adSpend", parseMoneyField(form.adSpend, cur, { label: "Ad spending" }));
    const attributedRevenue = put("attributedRevenue", parseMoneyField(form.attributedRevenue, cur, { label: "Attributed revenue" }));
    const attributedOrders = put("attributedOrders", parseIntField(form.attributedOrders, { label: "Attributed orders", min: 0, max: 1000000, defaultValue: 0 }));
    const costPerSale = put("costPerSale", parseMoneyField(form.costPerSale, cur, { label: "Product cost per sale" }));
    const shippingActualPerSale = put("shippingActualPerSale", parseMoneyField(form.shippingActualPerSale, cur, { label: "Shipping cost per sale" }));
    const listingFee = put("listingFee", parseMoneyField(form.listingFee, cur, { label: "Listing fee per sale" }));
    return { errors, cur, adSpend, attributedRevenue, attributedOrders, costPerSale, shippingActualPerSale, listingFee };
  }, [form]);

  const computed = useMemo(() => {
    const rates = countryRateSummary({
      countryCode: form.countryCode,
      orderCurrency: form.currency,
      listingFeesPerOrderMinor: parsed.listingFee,
    });
    if (parsed.attributedRevenue <= 0n) return null;
    const orders = BigInt(parsed.attributedOrders);
    const fees = mulBasisPoints(parsed.attributedRevenue, rates.rateSumBp) + rates.flatFeesMinor * orders;
    const productCosts = (parsed.costPerSale + parsed.shippingActualPerSale) * orders;
    const result = computeRoas({
      adSpendMinor: parsed.adSpend,
      attributedRevenueMinor: parsed.attributedRevenue,
      attributedOrders: parsed.attributedOrders,
      productCostsMinor: productCosts,
      feesMinor: fees,
    });
    const warnings: string[] = [];
    if (!rates.hasVerifiedFees) warnings.push("Fees for your country aren't verified in our dataset — the estimate omits processing fees.");
    return { rates, result, warnings, fees, productCosts };
  }, [form, parsed]);

  useEffect(() => {
    if (!completedRef.current && computed) {
      completedRef.current = true;
      trackEvent("calculator_completed", { calculator: "roas" });
    }
  }, [computed]);

  const currency = form.currency;
  const result = computed?.result;

  function buildPayload(): ReportPayload {
    return {
      calculator: "roas",
      calculatorName: "Etsy Ads ROAS Calculator",
      currency,
      generatedAt: new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }),
      feeDataVersion: ETSY_FEES_VERSION,
      inputs: [
        { label: "Ad spending", value: formatMoney(parsed.adSpend, currency), section: "inputs" },
        { label: "Attributed revenue", value: formatMoney(parsed.attributedRevenue, currency), section: "inputs" },
        { label: "Attributed orders", value: String(parsed.attributedOrders), section: "inputs" },
        { label: "Product + shipping cost per sale", value: formatMoney(parsed.costPerSale + parsed.shippingActualPerSale, currency), section: "inputs" },
        { label: "Bank-account country", value: form.countryCode, section: "inputs" },
      ],
      results: computed
        ? [
            { label: "ROAS", value: result?.roas !== null && result?.roas !== undefined ? `${result.roas.toFixed(2)}x` : "—", section: "results" },
            { label: "Advertising cost percentage (ACOS)", value: result?.acosPercent !== null && result?.acosPercent !== undefined ? formatPercent(result.acosPercent) : "—", section: "results" },
            { label: "Advertising cost per sale", value: result?.costPerSaleMinor ? formatMoney(result.costPerSaleMinor, currency) : "—", section: "results" },
            { label: "Etsy fees on attributed sales", value: formatMoney(computed.fees, currency), section: "results" },
            { label: "Profit after advertising", value: result ? formatMoney(result.profitAfterAdsMinor, currency) : "—", section: "results" },
            { label: "Break-even ROAS", value: result?.breakEvenRoas !== null && result?.breakEvenRoas !== undefined ? `${result.breakEvenRoas.toFixed(2)}x` : "—", section: "results" },
            { label: "Break-even ad spending", value: formatMoney(result?.breakEvenAdSpendMinor ?? 0n, currency), section: "results" },
          ]
        : [],
      disclaimer: CALCULATOR_DISCLAIMER,
    };
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-8 xl:gap-10" id="roas-calculator">
      <form
        className="no-print space-y-4 lg:col-span-7"
        onFocusCapture={handleFirstInteraction}
        onSubmit={(e) => e.preventDefault()}
        aria-label="Etsy Ads ROAS calculator inputs"
      >
        <ExampleBanner>
          Example: $25.00 of Etsy Ads that brought in $125.00 across 5 orders, with $7.00 product cost and $4.20
          postage per sale. Revenue-based ROAS looks great — the profit line tells the whole story.
        </ExampleBanner>

        <Card>
          <CardHeader>
            <CardTitle>Advertising results</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <MoneyField id="roas-spend" label="Advertising spending" currency={currency} value={form.adSpend} onChange={update("adSpend")} error={parsed.errors.adSpend} hint="What you spent on Etsy Ads for the period or campaign." />
            <MoneyField id="roas-revenue" label="Ad-attributed revenue" currency={currency} value={form.attributedRevenue} onChange={update("attributedRevenue")} error={parsed.errors.attributedRevenue} hint="Etsy Ads dashboard shows attributed revenue for the same period." />
            <NumberField id="roas-orders" label="Attributed orders" value={form.attributedOrders} onChange={update("attributedOrders")} error={parsed.errors.attributedOrders} hint="Sales driven by ads — used for cost per sale." className="col-span-2 sm:col-span-1" />
            <SelectField id="roas-country" label="Bank-account country" value={form.countryCode} onChange={handleCountryChange} options={countryOptions} hint="Used to estimate the fees on attributed sales." className="col-span-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Costs of the attributed sales</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <MoneyField id="roas-cost" label="Product cost" perUnit="per sale" currency={currency} value={form.costPerSale} onChange={update("costPerSale")} error={parsed.errors.costPerSale} hint="Product + materials for one sale." />
            <MoneyField id="roas-ship" label="Shipping you pay" perUnit="per sale" currency={currency} value={form.shippingActualPerSale} onChange={update("shippingActualPerSale")} error={parsed.errors.shippingActualPerSale} />
            <MoneyField id="roas-listing" label="Listing fee" perUnit="per sale" currency={currency} value={form.listingFee} onChange={update("listingFee")} error={parsed.errors.listingFee} hint="US$0.20 equivalent." className="col-span-2 sm:col-span-1" />
          </CardContent>
        </Card>
      </form>

      <div className="lg:col-span-5">
        <div className="space-y-4 lg:sticky lg:top-24" id="results">
          {!computed || !result ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-sm font-semibold text-ink">Enter attributed revenue to compute ROAS.</p>
                <p className="mt-2 text-xs text-ink-faint">
                  Zero ad spending is a valid state — ROAS will simply show as undefined rather than a made-up number.
                </p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  ROAS results
                  <span className="inline-flex items-center rounded-md bg-background px-2 py-0.5 text-xs font-semibold text-ink-soft">
                    {getCurrency(currency).symbol} {currency}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.keys(parsed.errors).length > 0 ? (
                  <p role="status" className="flex items-center gap-2 rounded-lg bg-danger-soft px-3 py-2 text-xs font-medium text-danger">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden />
                    Some fields need attention — the estimate uses the last valid values.
                  </p>
                ) : null}

                <div className="rounded-xl border border-brand-border bg-brand-soft p-5 text-center">
                  <p className="text-sm font-medium text-ink-soft">Return on ad spend (revenue ÷ spend)</p>
                  <p className="mt-1 text-4xl font-extrabold tabular-nums text-brand-strong">
                    {result.hasSpend && result.roas !== null ? `${result.roas.toFixed(2)}x` : "—"}
                  </p>
                  <p className="mt-1 text-xs text-ink-faint">
                    {result.hasSpend
                      ? `Advertising cost percentage: ${result.acosPercent !== null ? formatPercent(result.acosPercent) : "—"}`
                      : "Enter your ad spending to compute ROAS."}
                  </p>
                </div>

                <ResultsGrid>
                  <StatCard label="Advertising cost per sale" value={result.costPerSaleMinor ? formatMoney(result.costPerSaleMinor, currency) : "—"} />
                  <StatCard label="Etsy fees on attributed sales" value={formatMoney(computed.fees, currency)} hint={`${(computed.rates.rateSumBp / 100).toFixed(2)}% + flat fees`} />
                  <StatCard
                    label="Profit after advertising"
                    value={formatMoney(result.profitAfterAdsMinor, currency)}
                    emphasis
                    tone={result.profitAfterAdsMinor > 0n ? "positive" : "negative"}
                    hint="Revenue − fees − product costs − ad spend"
                  />
                  <StatCard
                    label="Break-even ad spending"
                    value={formatMoney(result.breakEvenAdSpendMinor, currency)}
                    hint="Maximum spend before this campaign loses money"
                  />
                  <StatCard
                    label="Break-even ROAS"
                    value={result.breakEvenRoas !== null ? `${result.breakEvenRoas.toFixed(2)}x` : "—"}
                    wide
                    hint={
                      result.adsCannotBeProfitable
                        ? "No ROAS can save these sales — costs and fees already exceed revenue"
                        : "Your actual ROAS must stay above this line"
                    }
                  />
                </ResultsGrid>

                {result.hasSpend && result.profitAfterAdsMinor > 0n && result.breakEvenRoas !== null && result.roas !== null ? (
                  <div role="status" className="flex items-start gap-2 rounded-xl border border-brand-border bg-brand-soft p-4 text-sm text-ink">
                    <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-brand-strong" aria-hidden />
                    <span>
                      Your {result.roas.toFixed(2)}x ROAS is above the {result.breakEvenRoas.toFixed(2)}x break-even — this
                      campaign is genuinely profitable after fees and product costs.
                    </span>
                  </div>
                ) : result.hasSpend ? (
                  <div role="alert" className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger-soft p-4 text-sm text-danger">
                    <TrendingDown className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                    <span>
                      Even with the ad spend counted, this campaign is losing money after fees and product costs. A
                      revenue-based ROAS can look healthy while profit is negative — compare with the break-even line.
                    </span>
                  </div>
                ) : null}

                <WarningsList warnings={computed.warnings} />

                <CalculatorActions calculator="roas" payload={buildPayload} onReset={() => setForm(DEFAULTS)} />
                <Disclaimer text={CALCULATOR_DISCLAIMER} />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
