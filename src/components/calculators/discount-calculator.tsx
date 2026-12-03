"use client";

import { getCurrency, type CurrencyCode } from "@/config/currencies";
import { ETSY_FEES_VERSION, getCountryFees, listCountryOptions } from "@/config/etsy-fees";
import { CalculatorActions } from "@/components/calculator-results/calculator-actions";
import { Disclaimer, ExampleBanner, ResultsGrid, StatCard, WarningsList } from "@/components/calculator-results/results";
import { MoneyField, NumberField, PercentField, SelectField } from "@/components/calculators/fields";
import { Toggle } from "@/components/ui/toggle";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trackEvent } from "@/lib/analytics/gtag";
import { computeDiscount, countryRateSummary, parseLaborMinutes, parseMoneyField, parsePercentField, parseIntField } from "@/lib/calculators";
import { usePersistentState } from "@/lib/hooks/use-persistent-state";
import { formatMoney, formatPercent, mulDivRound } from "@/lib/money";
import { CALCULATOR_DISCLAIMER } from "@/lib/seo/schema";
import type { ReportPayload } from "@/types/calculator";
import { AlertTriangle } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";

const STORAGE_KEY = "etsycalc:discount-calculator:v1";

interface DiscountForm {
  basePrice: string;
  discountPercent: string;
  quantity: string;
  productCost: string;
  materials: string;
  packaging: string;
  laborMinutes: string;
  hourlyRate: string;
  otherCosts: string;
  shippingCharged: string;
  shippingActual: string;
  listingFee: string;
  countryCode: string;
  currency: CurrencyCode;
  offsiteEnabled: boolean;
  offsiteThresholdReached: boolean;
}

const DEFAULTS: DiscountForm = {
  basePrice: "25.00",
  discountPercent: "20",
  quantity: "1",
  productCost: "6.00",
  materials: "0.00",
  packaging: "1.00",
  laborMinutes: "30",
  hourlyRate: "18.00",
  otherCosts: "0",
  shippingCharged: "4.50",
  shippingActual: "4.20",
  listingFee: "0.20",
  countryCode: "US",
  currency: "USD",
  offsiteEnabled: false,
  offsiteThresholdReached: false,
};

const countryOptions = listCountryOptions().map((c) => ({ value: c.code, label: `${c.name} (${c.currency})` }));

export function DiscountCalculator() {
  const [form, setForm] = usePersistentState<DiscountForm>(STORAGE_KEY, DEFAULTS);
  const startedRef = useRef(false);
  const completedRef = useRef(false);

  function handleFirstInteraction() {
    if (startedRef.current) return;
    startedRef.current = true;
    trackEvent("calculator_started", { calculator: "discount" });
    trackEvent("calculator_used", { calculator: "discount" });
  }

  function update<K extends keyof DiscountForm>(key: K) {
    return (value: DiscountForm[K]) => {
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
    const basePrice = put("basePrice", parseMoneyField(form.basePrice, cur, { label: "Original price" }));
    const discountPercent = put("discountPercent", parsePercentField(form.discountPercent, { label: "Discount", max: 100 }));
    const quantity = put("quantity", parseIntField(form.quantity, { label: "Quantity", min: 1, max: 1000, defaultValue: 1 }));
    const productCost = put("productCost", parseMoneyField(form.productCost, cur, { label: "Product cost" }));
    const materials = put("materials", parseMoneyField(form.materials, cur, { label: "Material cost" }));
    const packaging = put("packaging", parseMoneyField(form.packaging, cur, { label: "Packaging" }));
    const laborMinutes = put("laborMinutes", parseLaborMinutes(form.laborMinutes, "Labor time"));
    const hourlyRate = put("hourlyRate", parseMoneyField(form.hourlyRate, cur, { label: "Hourly rate" }));
    const otherCosts = put("otherCosts", parseMoneyField(form.otherCosts, cur, { label: "Other costs" }));
    const shippingCharged = put("shippingCharged", parseMoneyField(form.shippingCharged, cur, { label: "Shipping charged" }));
    const shippingActual = put("shippingActual", parseMoneyField(form.shippingActual, cur, { label: "Actual shipping" }));
    const listingFee = put("listingFee", parseMoneyField(form.listingFee, cur, { label: "Listing fee" }));
    return { errors, cur, basePrice, discountPercent, quantity, productCost, materials, packaging, laborMinutes, hourlyRate, otherCosts, shippingCharged, shippingActual, listingFee };
  }, [form]);

  const computed = useMemo(() => {
    const rates = countryRateSummary({
      countryCode: form.countryCode,
      orderCurrency: form.currency,
      offsiteAdsEnabled: form.offsiteEnabled,
      offsiteThresholdReached: form.offsiteThresholdReached,
      listingFeesPerOrderMinor: parsed.listingFee,
    });
    if (parsed.basePrice <= 0n) return null;
    const labor = mulDivRound(parsed.hourlyRate, BigInt(parsed.laborMinutes), 60n);
    const costsMinor = (parsed.productCost + parsed.materials) * BigInt(parsed.quantity) + parsed.packaging + labor + parsed.otherCosts;
    const result = computeDiscount({
      basePriceMinor: parsed.basePrice,
      discountPercent: parsed.discountPercent / 100,
      quantity: parsed.quantity,
      shippingChargedMinor: parsed.shippingCharged,
      shippingActualMinor: parsed.shippingActual,
      costsMinor,
      rateSumBp: rates.rateSumBp,
      flatFeesMinor: rates.flatFeesMinor,
    });
    const warnings: string[] = [];
    if (!rates.hasVerifiedFees) warnings.push("Fees for your country aren't verified in our dataset — the estimate omits processing fees.");
    if (!result.stillProfitable) warnings.push("At this discount the order loses money after fees and costs.");
    return { rates, result, warnings, labor };
  }, [form, parsed]);

  useEffect(() => {
    if (!completedRef.current && computed) {
      completedRef.current = true;
      trackEvent("calculator_completed", { calculator: "discount" });
    }
  }, [computed]);

  const currency = form.currency;

  function buildPayload(): ReportPayload {
    const costsMinor =
      (parsed.productCost + parsed.materials) * BigInt(parsed.quantity) +
      parsed.packaging +
      (computed?.labor ?? 0n) +
      parsed.otherCosts;
    return {
      calculator: "discount",
      calculatorName: "Etsy Discount Calculator",
      currency,
      generatedAt: new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }),
      feeDataVersion: ETSY_FEES_VERSION,
      inputs: [
        { label: "Original price", value: formatMoney(parsed.basePrice, currency), section: "inputs" },
        { label: "Discount", value: `${parsed.discountPercent / 100}%`, section: "inputs" },
        { label: "Quantity", value: String(parsed.quantity), section: "inputs" },
        { label: "Costs (items, packaging, labor, other)", value: formatMoney(costsMinor, currency), section: "inputs" },
        { label: "Shipping charged / actual", value: `${formatMoney(parsed.shippingCharged, currency)} / ${formatMoney(parsed.shippingActual, currency)}`, section: "inputs" },
        { label: "Bank-account country", value: form.countryCode, section: "inputs" },
      ],
      results: computed
        ? [
            { label: "Discounted price", value: formatMoney(computed.result.discountedPriceMinor, currency), section: "results" },
            { label: "Fees at full price", value: formatMoney(computed.result.originalFeesMinor, currency), section: "results" },
            { label: "Fees at sale price", value: formatMoney(computed.result.discountedFeesMinor, currency), section: "results" },
            { label: "Profit at full price", value: formatMoney(computed.result.originalProfitMinor, currency), section: "results" },
            { label: "Profit at sale price", value: formatMoney(computed.result.discountedProfitMinor, currency), section: "results" },
            { label: "Profit lost to the discount", value: formatMoney(computed.result.profitDifferenceMinor, currency), section: "results" },
            { label: "Margin at full / sale price", value: `${formatPercent(computed.result.originalMarginPercent)} / ${formatPercent(computed.result.discountedMarginPercent)}`, section: "results" },
          ]
        : [],
      disclaimer: CALCULATOR_DISCLAIMER,
    };
  }

  const result = computed?.result;

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-8 xl:gap-10" id="discount-calculator">
      <form
        className="no-print space-y-4 lg:col-span-7"
        onFocusCapture={handleFirstInteraction}
        onSubmit={(e) => e.preventDefault()}
        aria-label="Etsy discount calculator inputs"
      >
        <ExampleBanner>
          Example: a $25.00 handmade item at 20% off, US fees, $16.00 of product, packaging and labor costs, $4.50
          shipping charged and $4.20 paid. See how close the sale comes to wiping out the profit.
        </ExampleBanner>

        <Card>
          <CardHeader>
            <CardTitle>Price &amp; discount</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <MoneyField id="disc-price" label="Original price" perUnit="per item" currency={currency} value={form.basePrice} onChange={update("basePrice")} error={parsed.errors.basePrice} />
            <PercentField id="disc-percent" label="Discount" value={form.discountPercent} onChange={update("discountPercent")} error={parsed.errors.discountPercent} hint="e.g. 20 for 20% off." />
            <NumberField id="disc-qty" label="Quantity" perUnit="items" value={form.quantity} onChange={update("quantity")} error={parsed.errors.quantity} className="col-span-2 sm:col-span-1" />
            <SelectField id="disc-country" label="Bank-account country" value={form.countryCode} onChange={handleCountryChange} options={countryOptions} hint="Fees are recomputed on the discounted order total." className="col-span-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Your costs</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <MoneyField id="disc-product" label="Product cost" perUnit="per item" currency={currency} value={form.productCost} onChange={update("productCost")} error={parsed.errors.productCost} />
            <MoneyField id="disc-materials" label="Material cost" perUnit="per item" currency={currency} value={form.materials} onChange={update("materials")} error={parsed.errors.materials} />
            <MoneyField id="disc-packaging" label="Packaging" perUnit="per order" currency={currency} value={form.packaging} onChange={update("packaging")} error={parsed.errors.packaging} />
            <MoneyField id="disc-other" label="Other costs" perUnit="per order" currency={currency} value={form.otherCosts} onChange={update("otherCosts")} error={parsed.errors.otherCosts} />
            <NumberField id="disc-labor-min" label="Labor time" perUnit="minutes per item" value={form.laborMinutes} onChange={update("laborMinutes")} error={parsed.errors.laborMinutes} />
            <MoneyField id="disc-labor-rate" label="Hourly labor rate" currency={currency} value={form.hourlyRate} onChange={update("hourlyRate")} error={parsed.errors.hourlyRate} />
            <MoneyField id="disc-ship-charged" label="Shipping charged" perUnit="per order" currency={currency} value={form.shippingCharged} onChange={update("shippingCharged")} error={parsed.errors.shippingCharged} />
            <MoneyField id="disc-ship-actual" label="Actual shipping" perUnit="per order" currency={currency} value={form.shippingActual} onChange={update("shippingActual")} error={parsed.errors.shippingActual} />
            <MoneyField id="disc-listing" label="Listing fee" perUnit="per order" currency={currency} value={form.listingFee} onChange={update("listingFee")} error={parsed.errors.listingFee} />
            <div className="col-span-2 rounded-xl border border-line bg-background p-4">
              <Toggle id="disc-offsite" label="Include Offsite Ads fee" checked={form.offsiteEnabled} onChange={update("offsiteEnabled")} hint="For orders that arrive through Etsy's Offsite Ads." />
              {form.offsiteEnabled ? (
                <div className="mt-3">
                  <Toggle id="disc-threshold" label="Reached US$10,000 in sales (past 365 days)" checked={form.offsiteThresholdReached} onChange={update("offsiteThresholdReached")} />
                </div>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </form>

      <div className="lg:col-span-5">
        <div className="space-y-4 lg:sticky lg:top-24" id="results">
          {!computed || !result ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-sm font-semibold text-ink">Enter a price and discount to compare profits.</p>
                <p className="mt-2 text-xs text-ink-faint">Results update instantly as you type.</p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Full price vs sale price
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

                <ResultsGrid>
                  <StatCard label="Discounted price" value={formatMoney(result.discountedPriceMinor, currency)} emphasis hint={`${parsed.discountPercent / 100}% off ${formatMoney(parsed.basePrice, currency)}`} />
                  <StatCard label="Profit difference" value={formatMoney(result.profitDifferenceMinor, currency)} emphasis tone="negative" hint="What the discount costs you per order" />
                  <StatCard label="Profit at full price" value={formatMoney(result.originalProfitMinor, currency)} tone={result.originalProfitMinor > 0n ? "positive" : "negative"} hint={`Margin ${formatPercent(result.originalMarginPercent)}`} />
                  <StatCard label="Profit at sale price" value={formatMoney(result.discountedProfitMinor, currency)} tone={result.discountedProfitMinor > 0n ? "positive" : "negative"} hint={`Margin ${formatPercent(result.discountedMarginPercent)}`} />
                  <StatCard label="Fees at full price" value={formatMoney(result.originalFeesMinor, currency)} />
                  <StatCard label="Fees at sale price" value={formatMoney(result.discountedFeesMinor, currency)} hint="Recomputed on the discounted order total" />
                </ResultsGrid>

                <div className="overflow-x-auto rounded-xl border border-line">
                  <table className="w-full min-w-[420px] text-sm">
                    <thead>
                      <tr className="border-b border-line bg-brand-soft/60">
                        <th scope="col" className="px-4 py-2 text-left font-semibold text-ink">Per order</th>
                        <th scope="col" className="px-4 py-2 text-right font-semibold text-ink">Full price</th>
                        <th scope="col" className="px-4 py-2 text-right font-semibold text-ink">Sale price</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {[
                        { label: "Revenue", a: result.originalRevenueMinor, b: result.discountedRevenueMinor },
                        { label: "Etsy fees", a: result.originalFeesMinor, b: result.discountedFeesMinor },
                        { label: "Profit", a: result.originalProfitMinor, b: result.discountedProfitMinor },
                      ].map((row) => (
                        <tr key={row.label}>
                          <td className="px-4 py-2 font-medium text-ink">{row.label}</td>
                          <td className="px-4 py-2 text-right tabular-nums text-ink-soft">{formatMoney(row.a, currency)}</td>
                          <td className="px-4 py-2 text-right tabular-nums text-ink-soft">{formatMoney(row.b, currency)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <WarningsList warnings={computed.warnings} />

                <CalculatorActions calculator="discount" payload={buildPayload} onReset={() => setForm(DEFAULTS)} />
                <Disclaimer text={CALCULATOR_DISCLAIMER} />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
