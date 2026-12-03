"use client";

import { COMMON_CURRENCIES, CURRENCY_LIST, getCurrency, type CurrencyCode } from "@/config/currencies";
import { ETSY_FEES_VERSION, getCountryFees, listCountryOptions } from "@/config/etsy-fees";
import { CalculatorActions } from "@/components/calculator-results/calculator-actions";
import {
  Disclaimer,
  ExampleBanner,
  FeeBreakdownList,
  ResultsGrid,
  StatCard,
  WarningsList,
} from "@/components/calculator-results/results";
import { BreakdownDonut } from "@/components/charts/breakdown-donut";
import { MoneyField, NumberField, PercentField, SelectField } from "@/components/calculators/fields";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Toggle } from "@/components/ui/toggle";
import { trackEvent } from "@/lib/analytics/gtag";
import {
  calculateEtsyFees,
  getCurrencyWarnings,
  parseIntField,
  parseMoneyField,
  parsePercentField,
  parseQuantity,
} from "@/lib/calculators";
import { usePersistentState } from "@/lib/hooks/use-persistent-state";
import { formatMoney, formatPercent, mulDivRound } from "@/lib/money";
import { CALCULATOR_DISCLAIMER } from "@/lib/seo/schema";
import type { ReportPayload } from "@/types/calculator";
import { AlertTriangle } from "lucide-react";
import { useMemo, useRef, useEffect } from "react";

const STORAGE_KEY = "etsycalc:fee-calculator:v1";

interface FeeForm {
  price: string;
  qty: string;
  shippingCharged: string;
  giftWrap: string;
  countryCode: string;
  listingCurrency: CurrencyCode;
  paymentsCurrency: CurrencyCode;
  listingFee: string;
  renewalQuantity: string;
  ordersPerListing: string;
  offsiteEnabled: boolean;
  offsiteThresholdReached: boolean;
  conversionEnabled: boolean;
  vatOnFeesEnabled: boolean;
  vatRate: string;
  manualProcessingEnabled: boolean;
  manualProcessingRate: string;
  manualProcessingFlat: string;
  otherFees: string;
}

const DEFAULTS: FeeForm = {
  price: "25.00",
  qty: "1",
  shippingCharged: "4.50",
  giftWrap: "0",
  countryCode: "US",
  listingCurrency: "USD",
  paymentsCurrency: "USD",
  listingFee: "0.20",
  renewalQuantity: "0",
  ordersPerListing: "1",
  offsiteEnabled: false,
  offsiteThresholdReached: false,
  conversionEnabled: false,
  vatOnFeesEnabled: false,
  vatRate: "20",
  manualProcessingEnabled: false,
  manualProcessingRate: "",
  manualProcessingFlat: "",
  otherFees: "0",
};

const countryOptions = listCountryOptions().map((c) => ({ value: c.code, label: `${c.name} (${c.currency})` }));
const currencyOptions = [
  ...COMMON_CURRENCIES,
  ...CURRENCY_LIST.map((c) => c.code).filter((code) => !COMMON_CURRENCIES.includes(code)),
].map((code) => ({ value: code, label: `${getCurrency(code).symbol} ${code} — ${getCurrency(code).name}` }));

export function FeeCalculator() {
  const [form, setForm] = usePersistentState<FeeForm>(STORAGE_KEY, DEFAULTS);
  const startedRef = useRef(false);
  const completedRef = useRef(false);

  function handleFirstInteraction() {
    if (startedRef.current) return;
    startedRef.current = true;
    trackEvent("calculator_started", { calculator: "fee" });
    trackEvent("calculator_used", { calculator: "fee" });
  }

  function update<K extends keyof FeeForm>(key: K) {
    return (value: FeeForm[K]) => {
      handleFirstInteraction();
      setForm((f) => ({ ...f, [key]: value }));
    };
  }

  function handleCountryChange(code: string) {
    handleFirstInteraction();
    const country = getCountryFees(code);
    setForm((f) => ({ ...f, countryCode: code, paymentsCurrency: country ? country.currency : f.paymentsCurrency }));
    trackEvent("country_selected", { country: code });
  }

  const parsed = useMemo(() => {
    const errors: Record<string, string> = {};
    const put = <T,>(key: string, field: { value: T; error: string | null }): T => {
      if (field.error) errors[key] = field.error;
      return field.value;
    };
    const cur = form.listingCurrency;
    const price = put("price", parseMoneyField(form.price, cur, { label: "Item price" }));
    const qty = put("qty", parseQuantity(form.qty, "Quantity"));
    const shippingCharged = put("shippingCharged", parseMoneyField(form.shippingCharged, cur, { label: "Shipping charged" }));
    const giftWrap = put("giftWrap", parseMoneyField(form.giftWrap, cur, { label: "Gift wrap" }));
    const listingFee = put("listingFee", parseMoneyField(form.listingFee, cur, { label: "Listing fee" }));
    const renewalQuantity = put("renewalQuantity", parseIntField(form.renewalQuantity, { label: "Renewal quantity", min: 0, max: 1000, defaultValue: 0 }));
    const ordersPerListing = put("ordersPerListing", parseIntField(form.ordersPerListing, { label: "Orders per listing", min: 1, max: 10000, defaultValue: 1 }));
    const vatRate = put("vatRate", parsePercentField(form.vatRate, { label: "VAT rate on fees" }));
    const manualRate = form.manualProcessingEnabled
      ? put("manualProcessingRate", parsePercentField(form.manualProcessingRate, { label: "Manual processing rate" }))
      : 0;
    const manualFlat = form.manualProcessingEnabled
      ? put("manualProcessingFlat", parseMoneyField(form.manualProcessingFlat, cur, { label: "Manual flat fee" }))
      : 0n;
    const otherFees = put("otherFees", parseMoneyField(form.otherFees, cur, { label: "Other seller fees" }));

    return {
      errors,
      cur,
      price,
      qty,
      shippingCharged,
      giftWrap,
      listingFee,
      renewalQuantity,
      ordersPerListing,
      listingFeePerOrder: mulDivRound(listingFee, 1n, BigInt(Math.max(1, ordersPerListing))),
      vatRate,
      manualRate,
      manualFlat,
      otherFees,
    };
  }, [form]);

  const computed = useMemo(() => {
    if (parsed.price <= 0n) return { fees: null, warnings: [] as string[] };
    try {
      const fees = calculateEtsyFees({
        countryCode: form.countryCode,
        paymentsCurrency: form.paymentsCurrency,
        orderCurrency: form.listingCurrency,
        itemPriceMinor: parsed.price,
        quantity: parsed.qty,
        shippingChargedMinor: parsed.shippingCharged,
        giftWrapMinor: parsed.giftWrap,
        digitalProduct: false,
        listingFeeMinor: parsed.listingFeePerOrder,
        extraListingFees: parsed.renewalQuantity,
        offsiteAds: {
          enabled: form.offsiteEnabled,
          rateBp: form.offsiteThresholdReached ? 1200 : 1500,
          thresholdReached: form.offsiteThresholdReached,
        },
        currencyConversion: { enabled: form.conversionEnabled },
        vatOnFees: { enabled: form.vatOnFeesEnabled, rateBp: parsed.vatRate },
        manualProcessing: form.manualProcessingEnabled
          ? { percentBp: parsed.manualRate, flatMinor: parsed.manualFlat }
          : null,
        otherFeesMinor: parsed.otherFees,
      });
      const warnings = [
        ...getCurrencyWarnings({
          countryCode: form.countryCode,
          paymentsCurrency: form.paymentsCurrency,
          listingCurrency: form.listingCurrency,
          orderCurrency: form.listingCurrency,
          processingFlatCurrency: form.manualProcessingEnabled ? null : fees.processingRateUsed?.flatCurrency ?? null,
        }).map((w) => w.message),
        ...fees.warnings,
      ];
      return { fees, warnings };
    } catch {
      return { fees: null, warnings: [] as string[] };
    }
  }, [parsed, form]);

  useEffect(() => {
    if (!completedRef.current && computed.fees) {
      completedRef.current = true;
      trackEvent("calculator_completed", { calculator: "fee" });
    }
  }, [computed.fees]);

  const currency = form.listingCurrency;
  const fees = computed.fees;

  const FEE_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)", "var(--chart-6)", "var(--chart-7)", "var(--chart-8)"];
  const donutSlices = fees
    ? [
        ...fees.lines.map((line, index) => ({
          name: line.label,
          amountMinor: line.amountMinor,
          color: FEE_COLORS[index % FEE_COLORS.length] ?? "var(--chart-1)",
        })),
        { name: "You keep (proceeds)", amountMinor: fees.orderTotalMinor - fees.totalFeesMinor, color: "var(--chart-8)" },
      ]
    : [];

  function buildPayload(): ReportPayload {
    return {
      calculator: "fee",
      calculatorName: "Etsy Fee Calculator",
      currency,
      generatedAt: new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }),
      feeDataVersion: ETSY_FEES_VERSION,
      inputs: [
        { label: "Item price", value: formatMoney(parsed.price, currency), section: "inputs" },
        { label: "Quantity", value: String(parsed.qty), section: "inputs" },
        { label: "Shipping charged", value: formatMoney(parsed.shippingCharged, currency), section: "inputs" },
        { label: "Gift wrap", value: formatMoney(parsed.giftWrap, currency), section: "inputs" },
        { label: "Bank-account country", value: form.countryCode, section: "inputs" },
        { label: "Order currency", value: currency, section: "inputs" },
        { label: "Account currency", value: form.paymentsCurrency, section: "inputs" },
        { label: "Listing fees allocated", value: formatMoney(parsed.listingFeePerOrder, currency), section: "inputs" },
        { label: "Offsite Ads", value: form.offsiteEnabled ? "enabled" : "off", section: "inputs" },
        { label: "Currency conversion", value: form.conversionEnabled ? "enabled" : "off", section: "inputs" },
        { label: "VAT on fees", value: form.vatOnFeesEnabled ? `${parsed.vatRate / 100}%` : "off", section: "inputs" },
      ],
      results: fees
        ? [
            { label: "Order total", value: formatMoney(fees.orderTotalMinor, currency), section: "results" },
            ...fees.lines.map((l) => ({ label: `  ${l.label}`, value: formatMoney(l.amountMinor, currency), section: "results" as const })),
            { label: "Total fees", value: formatMoney(fees.totalFeesMinor, currency), section: "results" },
            { label: "Effective fee rate", value: formatPercent(fees.effectiveFeePercent), section: "results" },
            { label: "Estimated seller proceeds", value: formatMoney(fees.orderTotalMinor - fees.totalFeesMinor, currency), section: "results" },
          ]
        : [],
      disclaimer: CALCULATOR_DISCLAIMER,
    };
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-8 xl:gap-10" id="fee-calculator">
      <form
        className="no-print space-y-4 lg:col-span-7"
        onFocusCapture={handleFirstInteraction}
        onSubmit={(e) => e.preventDefault()}
        aria-label="Etsy fee calculator inputs"
      >
        <ExampleBanner>
          Example values: a $25.00 order shipped in the US. Change any field — every rate can also be overridden
          manually.
        </ExampleBanner>

        <Card>
          <CardHeader>
            <CardTitle>Order details</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <MoneyField id="fee-price" label="Item price" perUnit="per item" currency={currency} value={form.price} onChange={update("price")} error={parsed.errors.price} hint="The listing price for one item." />
            <NumberField id="fee-qty" label="Quantity" perUnit="items" value={form.qty} onChange={update("qty")} error={parsed.errors.qty} />
            <MoneyField id="fee-ship" label="Shipping charged" perUnit="per order" currency={currency} value={form.shippingCharged} onChange={update("shippingCharged")} error={parsed.errors.shippingCharged} hint="Etsy's transaction and processing fees apply to shipping too." />
            <MoneyField id="fee-gift" label="Gift wrap" perUnit="per order" currency={currency} value={form.giftWrap} onChange={update("giftWrap")} error={parsed.errors.giftWrap} />
            <SelectField id="fee-country" label="Bank-account country" value={form.countryCode} onChange={handleCountryChange} options={countryOptions} hint="Processing rates follow your bank account, not your buyer's country." className="col-span-2" />
            <SelectField id="fee-order-cur" label="Order currency" value={form.listingCurrency} onChange={(v) => update("listingCurrency")(v as CurrencyCode)} options={currencyOptions} hint="The currency this order is paid in." />
            <SelectField id="fee-acc-cur" label="Payment account currency" value={form.paymentsCurrency} onChange={(v) => update("paymentsCurrency")(v as CurrencyCode)} options={currencyOptions} hint="Usually set automatically from your country." />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Listing fees</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <MoneyField id="fee-listing" label="Listing fee" perUnit="per listing" currency={currency} value={form.listingFee} onChange={update("listingFee")} error={parsed.errors.listingFee} hint="Etsy charges US$0.20 per listing (4 months)." />
            <NumberField id="fee-renewals" label="Renewal quantity" perUnit="extra fees" value={form.renewalQuantity} onChange={update("renewalQuantity")} error={parsed.errors.renewalQuantity} />
            <NumberField id="fee-orders" label="Orders sharing this listing" perUnit="orders" value={form.ordersPerListing} onChange={update("ordersPerListing")} error={parsed.errors.ordersPerListing} hint="1 counts the full listing fee on this order." className="col-span-2 sm:col-span-1" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Optional fees &amp; overrides</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Toggle id="fee-offsite" label="Order attributed to Offsite Ads" checked={form.offsiteEnabled} onChange={update("offsiteEnabled")} hint="15% of the order total, or 12% once you pass US$10,000 in trailing 365-day sales. Capped at US$100 per order." />
            {form.offsiteEnabled ? (
              <Toggle id="fee-threshold" label="Reached US$10,000 in sales (past 365 days)" checked={form.offsiteThresholdReached} onChange={update("offsiteThresholdReached")} />
            ) : null}
            <Toggle id="fee-conversion" label="Currency conversion fee (2.5%)" checked={form.conversionEnabled} onChange={update("conversionEnabled")} hint="Applies when the order currency differs from your payment account currency." />
            <Toggle id="fee-vat" label="VAT on seller fees" checked={form.vatOnFeesEnabled} onChange={update("vatOnFeesEnabled")} hint="Some countries add VAT to Etsy's fees." />
            {form.vatOnFeesEnabled ? (
              <PercentField id="fee-vat-rate" label="VAT rate on fees" value={form.vatRate} onChange={update("vatRate")} error={parsed.errors.vatRate} hint="e.g. 20 for 20%." />
            ) : null}
            <Toggle id="fee-manual" label="Manual processing rate" checked={form.manualProcessingEnabled} onChange={update("manualProcessingEnabled")} hint="Use the exact rate shown in your Etsy fee account instead of the built-in country rate." />
            {form.manualProcessingEnabled ? (
              <div className="grid grid-cols-2 gap-4">
                <PercentField id="fee-manual-rate" label="Processing rate" value={form.manualProcessingRate} onChange={update("manualProcessingRate")} error={parsed.errors.manualProcessingRate} />
                <MoneyField id="fee-manual-flat" label="Flat fee" perUnit="per order" currency={currency} value={form.manualProcessingFlat} onChange={update("manualProcessingFlat")} error={parsed.errors.manualProcessingFlat} />
              </div>
            ) : null}
            <MoneyField id="fee-other" label="Other seller fees" perUnit="per order" currency={currency} value={form.otherFees} onChange={update("otherFees")} error={parsed.errors.otherFees} hint="Etsy Plus, Pattern, deposit fees and similar." />
          </CardContent>
        </Card>
      </form>

      <div className="lg:col-span-5">
        <div className="space-y-4 lg:sticky lg:top-24" id="results">
          <div className="print-only">
            <p className="text-lg font-bold">EtsyCalc — Etsy Fee Calculator</p>
            <p className="text-xs text-ink-faint">Fee dataset v{ETSY_FEES_VERSION}</p>
          </div>
          {!fees ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-sm font-semibold text-ink">Enter an item price to see the fee breakdown.</p>
                <p className="mt-2 text-xs text-ink-faint">Results update instantly as you type.</p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Fee breakdown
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
                  <StatCard label="Order total" value={formatMoney(fees.orderTotalMinor, currency)} emphasis />
                  <StatCard label="Total Etsy fees" value={formatMoney(fees.totalFeesMinor, currency)} emphasis tone="brand" />
                  <StatCard label="Effective fee rate" value={formatPercent(fees.effectiveFeePercent)} />
                  <StatCard label="Estimated seller proceeds" value={formatMoney(fees.orderTotalMinor - fees.totalFeesMinor, currency)} tone="positive" hint="Order total minus Etsy fees" />
                </ResultsGrid>

                <BreakdownDonut slices={donutSlices} currency={currency} ariaLabel="Share of the order total taken by each Etsy fee" />

                <FeeBreakdownList lines={fees.lines} currency={currency} />

                <WarningsList warnings={computed.warnings} />

                <CalculatorActions calculator="fee" payload={buildPayload} onReset={() => setForm(DEFAULTS)} />

                <Disclaimer text={CALCULATOR_DISCLAIMER} />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
