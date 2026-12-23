"use client";

import {
  MARKETPLACE_DEFAULTS_NOTICE,
  MARKETPLACE_DEFAULTS_PREPARED,
  MARKETPLACE_DEFAULTS_VERSION,
  MARKETPLACE_FEE_SOURCES,
  MARKETPLACE_REGION_LIST,
  getMarketplaceRegion,
  type MarketplaceRegion,
  type ShopifyPaymentProvider,
  type ShopifyPlanId,
} from "@/config/marketplace-fees";
import { CalculatorActions } from "@/components/calculator-results/calculator-actions";
import {
  Disclaimer,
  ExampleBanner,
  ResultsGrid,
  StatCard,
} from "@/components/calculator-results/results";
import { MoneyField, NumberField, PercentField, SelectField } from "@/components/calculators/fields";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  computeShopifyMonthlyCost,
  parseMoneyField,
  parsePercentField,
  parseQuantity,
} from "@/lib/calculators";
import { usePersistentState } from "@/lib/hooks/use-persistent-state";
import { formatMoney, formatPercent } from "@/lib/money";
import { CALCULATOR_DISCLAIMER } from "@/lib/seo/schema";
import type { ReportPayload, ReportRow } from "@/types/calculator";

interface MonthlyForm {
  region: MarketplaceRegion;
  plan: ShopifyPlanId;
  paymentProvider: ShopifyPaymentProvider;
  subscription: string;
  otherFixed: string;
  orders: string;
  averageOrder: string;
  paymentRate: string;
  paymentFlat: string;
  thirdPartyRate: string;
}

const DEFAULTS: MonthlyForm = {
  region: "US",
  plan: "basic",
  paymentProvider: "shopify-payments",
  subscription: "39.00",
  otherFixed: "10.00",
  orders: "50",
  averageOrder: "40.00",
  paymentRate: "2.9",
  paymentFlat: "0.30",
  thirdPartyRate: "2",
};

export function ShopifyMonthlyCalculator() {
  const [form, setForm] = usePersistentState<MonthlyForm>("etsycalc:shopify-monthly:v1", DEFAULTS);
  const currency = getMarketplaceRegion(form.region).currency;
  const subscription = parseMoneyField(form.subscription, currency, { label: "Subscription" });
  const otherFixed = parseMoneyField(form.otherFixed, currency, { label: "Other fixed costs" });
  const orders = parseQuantity(form.orders, "Monthly orders");
  const averageOrder = parseMoneyField(form.averageOrder, currency, { label: "Average order value" });
  const paymentRate = parsePercentField(form.paymentRate, { label: "Payment rate" });
  const paymentFlat = parseMoneyField(form.paymentFlat, currency, { label: "Payment flat fee" });
  const thirdPartyRate = parsePercentField(form.thirdPartyRate, { label: "Third-party fee" });
  const errors = [subscription, otherFixed, orders, averageOrder, paymentRate, paymentFlat, thirdPartyRate].filter((field) => field.error);

  const result = computeShopifyMonthlyCost({
    currency,
    monthlySubscriptionMinor: subscription.value,
    otherFixedMonthlyMinor: otherFixed.value,
    monthlyOrders: orders.value,
    averageOrderRevenueMinor: averageOrder.value,
    paymentPercentBp: paymentRate.value,
    paymentFlatMinor: paymentFlat.value,
    paymentProvider: form.paymentProvider,
    thirdPartyFeeBp: thirdPartyRate.value,
  });

  function update<K extends keyof MonthlyForm>(key: K) {
    return (value: MonthlyForm[K]) => setForm((current) => ({ ...current, [key]: value }));
  }

  function changePlan(plan: ShopifyPlanId) {
    const planConfig = getMarketplaceRegion(form.region).shopify[plan];
    setForm((current) => ({
      ...current,
      plan,
      subscription: (Number(planConfig.monthlySubscriptionMinor) / 100).toFixed(2),
      paymentRate: String(planConfig.paymentPercentBp / 100),
      paymentFlat: (Number(planConfig.paymentFlatMinor) / 100).toFixed(2),
      thirdPartyRate: String(planConfig.thirdPartyFeeBp / 100),
    }));
  }

  function changeRegion(region: MarketplaceRegion) {
    const defaults = getMarketplaceRegion(region).shopify[form.plan];
    setForm((current) => ({
      ...current,
      region,
      subscription: (Number(defaults.monthlySubscriptionMinor) / 100).toFixed(2),
      paymentRate: String(defaults.paymentPercentBp / 100),
      paymentFlat: (Number(defaults.paymentFlatMinor) / 100).toFixed(2),
      thirdPartyRate: String(defaults.thirdPartyFeeBp / 100),
    }));
  }

  function buildPayload(): ReportPayload {
    const inputs: ReportRow[] = [
      { label: "Region", value: getMarketplaceRegion(form.region).label, section: "inputs" },
      { label: "Plan", value: form.plan, section: "inputs" },
      { label: "Payment provider", value: form.paymentProvider, section: "inputs" },
      { label: "Monthly subscription", value: formatMoney(subscription.value, currency), section: "inputs" },
      { label: "Other fixed monthly costs", value: formatMoney(otherFixed.value, currency), section: "inputs" },
      { label: "Monthly orders", value: String(orders.value), section: "inputs" },
      { label: "Average order value", value: formatMoney(averageOrder.value, currency), section: "inputs" },
      { label: "Payment processing rate", value: formatPercent(paymentRate.value / 100), section: "inputs" },
      { label: "Payment flat fee", value: formatMoney(paymentFlat.value, currency), section: "inputs" },
      { label: "Third-party transaction rate", value: formatPercent(thirdPartyRate.value / 100), section: "inputs" },
    ];
    return {
      calculator: "shopify-monthly",
      calculatorName: "Shopify Monthly Cost Calculator",
      currency,
      generatedAt: new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }),
      feeDataVersion: MARKETPLACE_DEFAULTS_VERSION,
      inputs,
      results: [
        { label: "Monthly revenue", value: formatMoney(result.monthlyRevenueMinor, currency), section: "results" },
        { label: "Payment fees", value: formatMoney(result.paymentFeesMinor, currency), section: "results" },
        { label: "Third-party fees", value: formatMoney(result.thirdPartyFeesMinor, currency), section: "results" },
        { label: "Fixed costs", value: formatMoney(result.fixedCostsMinor, currency), section: "results" },
        { label: "Total monthly costs", value: formatMoney(result.totalMonthlyCostsMinor, currency), section: "results" },
        { label: "Effective cost", value: formatPercent(result.effectiveCostPercent), section: "results" },
      ],
      disclaimer: CALCULATOR_DISCLAIMER,
    };
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-8" id="shopify-monthly-calculator">
      <form className="no-print space-y-4 lg:col-span-7" onSubmit={(event) => event.preventDefault()} aria-label="Shopify monthly cost calculator inputs">
        <ExampleBanner>
          {MARKETPLACE_DEFAULTS_NOTICE} Prepared {MARKETPLACE_DEFAULTS_PREPARED}. Check{" "}
          <a className="underline underline-offset-2" href={MARKETPLACE_FEE_SOURCES.shopifyPricing} target="_blank" rel="noopener noreferrer">
            Shopify&apos;s plan pricing
          </a>{" "}
          for current subscription prices.
        </ExampleBanner>
        <Card>
          <CardHeader><CardTitle>Plan &amp; payments</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <SelectField id="region" label="Region" value={form.region} onChange={(value) => changeRegion(value as MarketplaceRegion)} options={MARKETPLACE_REGION_LIST.map((region) => ({ value: region.code, label: region.label }))} className="col-span-2" />
            <SelectField id="plan" label="Plan" value={form.plan} onChange={(value) => changePlan(value as ShopifyPlanId)} options={[{ value: "basic", label: "Basic" }, { value: "shopify", label: "Shopify" }, { value: "advanced", label: "Advanced" }]} />
            <SelectField id="provider" label="Payment provider" value={form.paymentProvider} onChange={(value) => update("paymentProvider")(value as ShopifyPaymentProvider)} options={[{ value: "shopify-payments", label: "Shopify Payments" }, { value: "third-party", label: "Third-party gateway" }]} />
            <MoneyField id="subscription" label="Monthly subscription" perUnit="per month" currency={currency} value={form.subscription} onChange={update("subscription")} error={subscription.error} />
            <MoneyField id="otherFixed" label="Other fixed costs" perUnit="per month" currency={currency} value={form.otherFixed} onChange={update("otherFixed")} error={otherFixed.error} hint="Apps, domain, theme subscriptions." />
            <PercentField id="paymentRate" label="Payment rate" value={form.paymentRate} onChange={update("paymentRate")} error={paymentRate.error} />
            <MoneyField id="paymentFlat" label="Payment flat fee" perUnit="per order" currency={currency} value={form.paymentFlat} onChange={update("paymentFlat")} error={paymentFlat.error} />
            {form.paymentProvider === "third-party" ? <PercentField id="thirdPartyRate" label="Third-party transaction fee" value={form.thirdPartyRate} onChange={update("thirdPartyRate")} error={thirdPartyRate.error} className="col-span-2" /> : null}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Sales volume</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <NumberField id="orders" label="Orders per month" value={form.orders} onChange={update("orders")} error={orders.error} />
            <MoneyField id="averageOrder" label="Average order value" perUnit="per order" currency={currency} value={form.averageOrder} onChange={update("averageOrder")} error={averageOrder.error} />
          </CardContent>
        </Card>
      </form>
      <div className="lg:col-span-5">
        <div className="space-y-4 lg:sticky lg:top-24">
          <Card>
            <CardHeader><CardTitle>Monthly costs</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {errors.length > 0 ? <p role="status" className="rounded-lg bg-danger-soft px-3 py-2 text-xs font-medium text-danger">{errors.length} field{errors.length > 1 ? "s" : ""} need attention.</p> : null}
              <ResultsGrid>
                <StatCard label="Monthly revenue" value={formatMoney(result.monthlyRevenueMinor, currency)} emphasis hint="Orders × average order value" />
                <StatCard label="Total monthly costs" value={formatMoney(result.totalMonthlyCostsMinor, currency)} hint={`${formatPercent(result.effectiveCostPercent)} of revenue`} />
                <StatCard label="Payment fees" value={formatMoney(result.paymentFeesMinor, currency)} />
                <StatCard label="Third-party fees" value={formatMoney(result.thirdPartyFeesMinor, currency)} hint={form.paymentProvider === "third-party" ? undefined : "Shopify Payments selected"} />
                <StatCard label="Fixed costs" value={formatMoney(result.fixedCostsMinor, currency)} hint="Subscription + other fixed monthly costs" />
                <StatCard label="Cost per order" value={orders.value > 0 ? formatMoney(BigInt(Math.round(Number(result.totalMonthlyCostsMinor) / orders.value)), currency) : "—"} hint="Average platform cost per order" />
              </ResultsGrid>
              <CalculatorActions calculator="shopify-monthly" payload={buildPayload} onReset={() => setForm(DEFAULTS)} resetLabel="Reset example inputs" />
              <Disclaimer text={CALCULATOR_DISCLAIMER} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
