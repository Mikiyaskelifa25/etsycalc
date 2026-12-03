"use client";

import { getCurrency, type CurrencyCode } from "@/config/currencies";
import { ETSY_FEES_VERSION, getCountryFees, listCountryOptions } from "@/config/etsy-fees";
import { CalculatorActions } from "@/components/calculator-results/calculator-actions";
import { Disclaimer, ExampleBanner, ResultsGrid, StatCard, WarningsList } from "@/components/calculator-results/results";
import { BreakdownDonut, type DonutSlice } from "@/components/charts/breakdown-donut";
import { MoneyField, NumberField, SelectField } from "@/components/calculators/fields";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trackEvent } from "@/lib/analytics/gtag";
import { computeMonthlyProfit, countryRateSummary, parseIntField, parseMoneyField } from "@/lib/calculators";
import { usePersistentState } from "@/lib/hooks/use-persistent-state";
import { formatMoney, formatPercent } from "@/lib/money";
import { CALCULATOR_DISCLAIMER } from "@/lib/seo/schema";
import type { ReportPayload } from "@/types/calculator";
import { AlertTriangle } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";

const STORAGE_KEY = "etsycalc:monthly-calculator:v1";

interface MonthlyForm {
  ordersPerMonth: string;
  averageOrderRevenue: string;
  averageProductCost: string;
  adsSpend: string;
  fixedMonthlyCost: string;
  otherMonthly: string;
  countryCode: string;
  currency: CurrencyCode;
}

const DEFAULTS: MonthlyForm = {
  ordersPerMonth: "100",
  averageOrderRevenue: "29.50",
  averageProductCost: "11.20",
  adsSpend: "50.00",
  fixedMonthlyCost: "100.00",
  otherMonthly: "0",
  countryCode: "US",
  currency: "USD",
};

const countryOptions = listCountryOptions().map((c) => ({ value: c.code, label: `${c.name} (${c.currency})` }));

export function MonthlyProfitCalculator() {
  const [form, setForm] = usePersistentState<MonthlyForm>(STORAGE_KEY, DEFAULTS);
  const startedRef = useRef(false);
  const completedRef = useRef(false);

  function handleFirstInteraction() {
    if (startedRef.current) return;
    startedRef.current = true;
    trackEvent("calculator_started", { calculator: "monthly" });
    trackEvent("calculator_used", { calculator: "monthly" });
  }

  function update<K extends keyof MonthlyForm>(key: K) {
    return (value: MonthlyForm[K]) => {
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
    const ordersPerMonth = put("ordersPerMonth", parseIntField(form.ordersPerMonth, { label: "Orders per month", min: 0, max: 1000000, defaultValue: 0 }));
    const averageOrderRevenue = put("averageOrderRevenue", parseMoneyField(form.averageOrderRevenue, cur, { label: "Average order revenue" }));
    const averageProductCost = put("averageProductCost", parseMoneyField(form.averageProductCost, cur, { label: "Average product cost" }));
    const adsSpend = put("adsSpend", parseMoneyField(form.adsSpend, cur, { label: "Monthly advertising" }));
    const fixedMonthlyCost = put("fixedMonthlyCost", parseMoneyField(form.fixedMonthlyCost, cur, { label: "Fixed monthly costs" }));
    const otherMonthly = put("otherMonthly", parseMoneyField(form.otherMonthly, cur, { label: "Other monthly expenses" }));
    return { errors, cur, ordersPerMonth, averageOrderRevenue, averageProductCost, adsSpend, fixedMonthlyCost, otherMonthly };
  }, [form]);

  const computed = useMemo(() => {
    const rates = countryRateSummary({
      countryCode: form.countryCode,
      orderCurrency: form.currency,
      listingFeesPerOrderMinor: 20n,
    });
    const result = computeMonthlyProfit({
      ordersPerMonth: parsed.ordersPerMonth,
      averageOrderRevenueMinor: parsed.averageOrderRevenue,
      averageProductCostMinor: parsed.averageProductCost,
      feeRateBp: rates.rateSumBp,
      flatFeePerOrderMinor: rates.flatFeesMinor,
      adsSpendMinor: parsed.adsSpend,
      fixedMonthlyCostMinor: parsed.fixedMonthlyCost,
      otherMonthlyMinor: parsed.otherMonthly,
    });
    const warnings: string[] = [];
    if (!rates.hasVerifiedFees) warnings.push("Fees for your country aren't verified in our dataset — the estimate omits processing fees.");
    return { rates, result, warnings };
  }, [form, parsed]);

  useEffect(() => {
    if (!completedRef.current) {
      completedRef.current = true;
      trackEvent("calculator_completed", { calculator: "monthly" });
    }
  }, []);

  const currency = form.currency;
  const { result } = computed;

  const donutSlices: DonutSlice[] = [
    { name: "Etsy fees", amountMinor: result.feesMinor, color: "var(--chart-1)" },
    { name: "Product costs", amountMinor: result.productCostsMinor, color: "var(--chart-2)" },
    { name: "Advertising", amountMinor: result.adsMinor, color: "var(--chart-5)" },
    { name: "Fixed costs", amountMinor: result.fixedMinor, color: "var(--chart-6)" },
    { name: "Other", amountMinor: result.otherMinor, color: "var(--chart-7)" },
    ...(result.netProfitMinor > 0n ? [{ name: "Monthly profit", amountMinor: result.netProfitMinor, color: "var(--chart-8)" }] : []),
  ];

  function buildPayload(): ReportPayload {
    return {
      calculator: "monthly",
      calculatorName: "Etsy Monthly Profit Calculator",
      currency,
      generatedAt: new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }),
      feeDataVersion: ETSY_FEES_VERSION,
      inputs: [
        { label: "Orders per month", value: String(parsed.ordersPerMonth), section: "inputs" },
        { label: "Average order revenue", value: formatMoney(parsed.averageOrderRevenue, currency), section: "inputs" },
        { label: "Average product cost per order", value: formatMoney(parsed.averageProductCost, currency), section: "inputs" },
        { label: "Fee rates used", value: `${(computed.rates.rateSumBp / 100).toFixed(2)}% + ${formatMoney(computed.rates.flatFeesMinor, currency)} per order`, section: "inputs" },
        { label: "Monthly advertising", value: formatMoney(parsed.adsSpend, currency), section: "inputs" },
        { label: "Fixed monthly costs", value: formatMoney(parsed.fixedMonthlyCost, currency), section: "inputs" },
        { label: "Other monthly expenses", value: formatMoney(parsed.otherMonthly, currency), section: "inputs" },
      ],
      results: [
        { label: "Monthly revenue", value: formatMoney(result.revenueMinor, currency), section: "results" },
        { label: "Estimated monthly expenses", value: formatMoney(result.totalExpensesMinor, currency), section: "results" },
        { label: "Estimated monthly profit", value: formatMoney(result.netProfitMinor, currency), section: "results" },
        { label: "Monthly profit margin", value: formatPercent(result.marginPercent), section: "results" },
        { label: "Profit per order", value: formatMoney(result.profitPerOrderMinor, currency), section: "results" },
        { label: "Yearly estimated profit", value: formatMoney(result.yearlyProfitMinor, currency), section: "results" },
      ],
      disclaimer: CALCULATOR_DISCLAIMER,
    };
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-8 xl:gap-10" id="monthly-calculator">
      <form
        className="no-print space-y-4 lg:col-span-7"
        onFocusCapture={handleFirstInteraction}
        onSubmit={(e) => e.preventDefault()}
        aria-label="Etsy monthly profit calculator inputs"
      >
        <ExampleBanner>
          Example: 100 orders a month at an average of $29.50 revenue each, $11.20 of product and shipping cost per
          order, $50 of ads and $100 of fixed costs. Use your Etsy stats for the averages.
        </ExampleBanner>

        <Card>
          <CardHeader>
            <CardTitle>Your typical month</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <NumberField id="monthly-orders" label="Orders per month" value={form.ordersPerMonth} onChange={update("ordersPerMonth")} error={parsed.errors.ordersPerMonth} hint="Total orders — multi-item orders count once." />
            <MoneyField id="monthly-asp" label="Average order revenue" perUnit="incl. shipping" currency={currency} value={form.averageOrderRevenue} onChange={update("averageOrderRevenue")} error={parsed.errors.averageOrderRevenue} hint="Total order value averaged across the month — Etsy shows this as Average Order Amount." />
            <MoneyField id="monthly-cost" label="Average product cost" perUnit="per order" currency={currency} value={form.averageProductCost} onChange={update("averageProductCost")} error={parsed.errors.averageProductCost} hint="Materials + packaging + postage you pay, averaged." />
            <SelectField id="monthly-country" label="Bank-account country" value={form.countryCode} onChange={handleCountryChange} options={countryOptions} hint="Sets the transaction, processing, regulatory and listing fees per order." className="col-span-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Monthly costs</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <MoneyField id="monthly-ads" label="Monthly advertising" currency={currency} value={form.adsSpend} onChange={update("adsSpend")} error={parsed.errors.adsSpend} hint="Etsy Ads budget + other promotion. Leave 0 for none." />
            <MoneyField id="monthly-fixed" label="Fixed monthly costs" currency={currency} value={form.fixedMonthlyCost} onChange={update("fixedMonthlyCost")} error={parsed.errors.fixedMonthlyCost} hint="Etsy Plus, tools, studio rent, software." />
            <MoneyField id="monthly-other" label="Other monthly expenses" currency={currency} value={form.otherMonthly} onChange={update("otherMonthly")} error={parsed.errors.otherMonthly} className="col-span-2 sm:col-span-1" />
          </CardContent>
        </Card>
      </form>

      <div className="lg:col-span-5">
        <div className="space-y-4 lg:sticky lg:top-24" id="results">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Monthly results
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
                <StatCard label="Monthly revenue" value={formatMoney(result.revenueMinor, currency)} emphasis />
                <StatCard label="Estimated monthly expenses" value={formatMoney(result.totalExpensesMinor, currency)} hint="Fees, product costs, ads, fixed costs" />
                <StatCard label="Estimated monthly profit" value={formatMoney(result.netProfitMinor, currency)} emphasis tone={result.netProfitMinor > 0n ? "positive" : "negative"} />
                <StatCard label="Monthly profit margin" value={formatPercent(result.marginPercent)} tone={result.marginPercent > 0 ? "positive" : "negative"} />
                <StatCard label="Profit per order" value={formatMoney(result.profitPerOrderMinor, currency)} />
                <StatCard label="Yearly estimated profit" value={formatMoney(result.yearlyProfitMinor, currency)} emphasis tone={result.yearlyProfitMinor > 0n ? "positive" : "negative"} hint="Monthly profit × 12" />
              </ResultsGrid>

              <BreakdownDonut slices={donutSlices} currency={currency} ariaLabel="Composition of monthly revenue: fees, costs and profit" />

              <WarningsList warnings={computed.warnings} />

              <CalculatorActions calculator="monthly" payload={buildPayload} onReset={() => setForm(DEFAULTS)} />
              <Disclaimer text={CALCULATOR_DISCLAIMER} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
