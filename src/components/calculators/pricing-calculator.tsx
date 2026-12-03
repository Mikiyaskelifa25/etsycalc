"use client";

import { getCurrency, type CurrencyCode } from "@/config/currencies";
import { ETSY_FEES_VERSION, getCountryFees, listCountryOptions } from "@/config/etsy-fees";
import { CalculatorActions } from "@/components/calculator-results/calculator-actions";
import {
  Disclaimer,
  ExampleBanner,
  KeptPer100,
  ResultsGrid,
  StatCard,
  WarningsList,
} from "@/components/calculator-results/results";
import { MoneyField, NumberField, PercentField, SegmentedField, SelectField } from "@/components/calculators/fields";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Toggle } from "@/components/ui/toggle";
import { trackEvent } from "@/lib/analytics/gtag";
import {
  countryRateSummary,
  parseIntField,
  parseLaborMinutes,
  parseMoneyField,
  parsePercentField,
  solvePrice,
} from "@/lib/calculators";
import { usePersistentState } from "@/lib/hooks/use-persistent-state";
import { formatBp, formatMoney, formatPercent, mulDivRound, sumMinor } from "@/lib/money";
import { CALCULATOR_DISCLAIMER } from "@/lib/seo/schema";
import type { ReportPayload } from "@/types/calculator";
import { AlertTriangle, Info } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";

const STORAGE_KEY = "etsycalc:pricing-calculator:v1";

interface PricingForm {
  mode: "fixed" | "margin";
  targetProfit: string;
  targetMargin: string;
  quantity: string;
  productCost: string;
  materials: string;
  packaging: string;
  shippingCharged: string;
  shippingActual: string;
  laborMinutes: string;
  hourlyRate: string;
  otherCosts: string;
  countryCode: string;
  currency: CurrencyCode;
  listingFee: string;
  offsiteEnabled: boolean;
  offsiteThresholdReached: boolean;
}

const DEFAULTS: PricingForm = {
  mode: "fixed",
  targetProfit: "5.00",
  targetMargin: "25",
  quantity: "1",
  productCost: "6.00",
  materials: "0.00",
  packaging: "1.00",
  shippingCharged: "4.50",
  shippingActual: "4.20",
  laborMinutes: "30",
  hourlyRate: "18.00",
  otherCosts: "0",
  countryCode: "US",
  currency: "USD",
  listingFee: "0.20",
  offsiteEnabled: false,
  offsiteThresholdReached: false,
};

const countryOptions = listCountryOptions().map((c) => ({ value: c.code, label: `${c.name} (${c.currency})` }));

export function PricingCalculator() {
  const [form, setForm] = usePersistentState<PricingForm>(STORAGE_KEY, DEFAULTS);
  const startedRef = useRef(false);
  const completedRef = useRef(false);

  function handleFirstInteraction() {
    if (startedRef.current) return;
    startedRef.current = true;
    trackEvent("calculator_started", { calculator: "pricing" });
    trackEvent("calculator_used", { calculator: "pricing" });
  }

  function update<K extends keyof PricingForm>(key: K) {
    return (value: PricingForm[K]) => {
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
    const targetProfit = put("targetProfit", parseMoneyField(form.targetProfit, cur, { label: "Target profit" }));
    const targetMargin = put("targetMargin", parsePercentField(form.targetMargin, { label: "Target margin", max: 99 }));
    const quantity = put("quantity", parseIntField(form.quantity, { label: "Quantity", min: 1, max: 1000, defaultValue: 1 }));
    const productCost = put("productCost", parseMoneyField(form.productCost, cur, { label: "Product cost" }));
    const materials = put("materials", parseMoneyField(form.materials, cur, { label: "Material cost" }));
    const packaging = put("packaging", parseMoneyField(form.packaging, cur, { label: "Packaging" }));
    const shippingCharged = put("shippingCharged", parseMoneyField(form.shippingCharged, cur, { label: "Shipping charged" }));
    const shippingActual = put("shippingActual", parseMoneyField(form.shippingActual, cur, { label: "Actual shipping" }));
    const laborMinutes = put("laborMinutes", parseLaborMinutes(form.laborMinutes, "Labor time"));
    const hourlyRate = put("hourlyRate", parseMoneyField(form.hourlyRate, cur, { label: "Hourly rate" }));
    const otherCosts = put("otherCosts", parseMoneyField(form.otherCosts, cur, { label: "Other costs" }));
    const listingFee = put("listingFee", parseMoneyField(form.listingFee, cur, { label: "Listing fee" }));
    return {
      errors,
      cur,
      targetProfit,
      targetMargin,
      quantity,
      productCost,
      materials,
      packaging,
      shippingCharged,
      shippingActual,
      laborMinutes,
      hourlyRate,
      otherCosts,
      listingFee,
    };
  }, [form]);

  const computed = useMemo(() => {
    const rates = countryRateSummary({
      countryCode: form.countryCode,
      orderCurrency: form.currency,
      offsiteAdsEnabled: form.offsiteEnabled,
      offsiteThresholdReached: form.offsiteThresholdReached,
      listingFeesPerOrderMinor: parsed.listingFee,
    });
    const itemCosts = (parsed.productCost + parsed.materials + parsed.packaging) * BigInt(parsed.quantity);
    const labor = mulDivRound(parsed.hourlyRate, BigInt(parsed.laborMinutes), 60n);
    const otherCosts = labor + parsed.otherCosts;
    const result = solvePrice({
      rateSumBp: rates.rateSumBp,
      flatFeesMinor: rates.flatFeesMinor,
      itemCostsMinor: itemCosts,
      shippingChargedMinor: parsed.shippingCharged,
      shippingActualMinor: parsed.shippingActual,
      otherCostsMinor: otherCosts,
      quantity: parsed.quantity,
      mode: form.mode,
      targetProfitMinor: form.mode === "fixed" ? parsed.targetProfit : undefined,
      targetMarginPercent: form.mode === "margin" ? parsed.targetMargin / 100 : undefined,
    });
    const warnings: string[] = [];
    if (!rates.hasVerifiedFees) {
      warnings.push(
        "Your bank-account country is not in our verified Etsy Payments dataset — the pricing estimate omits payment processing fees. Pick the closest verified country or add a margin buffer.",
      );
    }
    if (rates.processingFlatCurrency && rates.processingFlatCurrency !== form.currency) {
      warnings.push(
        `Etsy charges the flat processing fee for your country in ${rates.processingFlatCurrency}; the estimate uses your ${form.currency} equivalent.`,
      );
    }
    return { rates, result, warnings, labor };
  }, [form, parsed]);

  useEffect(() => {
    if (!completedRef.current && computed.result.recommendedPriceMinor !== null) {
      completedRef.current = true;
      trackEvent("calculator_completed", { calculator: "pricing" });
    }
  }, [computed.result]);

  const currency = form.currency;
  const { result, rates } = computed;

  function buildPayload(): ReportPayload {
    return {
      calculator: "pricing",
      calculatorName: "Etsy Pricing Calculator",
      currency,
      generatedAt: new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }),
      feeDataVersion: ETSY_FEES_VERSION,
      inputs: [
        { label: "Mode", value: form.mode === "fixed" ? "Fixed target profit" : "Target profit margin", section: "inputs" },
        {
          label: form.mode === "fixed" ? "Target profit (order)" : "Target margin",
          value: form.mode === "fixed" ? formatMoney(parsed.targetProfit, currency) : formatPercent(parsed.targetMargin / 100),
          section: "inputs",
        },
        { label: "Quantity", value: String(parsed.quantity), section: "inputs" },
        { label: "Product + materials (per item)", value: formatMoney(parsed.productCost + parsed.materials, currency), section: "inputs" },
        { label: "Packaging (per order)", value: formatMoney(parsed.packaging, currency), section: "inputs" },
        { label: "Shipping charged / actual", value: `${formatMoney(parsed.shippingCharged, currency)} / ${formatMoney(parsed.shippingActual, currency)}`, section: "inputs" },
        { label: "Labor", value: `${parsed.laborMinutes} min @ ${formatMoney(parsed.hourlyRate, currency)}/h`, section: "inputs" },
        { label: "Other costs", value: formatMoney(parsed.otherCosts, currency), section: "inputs" },
        { label: "Bank-account country", value: form.countryCode, section: "inputs" },
        { label: "Fee rates used", value: `${formatBp(rates.rateSumBp)} + ${formatMoney(rates.flatFeesMinor, currency)} flat`, section: "inputs" },
      ],
      results: result.recommendedPriceMinor
        ? [
            { label: "Recommended selling price", value: formatMoney(result.recommendedPriceMinor, currency), section: "results" },
            { label: "Order revenue at that price", value: formatMoney(result.revenueMinor, currency), section: "results" },
            { label: "Estimated Etsy fees", value: formatMoney(result.feesMinor, currency), section: "results" },
            { label: "Estimated profit", value: formatMoney(result.profitMinor, currency), section: "results" },
            { label: "Estimated margin", value: formatPercent(result.marginPercent), section: "results" },
          ]
        : [{ label: "Result", value: result.error ?? "No solution", section: "results" }],
      disclaimer: CALCULATOR_DISCLAIMER,
    };
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-8 xl:gap-10" id="pricing-calculator">
      <form
        className="no-print space-y-4 lg:col-span-7"
        onFocusCapture={handleFirstInteraction}
        onSubmit={(e) => e.preventDefault()}
        aria-label="Etsy pricing calculator inputs"
      >
        <ExampleBanner>
          Example: a handmade item with $7.00 of materials and packaging, 30 minutes of labor at $18.00/h and US
          shipping. The seller wants $5.00 profit per order.
        </ExampleBanner>

        <Card>
          <CardHeader>
            <CardTitle>Your goal</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <SegmentedField
              label="Pricing mode"
              value={form.mode}
              onChange={(v) => update("mode")(v)}
              options={[
                { value: "fixed", label: "Fixed profit" },
                { value: "margin", label: "Profit margin" },
              ]}
              className="col-span-2"
            />
            {form.mode === "fixed" ? (
              <MoneyField
                id="pricing-target"
                label="Desired profit"
                perUnit="per order"
                currency={currency}
                value={form.targetProfit}
                onChange={update("targetProfit")}
                error={parsed.errors.targetProfit}
                hint="How much you want to earn after every fee and cost."
              />
            ) : (
              <PercentField
                id="pricing-margin"
                label="Desired profit margin"
                value={form.targetMargin}
                onChange={update("targetMargin")}
                error={parsed.errors.targetMargin}
                hint="Profit as a share of revenue, e.g. 25 for a 25% margin."
              />
            )}
            <NumberField id="pricing-qty" label="Quantity" perUnit="items per order" value={form.quantity} onChange={update("quantity")} error={parsed.errors.quantity} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Your costs</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <MoneyField id="pricing-product" label="Product cost" perUnit="per item" currency={currency} value={form.productCost} onChange={update("productCost")} error={parsed.errors.productCost} hint="Resale cost — leave 0 for items you make yourself." />
            <MoneyField id="pricing-materials" label="Material cost" perUnit="per item" currency={currency} value={form.materials} onChange={update("materials")} error={parsed.errors.materials} />
            <MoneyField id="pricing-packaging" label="Packaging" perUnit="per order" currency={currency} value={form.packaging} onChange={update("packaging")} error={parsed.errors.packaging} />
            <MoneyField id="pricing-other" label="Other costs" perUnit="per order" currency={currency} value={form.otherCosts} onChange={update("otherCosts")} error={parsed.errors.otherCosts} />
            <MoneyField id="pricing-ship-charged" label="Shipping charged to buyer" perUnit="per order" currency={currency} value={form.shippingCharged} onChange={update("shippingCharged")} error={parsed.errors.shippingCharged} hint="Etsy's percentage fees apply to shipping too." />
            <MoneyField id="pricing-ship-actual" label="Actual shipping expense" perUnit="per order" currency={currency} value={form.shippingActual} onChange={update("shippingActual")} error={parsed.errors.shippingActual} />
            <NumberField id="pricing-labor-min" label="Labor time" perUnit="minutes per item" value={form.laborMinutes} onChange={update("laborMinutes")} error={parsed.errors.laborMinutes} />
            <MoneyField id="pricing-labor-rate" label="Hourly labor rate" currency={currency} value={form.hourlyRate} onChange={update("hourlyRate")} error={parsed.errors.hourlyRate} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Etsy fees</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <SelectField id="pricing-country" label="Bank-account country" value={form.countryCode} onChange={handleCountryChange} options={countryOptions} hint="Sets the transaction, processing and regulatory rates." className="col-span-2" />
            <MoneyField id="pricing-listing" label="Listing fee" perUnit="per order" currency={currency} value={form.listingFee} onChange={update("listingFee")} error={parsed.errors.listingFee} hint="US$0.20 equivalent per listing." />
            <div className="col-span-2 rounded-xl border border-line bg-background p-4">
              <Toggle id="pricing-offsite" label="Include Offsite Ads fee" checked={form.offsiteEnabled} onChange={update("offsiteEnabled")} hint="Adds 15% (or 12% above US$10k annual sales) to the fee rate — price accordingly if ads drive your sales." />
              {form.offsiteEnabled ? (
                <div className="mt-3">
                  <Toggle id="pricing-threshold" label="Reached US$10,000 in sales (past 365 days)" checked={form.offsiteThresholdReached} onChange={update("offsiteThresholdReached")} />
                </div>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </form>

      <div className="lg:col-span-5">
        <div className="space-y-4 lg:sticky lg:top-24" id="results">
          {!result.recommendedPriceMinor ? (
            <Card>
              <CardContent className="py-10 text-center">
                <p className="text-sm font-semibold text-ink">{result.error ?? "Enter your costs to get a recommended price."}</p>
                <p className="mt-2 text-xs text-ink-faint">
                  {result.error
                    ? "Adjust the inputs above and try again."
                    : "Results update instantly as you type."}
                </p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Recommended price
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
                  <p className="text-sm font-medium text-ink-soft">
                    {form.mode === "fixed" ? "Charge this much per item to earn" : "Charge this much per item for a"}{" "}
                    <span className="font-semibold text-ink">
                      {form.mode === "fixed"
                        ? formatMoney(parsed.targetProfit, currency)
                        : formatPercent(parsed.targetMargin / 100)}{" "}
                      {form.mode === "margin" ? "margin" : ""}
                    </span>
                  </p>
                  <p className="mt-1 text-4xl font-extrabold tabular-nums text-brand-strong">
                    {formatMoney(result.recommendedPriceMinor, currency)}
                  </p>
                </div>

                <ResultsGrid>
                  <StatCard label="Order revenue at this price" value={formatMoney(result.revenueMinor, currency)} />
                  <StatCard label="Estimated Etsy fees" value={formatMoney(result.feesMinor, currency)} hint={`${formatBp(rates.rateSumBp)} + flat fees`} />
                  <StatCard label="Estimated profit" value={formatMoney(result.profitMinor, currency)} tone={result.profitMinor > 0n ? "positive" : "negative"} />
                  <StatCard label="Estimated margin" value={formatPercent(result.marginPercent)} tone={result.marginPercent > 0 ? "positive" : "negative"} />
                  <StatCard label="Labor included in price" value={formatMoney(computed.labor, currency)} hint={`${parsed.laborMinutes} min @ ${formatMoney(parsed.hourlyRate, currency)}/h`} />
                  <StatCard label="Fee-free revenue you keep" value={formatMoney(sumMinor([result.revenueMinor - result.feesMinor]), currency)} hint="Revenue minus Etsy fees" />
                </ResultsGrid>

                {result.profitMinor > 0n ? (
                  <KeptPer100
                    sentence={formatMoney(
                      BigInt(Math.max(0, Math.round((Number(result.profitMinor) * 100) / Number(result.revenueMinor)))),
                      currency,
                    )}
                  />
                ) : null}

                <p className="flex gap-2 rounded-xl bg-background p-4 text-xs leading-relaxed text-ink-faint">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                  <span>
                    The price is rounded up so rounding can&apos;t eat your target. At this price the estimates above are
                    re-computed with the same fee engine as the other calculators.
                  </span>
                </p>

                <WarningsList warnings={computed.warnings} />

                <CalculatorActions calculator="pricing" payload={buildPayload} onReset={() => setForm(DEFAULTS)} />

                <Disclaimer text={CALCULATOR_DISCLAIMER} />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
