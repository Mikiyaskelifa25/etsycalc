"use client";

import { getCurrency, type CurrencyCode } from "@/config/currencies";
import { ETSY_FEES_VERSION, getCountryFees, listCountryOptions } from "@/config/etsy-fees";
import { CalculatorActions } from "@/components/calculator-results/calculator-actions";
import { Disclaimer, ExampleBanner, ResultsGrid, StatCard, WarningsList } from "@/components/calculator-results/results";
import { BreakdownDonut, type DonutSlice } from "@/components/charts/breakdown-donut";
import { MoneyField, NumberField, SelectField } from "@/components/calculators/fields";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trackEvent } from "@/lib/analytics/gtag";
import {
  calculateEtsyFees,
  computeProfit,
  getCurrencyWarnings,
  parseIntField,
  parseLaborMinutes,
  parseMoneyField,
} from "@/lib/calculators";
import { usePersistentState } from "@/lib/hooks/use-persistent-state";
import { formatMoney, formatPercent, mulDivRound } from "@/lib/money";
import { CALCULATOR_DISCLAIMER } from "@/lib/seo/schema";
import type { ReportPayload } from "@/types/calculator";
import { AlertTriangle, CheckCircle2, Clock3, XCircle } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";

const STORAGE_KEY = "etsycalc:handmade-calculator:v1";

interface HandmadeForm {
  price: string;
  quantity: string;
  materials: string;
  laborMinutes: string;
  hourlyRate: string;
  packaging: string;
  shippingCharged: string;
  shippingActual: string;
  overheadMonthly: string;
  overheadOrders: string;
  listingFee: string;
  countryCode: string;
  currency: CurrencyCode;
}

const DEFAULTS: HandmadeForm = {
  price: "42.00",
  quantity: "1",
  materials: "4.50",
  laborMinutes: "60",
  hourlyRate: "20.00",
  packaging: "1.00",
  shippingCharged: "4.50",
  shippingActual: "4.20",
  overheadMonthly: "150.00",
  overheadOrders: "30",
  listingFee: "0.20",
  countryCode: "US",
  currency: "USD",
};

const countryOptions = listCountryOptions().map((c) => ({ value: c.code, label: `${c.name} (${c.currency})` }));

export function HandmadeCalculator() {
  const [form, setForm] = usePersistentState<HandmadeForm>(STORAGE_KEY, DEFAULTS);
  const startedRef = useRef(false);
  const completedRef = useRef(false);

  function handleFirstInteraction() {
    if (startedRef.current) return;
    startedRef.current = true;
    trackEvent("calculator_started", { calculator: "handmade" });
    trackEvent("calculator_used", { calculator: "handmade" });
  }

  function update<K extends keyof HandmadeForm>(key: K) {
    return (value: HandmadeForm[K]) => {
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
    const price = put("price", parseMoneyField(form.price, cur, { label: "Price" }));
    const quantity = put("quantity", parseIntField(form.quantity, { label: "Quantity", min: 1, max: 1000, defaultValue: 1 }));
    const materials = put("materials", parseMoneyField(form.materials, cur, { label: "Material cost" }));
    const laborMinutes = put("laborMinutes", parseLaborMinutes(form.laborMinutes, "Labor time"));
    const hourlyRate = put("hourlyRate", parseMoneyField(form.hourlyRate, cur, { label: "Hourly rate" }));
    const packaging = put("packaging", parseMoneyField(form.packaging, cur, { label: "Packaging" }));
    const shippingCharged = put("shippingCharged", parseMoneyField(form.shippingCharged, cur, { label: "Shipping charged" }));
    const shippingActual = put("shippingActual", parseMoneyField(form.shippingActual, cur, { label: "Actual shipping" }));
    const overheadMonthly = put("overheadMonthly", parseMoneyField(form.overheadMonthly, cur, { label: "Monthly overhead" }));
    const overheadOrders = put("overheadOrders", parseIntField(form.overheadOrders, { label: "Orders per month", min: 1, max: 100000, defaultValue: 1 }));
    const listingFee = put("listingFee", parseMoneyField(form.listingFee, cur, { label: "Listing fee" }));
    return { errors, cur, price, quantity, materials, laborMinutes, hourlyRate, packaging, shippingCharged, shippingActual, overheadMonthly, overheadOrders, listingFee };
  }, [form]);

  const computed = useMemo(() => {
    if (parsed.price <= 0n) return null;
    try {
      const fees = calculateEtsyFees({
        countryCode: form.countryCode,
        paymentsCurrency: form.currency,
        orderCurrency: form.currency,
        itemPriceMinor: parsed.price,
        quantity: parsed.quantity,
        shippingChargedMinor: parsed.shippingCharged,
        giftWrapMinor: 0n,
        digitalProduct: false,
        listingFeeMinor: parsed.listingFee,
        extraListingFees: 0,
        offsiteAds: { enabled: false, rateBp: 1500, thresholdReached: false },
        currencyConversion: { enabled: false },
        vatOnFees: { enabled: false, rateBp: 0 },
        manualProcessing: null,
        otherFeesMinor: 0n,
      });
      const overheadPerOrder = mulDivRound(parsed.overheadMonthly, 1n, BigInt(parsed.overheadOrders));
      const profit = computeProfit({
        fees,
        quantity: parsed.quantity,
        productCostMinor: 0n,
        materialsMinor: parsed.materials,
        packagingMinor: parsed.packaging,
        shippingActualMinor: parsed.shippingActual,
        laborMinutes: parsed.laborMinutes,
        hourlyRateMinor: parsed.hourlyRate,
        otherExpensesMinor: overheadPerOrder,
        advertisingSpendMinor: 0n,
      });
      const labor = mulDivRound(parsed.hourlyRate, BigInt(parsed.laborMinutes), 60n) * BigInt(parsed.quantity);
      const directCosts = parsed.materials * BigInt(parsed.quantity) + labor;
      const revenue = parsed.price * BigInt(parsed.quantity);
      const laborShare = revenue > 0n ? (Number(labor) * 100) / Number(revenue) : 0;
      const warnings = [
        ...getCurrencyWarnings({
          countryCode: form.countryCode,
          paymentsCurrency: form.currency,
          listingCurrency: form.currency,
          orderCurrency: form.currency,
          processingFlatCurrency: fees.processingRateUsed?.flatCurrency ?? null,
        }).map((w) => w.message),
        ...fees.warnings,
      ];
      return {
        fees,
        profit,
        labor,
        laborShare,
        directCosts,
        coversDirectCosts: revenue >= directCosts,
        profitCoversLabor: profit.netProfitMinor >= labor,
        overheadPerOrder,
        warnings,
      };
    } catch {
      return null;
    }
  }, [form, parsed]);

  useEffect(() => {
    if (!completedRef.current && computed) {
      completedRef.current = true;
      trackEvent("calculator_completed", { calculator: "handmade" });
    }
  }, [computed]);

  const currency = form.currency;

  const donutSlices: DonutSlice[] = computed
    ? [
        { name: "Etsy fees", amountMinor: computed.profit.totalFeesMinor, color: "var(--chart-1)" },
        { name: "Materials & packaging", amountMinor: computed.profit.productCostsMinor, color: "var(--chart-2)" },
        { name: "Your labor", amountMinor: computed.profit.laborMinor, color: "var(--chart-3)" },
        { name: "Shipping", amountMinor: computed.profit.shippingCostMinor, color: "var(--chart-4)" },
        { name: "Overhead", amountMinor: computed.profit.otherCostsMinor, color: "var(--chart-6)" },
        ...(computed.profit.netProfitMinor > 0n
          ? [{ name: "Profit", amountMinor: computed.profit.netProfitMinor, color: "var(--chart-8)" }]
          : []),
      ]
    : [];

  function buildPayload(): ReportPayload {
    return {
      calculator: "handmade",
      calculatorName: "Handmade Product Profit Calculator",
      currency,
      generatedAt: new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }),
      feeDataVersion: ETSY_FEES_VERSION,
      inputs: [
        { label: "Price", value: formatMoney(parsed.price, currency), section: "inputs" },
        { label: "Quantity", value: String(parsed.quantity), section: "inputs" },
        { label: "Materials", value: formatMoney(parsed.materials, currency), section: "inputs" },
        { label: "Labor", value: `${parsed.laborMinutes} min @ ${formatMoney(parsed.hourlyRate, currency)}/h`, section: "inputs" },
        { label: "Packaging", value: formatMoney(parsed.packaging, currency), section: "inputs" },
        { label: "Shipping charged / actual", value: `${formatMoney(parsed.shippingCharged, currency)} / ${formatMoney(parsed.shippingActual, currency)}`, section: "inputs" },
        { label: "Overhead allocation", value: computed ? formatMoney(computed.overheadPerOrder, currency) : "—", section: "inputs" },
        { label: "Bank-account country", value: form.countryCode, section: "inputs" },
      ],
      results: computed
        ? [
            { label: "Revenue", value: formatMoney(computed.profit.revenueMinor, currency), section: "results" },
            { label: "Etsy fees", value: formatMoney(computed.profit.totalFeesMinor, currency), section: "results" },
            { label: "Labor value", value: formatMoney(computed.labor, currency), section: "results" },
            { label: "Labor as share of price", value: formatPercent(computed.laborShare), section: "results" },
            { label: "Net profit", value: formatMoney(computed.profit.netProfitMinor, currency), section: "results" },
            { label: "Margin", value: formatPercent(computed.profit.marginPercent), section: "results" },
          ]
        : [],
      disclaimer: CALCULATOR_DISCLAIMER,
    };
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-8 xl:gap-10" id="handmade-calculator">
      <form
        className="no-print space-y-4 lg:col-span-7"
        onFocusCapture={handleFirstInteraction}
        onSubmit={(e) => e.preventDefault()}
        aria-label="Handmade product profit calculator inputs"
      >
        <ExampleBanner>
          Example: a handmade piece at $42.00 using $4.50 of materials and an hour of work at $20.00/h, with US fees and
          $150 of monthly overhead spread over 30 orders.
        </ExampleBanner>

        <Card>
          <CardHeader>
            <CardTitle>The item</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <MoneyField id="handmade-price" label="Selling price" currency={currency} value={form.price} onChange={update("price")} error={parsed.errors.price} hint="Item price before shipping." />
            <NumberField id="handmade-qty" label="Quantity" perUnit="items" value={form.quantity} onChange={update("quantity")} error={parsed.errors.quantity} />
            <MoneyField id="handmade-materials" label="Material cost" perUnit="per item" currency={currency} value={form.materials} onChange={update("materials")} error={parsed.errors.materials} hint="All materials that go into one piece, including consumables like glue and thread." />
            <MoneyField id="handmade-packaging" label="Packaging" perUnit="per order" currency={currency} value={form.packaging} onChange={update("packaging")} error={parsed.errors.packaging} />
            <NumberField id="handmade-labor-min" label="Labor time" perUnit="minutes per item" value={form.laborMinutes} onChange={update("laborMinutes")} error={parsed.errors.laborMinutes} hint="Be honest — include design, finishing and cleanup, not just making." />
            <MoneyField id="handmade-rate" label="Your hourly rate" currency={currency} value={form.hourlyRate} onChange={update("hourlyRate")} error={parsed.errors.hourlyRate} hint="What an hour of your skilled work should earn. If you're unsure, start at your local living wage." />
            <MoneyField id="handmade-ship-charged" label="Shipping charged" perUnit="per order" currency={currency} value={form.shippingCharged} onChange={update("shippingCharged")} error={parsed.errors.shippingCharged} />
            <MoneyField id="handmade-ship-actual" label="Actual shipping" perUnit="per order" currency={currency} value={form.shippingActual} onChange={update("shippingActual")} error={parsed.errors.shippingActual} />
            <SelectField id="handmade-country" label="Bank-account country" value={form.countryCode} onChange={handleCountryChange} options={countryOptions} hint="Sets the verified Etsy fee rates." className="col-span-2" />
            <MoneyField id="handmade-listing" label="Listing fee" perUnit="per order" currency={currency} value={form.listingFee} onChange={update("listingFee")} error={parsed.errors.listingFee} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Overhead allocation</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <MoneyField id="handmade-overhead" label="Monthly overhead" currency={currency} value={form.overheadMonthly} onChange={update("overheadMonthly")} error={parsed.errors.overheadMonthly} hint="Studio costs, tools, software, utilities — expenses that exist even with zero orders." />
            <NumberField id="handmade-overhead-orders" label="Orders per month" value={form.overheadOrders} onChange={update("overheadOrders")} error={parsed.errors.overheadOrders} hint="Overhead ÷ orders = the share each order must carry." />
          </CardContent>
        </Card>
      </form>

      <div className="lg:col-span-5">
        <div className="space-y-4 lg:sticky lg:top-24" id="results">
          {!computed ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Clock3 className="mx-auto h-8 w-8 text-ink-faint" aria-hidden />
                <p className="mt-3 text-sm font-semibold text-ink">Enter a price and your labor time to see whether the price pays you fairly.</p>
                <p className="mt-2 text-xs text-ink-faint">Results update instantly as you type.</p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Labor &amp; profit check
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

                <div className="space-y-2">
                  <div
                    role="status"
                    className={`flex items-start gap-2 rounded-xl border p-3.5 text-sm ${
                      computed.coversDirectCosts ? "border-brand-border bg-brand-soft text-ink" : "border-danger/30 bg-danger-soft text-danger"
                    }`}
                  >
                    {computed.coversDirectCosts ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-strong" aria-hidden />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                    )}
                    <span>
                      {computed.coversDirectCosts
                        ? `The price covers materials and labor (${formatMoney(computed.directCosts, currency)} of ${formatMoney(parsed.price * BigInt(parsed.quantity), currency)}).`
                        : `The price does not cover materials and labor alone (${formatMoney(computed.directCosts, currency)} needed vs ${formatMoney(parsed.price * BigInt(parsed.quantity), currency)} charged).`}
                    </span>
                  </div>
                  <div
                    role="status"
                    className={`flex items-start gap-2 rounded-xl border p-3.5 text-sm ${
                      computed.profitCoversLabor ? "border-brand-border bg-brand-soft text-ink" : "border-warning/30 bg-warning-soft text-warning"
                    }`}
                  >
                    {computed.profitCoversLabor ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-strong" aria-hidden />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                    )}
                    <span>
                      {computed.profitCoversLabor
                        ? `The remaining profit (${formatMoney(computed.profit.netProfitMinor, currency)}) fully repays your labor of ${formatMoney(computed.labor, currency)}.`
                        : `After fees, shipping and overhead, only ${formatMoney(computed.profit.netProfitMinor, currency)} of profit remains — less than your ${formatMoney(computed.labor, currency)} of labor. Your hourly rate isn't being met.`}
                    </span>
                  </div>
                </div>

                <ResultsGrid>
                  <StatCard label="Revenue" value={formatMoney(computed.profit.revenueMinor, currency)} emphasis />
                  <StatCard label="Etsy fees" value={formatMoney(computed.profit.totalFeesMinor, currency)} />
                  <StatCard label="Your labor value" value={formatMoney(computed.labor, currency)} hint={`${formatPercent(computed.laborShare)} of the item price`} />
                  <StatCard label="Materials + packaging" value={formatMoney(computed.profit.productCostsMinor, currency)} />
                  <StatCard label="Shipping + overhead" value={formatMoney(computed.profit.shippingCostMinor + computed.profit.otherCostsMinor, currency)} hint={`Overhead allocated ${formatMoney(computed.overheadPerOrder, currency)}/order`} />
                  <StatCard label="Net profit" value={formatMoney(computed.profit.netProfitMinor, currency)} emphasis tone={computed.profit.isProfitable ? "positive" : "negative"} hint={`Margin ${formatPercent(computed.profit.marginPercent)}`} />
                </ResultsGrid>

                <BreakdownDonut slices={donutSlices} currency={currency} ariaLabel="Where the selling price goes: fees, materials, labor, shipping, overhead and profit" />

                <WarningsList warnings={computed.warnings} />

                <CalculatorActions calculator="handmade" payload={buildPayload} onReset={() => setForm(DEFAULTS)} />
                <Disclaimer text={CALCULATOR_DISCLAIMER} />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
