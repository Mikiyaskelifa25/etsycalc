"use client";

import { getCurrency, type CurrencyCode } from "@/config/currencies";
import { ETSY_FEES_VERSION, getCountryFees, listCountryOptions } from "@/config/etsy-fees";
import { CalculatorActions } from "@/components/calculator-results/calculator-actions";
import {
  Disclaimer,
  ExampleBanner,
  ResultsGrid,
  StatCard,
  WarningsList,
} from "@/components/calculator-results/results";
import { MoneyField, NumberField, PercentField, SelectField } from "@/components/calculators/fields";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trackEvent } from "@/lib/analytics/gtag";
import { countryRateSummary, parseMoneyField, parsePercentField, parseIntField } from "@/lib/calculators";
import { usePersistentState } from "@/lib/hooks/use-persistent-state";
import { formatBp, formatMoney, formatPercent, mulBasisPoints } from "@/lib/money";
import { CALCULATOR_DISCLAIMER } from "@/lib/seo/schema";
import type { ReportPayload } from "@/types/calculator";
import { AlertTriangle, PackageOpen } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";

const STORAGE_KEY = "etsycalc:digital-calculator:v1";

interface DigitalForm {
  price: string;
  discountPercent: string;
  monthlySales: string;
  designCost: string;
  monthlyAds: string;
  listingFee: string;
  countryCode: string;
  currency: CurrencyCode;
}

const DEFAULTS: DigitalForm = {
  price: "6.00",
  discountPercent: "0",
  monthlySales: "40",
  designCost: "120.00",
  monthlyAds: "0",
  listingFee: "0.20",
  countryCode: "US",
  currency: "USD",
};

const countryOptions = listCountryOptions().map((c) => ({ value: c.code, label: `${c.name} (${c.currency})` }));

export function DigitalProductCalculator() {
  const [form, setForm] = usePersistentState<DigitalForm>(STORAGE_KEY, DEFAULTS);
  const startedRef = useRef(false);
  const completedRef = useRef(false);

  function handleFirstInteraction() {
    if (startedRef.current) return;
    startedRef.current = true;
    trackEvent("calculator_started", { calculator: "digital" });
    trackEvent("calculator_used", { calculator: "digital" });
  }

  function update<K extends keyof DigitalForm>(key: K) {
    return (value: DigitalForm[K]) => {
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
    const price = put("price", parseMoneyField(form.price, cur, { label: "Product price" }));
    const discountPercent = put("discountPercent", parsePercentField(form.discountPercent, { label: "Discount", max: 100 }));
    const monthlySales = put("monthlySales", parseIntField(form.monthlySales, { label: "Monthly sales", min: 0, max: 100000, defaultValue: 0 }));
    const designCost = put("designCost", parseMoneyField(form.designCost, cur, { label: "Design cost" }));
    const monthlyAds = put("monthlyAds", parseMoneyField(form.monthlyAds, cur, { label: "Monthly advertising" }));
    const listingFee = put("listingFee", parseMoneyField(form.listingFee, cur, { label: "Listing fee per sale" }));
    return { errors, cur, price, discountPercent, monthlySales, designCost, monthlyAds, listingFee };
  }, [form]);

  const computed = useMemo(() => {
    const rates = countryRateSummary({
      countryCode: form.countryCode,
      orderCurrency: form.currency,
      listingFeesPerOrderMinor: parsed.listingFee,
    });
    if (parsed.price <= 0n) return null;
    const discountBp = Math.max(0, Math.min(10_000, parsed.discountPercent));
    const salePrice = mulBasisPoints(parsed.price, 10_000 - discountBp);
    const feesPerSale = mulBasisPoints(salePrice, rates.rateSumBp) + rates.flatFeesMinor;
    const perSaleProfit = salePrice - feesPerSale;
    const marginPercent = salePrice > 0n ? (Number(perSaleProfit) * 100) / Number(salePrice) : 0;
    const monthlySalesProfit = perSaleProfit * BigInt(parsed.monthlySales);
    const monthlyProfit = monthlySalesProfit - parsed.monthlyAds;
    const breakevenUnits =
      perSaleProfit > 0n ? Number((parsed.designCost + perSaleProfit - 1n) / perSaleProfit) : null;
    const warnings: string[] = [];
    if (!rates.hasVerifiedFees) {
      warnings.push("Fees for your country aren't verified in our dataset — the estimate omits processing fees.");
    }
    if (perSaleProfit <= 0n) {
      warnings.push("Each download loses money after fees at this price and discount — raise the price or cut the discount.");
    }
    return {
      rates,
      salePrice,
      feesPerSale,
      perSaleProfit,
      marginPercent,
      monthlySalesProfit,
      monthlyProfit,
      yearlyProfit: monthlyProfit * 12n,
      breakevenUnits,
      warnings,
    };
  }, [form, parsed]);

  useEffect(() => {
    if (!completedRef.current && computed) {
      completedRef.current = true;
      trackEvent("calculator_completed", { calculator: "digital" });
    }
  }, [computed]);

  const currency = form.currency;

  function buildPayload(): ReportPayload {
    return {
      calculator: "digital",
      calculatorName: "Digital Product Profit Calculator",
      currency,
      generatedAt: new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }),
      feeDataVersion: ETSY_FEES_VERSION,
      inputs: [
        { label: "List price", value: formatMoney(parsed.price, currency), section: "inputs" },
        { label: "Discount", value: `${parsed.discountPercent / 100}%`, section: "inputs" },
        { label: "Sales price after discount", value: computed ? formatMoney(computed.salePrice, currency) : "—", section: "inputs" },
        { label: "Monthly sales", value: String(parsed.monthlySales), section: "inputs" },
        { label: "Design cost (one-time)", value: formatMoney(parsed.designCost, currency), section: "inputs" },
        { label: "Monthly advertising", value: formatMoney(parsed.monthlyAds, currency), section: "inputs" },
        { label: "Listing fee per sale", value: formatMoney(parsed.listingFee, currency), section: "inputs" },
        { label: "Bank-account country", value: form.countryCode, section: "inputs" },
      ],
      results: computed
        ? [
            { label: "Fees per sale", value: formatMoney(computed.feesPerSale, currency), section: "results" },
            { label: "Profit per download", value: formatMoney(computed.perSaleProfit, currency), section: "results" },
            { label: "Profit margin", value: formatPercent(computed.marginPercent), section: "results" },
            { label: "Monthly profit", value: formatMoney(computed.monthlyProfit, currency), section: "results" },
            { label: "Yearly profit", value: formatMoney(computed.yearlyProfit, currency), section: "results" },
            { label: "Sales to recover design cost", value: computed.breakevenUnits !== null ? String(computed.breakevenUnits) : "—", section: "results" },
          ]
        : [],
      disclaimer: CALCULATOR_DISCLAIMER,
    };
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-8 xl:gap-10" id="digital-calculator">
      <form
        className="no-print space-y-4 lg:col-span-7"
        onFocusCapture={handleFirstInteraction}
        onSubmit={(e) => e.preventDefault()}
        aria-label="Digital product profit calculator inputs"
      >
        <ExampleBanner>
          Example: a $6.00 printable planner that sells 40 times a month, built for $120 of design work. Digital
          products have no shipping cost — the fees are the same as physical ones.
        </ExampleBanner>

        <Card>
          <CardHeader>
            <CardTitle>Product &amp; sales</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <MoneyField id="digital-price" label="Product price" currency={currency} value={form.price} onChange={update("price")} error={parsed.errors.price} hint="Your list price before any discount." />
            <PercentField id="digital-discount" label="Running discount" value={form.discountPercent} onChange={update("discountPercent")} error={parsed.errors.discountPercent} hint="e.g. 30 for a 30%-off sale. Fees are charged on the discounted price." />
            <NumberField id="digital-sales" label="Monthly sales" perUnit="downloads per month" value={form.monthlySales} onChange={update("monthlySales")} error={parsed.errors.monthlySales} />
            <MoneyField id="digital-design" label="Design & production cost" perUnit="one-time" currency={currency} value={form.designCost} onChange={update("designCost")} error={parsed.errors.designCost} hint="Software, fonts, photography, your design hours — what it cost to build once." />
            <MoneyField id="digital-ads" label="Monthly advertising" currency={currency} value={form.monthlyAds} onChange={update("monthlyAds")} error={parsed.errors.monthlyAds} hint="Etsy Ads or other promotion spent per month." />
            <MoneyField id="digital-listing" label="Listing fee per sale" currency={currency} value={form.listingFee} onChange={update("listingFee")} error={parsed.errors.listingFee} hint="Sold digital listings auto-renew: each sale costs another US$0.20-equivalent listing fee." />
            <SelectField id="digital-country" label="Bank-account country" value={form.countryCode} onChange={handleCountryChange} options={countryOptions} hint="Processing rates follow your bank account." className="col-span-2" />
          </CardContent>
        </Card>
      </form>

      <div className="lg:col-span-5">
        <div className="space-y-4 lg:sticky lg:top-24" id="results">
          {!computed ? (
            <Card>
              <CardContent className="py-12 text-center">
                <PackageOpen className="mx-auto h-8 w-8 text-ink-faint" aria-hidden />
                <p className="mt-3 text-sm font-semibold text-ink">Enter a product price to see your per-download profit.</p>
                <p className="mt-2 text-xs text-ink-faint">Results update instantly as you type.</p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Digital profit results
                  <span className="inline-flex items-center rounded-md bg-background px-2 py-0.5 text-xs font-semibold text-ink-soft">
                    {getCurrency(currency).symbol} {currency}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {parsed.errors.price ? (
                  <p role="status" className="flex items-center gap-2 rounded-lg bg-danger-soft px-3 py-2 text-xs font-medium text-danger">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden />
                    {parsed.errors.price}
                  </p>
                ) : null}

                <ResultsGrid>
                  <StatCard label="Sales price after discount" value={formatMoney(computed.salePrice, currency)} hint={parsed.discountPercent > 0 ? `${parsed.discountPercent / 100}% off ${formatMoney(parsed.price, currency)}` : "No discount"} />
                  <StatCard label="Etsy fees per sale" value={formatMoney(computed.feesPerSale, currency)} hint={`${formatBp(computed.rates.rateSumBp)} + flat fees`} />
                  <StatCard label="Profit per download" value={formatMoney(computed.perSaleProfit, currency)} emphasis tone={computed.perSaleProfit > 0n ? "positive" : "negative"} />
                  <StatCard label="Profit margin" value={formatPercent(computed.marginPercent)} tone={computed.marginPercent > 0 ? "positive" : "negative"} />
                  <StatCard label="Estimated monthly profit" value={formatMoney(computed.monthlyProfit, currency)} emphasis tone={computed.monthlyProfit > 0n ? "positive" : "negative"} hint={`${parsed.monthlySales} sales × profit − ads`} />
                  <StatCard label="Estimated yearly profit" value={formatMoney(computed.yearlyProfit, currency)} tone={computed.yearlyProfit > 0n ? "positive" : "negative"} />
                  <StatCard
                    label="Sales to recover design cost"
                    value={computed.breakevenUnits !== null ? `${computed.breakevenUnits} sales` : "—"}
                    hint={
                      computed.breakevenUnits !== null
                        ? `${formatMoney(parsed.designCost, currency)} ÷ profit per download`
                        : "Per-download profit must be positive first"
                    }
                    wide
                  />
                </ResultsGrid>

                <WarningsList warnings={computed.warnings} />

                <CalculatorActions calculator="digital" payload={buildPayload} onReset={() => setForm(DEFAULTS)} />
                <Disclaimer text={CALCULATOR_DISCLAIMER} />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
