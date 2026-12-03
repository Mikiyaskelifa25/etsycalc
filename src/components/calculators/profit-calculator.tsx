"use client";

import { COMMON_CURRENCIES, CURRENCY_LIST, getCurrency, type CurrencyCode } from "@/config/currencies";
import {
  ETSY_FEES_VERSION,
  getCountryFees,
  listCountryOptions,
} from "@/config/etsy-fees";
import { CalculatorActions } from "@/components/calculator-results/calculator-actions";
import { BreakdownSheet, type LedgerSection } from "@/components/calculator-results/breakdown-sheet";
import {
  Disclaimer,
  ExampleBanner,
  FeeBreakdownList,
  KeptPer100,
  LossBanner,
  ResultsGrid,
  StatCard,
  WarningsList,
} from "@/components/calculator-results/results";
import { BreakdownDonut, type DonutSlice } from "@/components/charts/breakdown-donut";
import { InfoTip, MoneyField, NumberField, PercentField, SegmentedField, SelectField } from "@/components/calculators/fields";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Toggle } from "@/components/ui/toggle";
import { trackEvent } from "@/lib/analytics/gtag";
import {
  calculateEtsyFees,
  computeProfit,
  defaultOffsiteAdsRate,
  getCurrencyWarnings,
  keptPer100Sentence,
  parseIntField,
  parseLaborMinutes,
  parseMoneyField,
  parsePercentField,
  parseQuantity,
} from "@/lib/calculators";
import { usePersistentState } from "@/lib/hooks/use-persistent-state";
import { formatBp, formatMoney, formatPercent, mulDivRound, sumMinor } from "@/lib/money";
import { CALCULATOR_DISCLAIMER } from "@/lib/seo/schema";
import type { ReportPayload, ReportRow } from "@/types/calculator";
import { AlertTriangle, ScrollText } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

const STORAGE_KEY = "etsycalc:profit-calculator:v1";

interface ProfitForm {
  price: string;
  qty: string;
  productType: "physical" | "digital";
  productCost: string;
  materials: string;
  packaging: string;
  shippingCharged: string;
  shippingActual: string;
  laborMinutes: string;
  hourlyRate: string;
  otherExpenses: string;
  countryCode: string;
  listingCurrency: CurrencyCode;
  paymentsCurrency: CurrencyCode;
  conversionEnabled: boolean;
  vatOnFeesEnabled: boolean;
  vatRate: string;
  manualProcessingEnabled: boolean;
  manualProcessingRate: string;
  manualProcessingFlat: string;
  otherFees: string;
  offsiteAdsEnabled: boolean;
  offsiteThresholdReached: boolean;
  etsyAdsSpend: string;
  otherPromo: string;
  listingFee: string;
  renewalQuantity: string;
  ordersPerListing: string;
}

const DEFAULTS: ProfitForm = {
  price: "25.00",
  qty: "1",
  productType: "physical",
  productCost: "6.00",
  materials: "0.00",
  packaging: "1.00",
  shippingCharged: "4.50",
  shippingActual: "4.20",
  laborMinutes: "30",
  hourlyRate: "18.00",
  otherExpenses: "0",
  countryCode: "US",
  listingCurrency: "USD",
  paymentsCurrency: "USD",
  conversionEnabled: false,
  vatOnFeesEnabled: false,
  vatRate: "20",
  manualProcessingEnabled: false,
  manualProcessingRate: "",
  manualProcessingFlat: "",
  otherFees: "0",
  offsiteAdsEnabled: false,
  offsiteThresholdReached: false,
  etsyAdsSpend: "0",
  otherPromo: "0",
  listingFee: "0.20",
  renewalQuantity: "0",
  ordersPerListing: "1",
};

const countryOptions = listCountryOptions().map((c) => ({
  value: c.code,
  label: `${c.name} (${c.currency})`,
}));

const currencyOptions = [
  ...COMMON_CURRENCIES,
  ...CURRENCY_LIST.map((c) => c.code).filter((code) => !COMMON_CURRENCIES.includes(code)),
].map((code) => ({
  value: code,
  label: `${getCurrency(code).symbol} ${code} — ${getCurrency(code).name}`,
}));

export function ProfitCalculator() {
  const [form, setForm, hydrated] = usePersistentState<ProfitForm>(STORAGE_KEY, DEFAULTS);

  const startedRef = useRef(false);
  const completedRef = useRef(false);

  function handleFirstInteraction() {
    if (startedRef.current) return;
    startedRef.current = true;
    trackEvent("calculator_started", { calculator: "profit" });
    trackEvent("calculator_used", { calculator: "profit" });
  }

  function update<K extends keyof ProfitForm>(key: K) {
    return (value: ProfitForm[K]) => {
      handleFirstInteraction();
      setForm((f) => ({ ...f, [key]: value }));
    };
  }

  function handleCountryChange(code: string) {
    handleFirstInteraction();
    const country = getCountryFees(code);
    setForm((f) => ({
      ...f,
      countryCode: code,
      paymentsCurrency: country ? country.currency : f.paymentsCurrency,
    }));
    trackEvent("country_selected", { country: code });
  }

  /* ---------------------------------------------------------------- */
  /* Parse every field; invalid fields keep computing with defaults    */
  /* while their inline errors are shown.                              */
  /* ---------------------------------------------------------------- */
  const parsed = useMemo(() => {
    const errors: Record<string, string> = {};
    const physical = form.productType === "physical";

    const put = <T,>(key: string, field: { value: T; error: string | null }): T => {
      if (field.error) errors[key] = field.error;
      return field.value;
    };

    const cur = form.listingCurrency;
    const price = put("price", parseMoneyField(form.price, cur, { label: "Product price" }));
    const qty = put("qty", parseQuantity(form.qty, "Quantity"));
    const productCost = put("productCost", parseMoneyField(form.productCost, cur, { label: "Product cost" }));
    const materials = put("materials", parseMoneyField(form.materials, cur, { label: "Material cost" }));
    const packaging = put("packaging", parseMoneyField(form.packaging, cur, { label: "Packaging" }));
    const shippingCharged = physical
      ? put("shippingCharged", parseMoneyField(form.shippingCharged, cur, { label: "Shipping charged" }))
      : 0n;
    const shippingActual = physical
      ? put("shippingActual", parseMoneyField(form.shippingActual, cur, { label: "Actual shipping" }))
      : 0n;
    const laborMinutes = put("laborMinutes", parseLaborMinutes(form.laborMinutes, "Labor time"));
    const hourlyRate = put("hourlyRate", parseMoneyField(form.hourlyRate, cur, { label: "Hourly rate" }));
    const otherExpenses = put("otherExpenses", parseMoneyField(form.otherExpenses, cur, { label: "Other expenses" }));
    const otherFees = put("otherFees", parseMoneyField(form.otherFees, cur, { label: "Other seller fees" }));
    const etsyAdsSpend = put("etsyAdsSpend", parseMoneyField(form.etsyAdsSpend, cur, { label: "Etsy Ads spending" }));
    const otherPromo = put("otherPromo", parseMoneyField(form.otherPromo, cur, { label: "Other promotional" }));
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

    const listingFeePerOrder = mulDivRound(listingFee, 1n, BigInt(Math.max(1, ordersPerListing)));
    const advertisingSpend = etsyAdsSpend + otherPromo;

    return {
      errors,
      physical,
      cur,
      price,
      qty,
      productCost,
      materials,
      packaging,
      shippingCharged,
      shippingActual,
      laborMinutes,
      hourlyRate,
      otherExpenses,
      otherFees,
      etsyAdsSpend,
      otherPromo,
      advertisingSpend,
      listingFee,
      renewalQuantity,
      ordersPerListing,
      listingFeePerOrder,
      vatRate,
      manualRate,
      manualFlat,
    };
  }, [form]);

  /* ---------------------------------------------------------------- */
  /* Run the engines.                                                  */
  /* ---------------------------------------------------------------- */
  const computed = useMemo(() => {
    if (parsed.price <= 0n) {
      return { fees: null, profit: null, warnings: [], error: null as string | null };
    }
    try {
      const fees = calculateEtsyFees({
        countryCode: form.countryCode,
        paymentsCurrency: form.paymentsCurrency,
        orderCurrency: form.listingCurrency,
        itemPriceMinor: parsed.price,
        quantity: parsed.qty,
        shippingChargedMinor: parsed.shippingCharged,
        giftWrapMinor: 0n,
        digitalProduct: !parsed.physical,
        listingFeeMinor: parsed.listingFeePerOrder,
        extraListingFees: parsed.renewalQuantity,
        offsiteAds: {
          enabled: form.offsiteAdsEnabled,
          rateBp: defaultOffsiteAdsRate(form.offsiteThresholdReached),
          thresholdReached: form.offsiteThresholdReached,
        },
        currencyConversion: { enabled: form.conversionEnabled },
        vatOnFees: { enabled: form.vatOnFeesEnabled, rateBp: parsed.vatRate },
        manualProcessing: form.manualProcessingEnabled
          ? { percentBp: parsed.manualRate, flatMinor: parsed.manualFlat }
          : null,
        otherFeesMinor: parsed.otherFees,
      });
      const profit = computeProfit({
        fees,
        quantity: parsed.qty,
        productCostMinor: parsed.productCost,
        materialsMinor: parsed.materials,
        packagingMinor: parsed.packaging,
        shippingActualMinor: parsed.shippingActual,
        laborMinutes: parsed.laborMinutes,
        hourlyRateMinor: parsed.hourlyRate,
        otherExpensesMinor: parsed.otherExpenses,
        advertisingSpendMinor: parsed.advertisingSpend,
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
      return { fees, profit, warnings, error: null as string | null };
    } catch (error) {
      return {
        fees: null,
        profit: null,
        warnings: [],
        error: error instanceof Error ? error.message : "Something went wrong calculating these inputs.",
      };
    }
  }, [parsed, form]);

  useEffect(() => {
    if (!completedRef.current && computed.profit) {
      completedRef.current = true;
      trackEvent("calculator_completed", { calculator: "profit" });
    }
  }, [computed.profit]);

  /* ---------------------------------------------------------------- */
  /* Presentation helpers.                                             */
  /* ---------------------------------------------------------------- */
  const currency = form.listingCurrency;
  const { fees, profit } = computed;
  const errorCount = Object.keys(parsed.errors).length;

  const feeByKind = (kind: string) => sumMinor((fees?.lines ?? []).filter((l) => l.kind === kind).map((l) => l.amountMinor));

  const donutSlices: DonutSlice[] = profit
    ? [
        { name: "Etsy fees", amountMinor: profit.totalFeesMinor, color: "var(--chart-1)" },
        { name: "Product & materials", amountMinor: profit.productCostsMinor, color: "var(--chart-2)" },
        { name: "Labor", amountMinor: profit.laborMinor, color: "var(--chart-3)" },
        { name: "Shipping", amountMinor: profit.shippingCostMinor, color: "var(--chart-4)" },
        { name: "Advertising", amountMinor: profit.advertisingMinor, color: "var(--chart-5)" },
        { name: "Other expenses", amountMinor: profit.otherCostsMinor, color: "var(--chart-6)" },
        ...(profit.netProfitMinor > 0n
          ? [{ name: "Your profit", amountMinor: profit.netProfitMinor, color: "var(--chart-8)" }]
          : []),
      ]
    : [];

  /* Line-by-line ledger for the full-breakdown Sheet (shadcn/ui). */
  const [breakdownOpen, setBreakdownOpen] = useState(false);

  const breakdownSections: LedgerSection[] =
    fees && profit
      ? [
          {
            heading: "Revenue",
            sign: "credit",
            rows: [
              {
                label: `Item price (${formatMoney(parsed.price, currency)} × ${parsed.qty})`,
                amountMinor: profit.revenueMinor - parsed.shippingCharged,
              },
              { label: "Shipping charged to buyer", amountMinor: parsed.shippingCharged },
            ],
            footer: { label: "Total order revenue", amountMinor: profit.revenueMinor },
          },
          {
            heading: "Etsy fees",
            sign: "debit",
            rows: fees.lines.map((line) => ({
              label: line.label,
              amountMinor: line.amountMinor,
              hint: line.formula,
            })),
            footer: { label: "Total Etsy fees", amountMinor: profit.totalFeesMinor },
          },
          {
            heading: "Your expenses",
            sign: "debit",
            rows: [
              { label: "Product, materials & packaging", amountMinor: profit.productCostsMinor },
              {
                label: "Shipping (actual postage)",
                amountMinor: profit.shippingCostMinor,
                hint: parsed.physical ? undefined : "Digital product — none",
              },
              {
                label: `Labor (${parsed.laborMinutes} min @ ${formatMoney(parsed.hourlyRate, currency)}/h)`,
                amountMinor: profit.laborMinor,
              },
              {
                label: "Advertising & promo",
                amountMinor: profit.advertisingMinor,
                hint: profit.advertisingMinor === 0n ? "No ad spend entered" : undefined,
              },
              { label: "Other expenses", amountMinor: profit.otherCostsMinor },
            ],
            footer: { label: "Total expenses", amountMinor: profit.totalExpensesMinor },
          },
        ]
      : [];

  const breakdownResult =
    fees && profit
      ? {
          proceedsMinor: profit.proceedsMinor,
          expensesPercent: profit.expensePercent,
          profitMinor: profit.netProfitMinor,
          marginPercent: profit.marginPercent,
          perItemMinor: profit.profitPerItemMinor,
          per100Sentence: keptPer100Sentence(profit.netProfitMinor, profit.revenueMinor, currency),
          isProfitable: profit.isProfitable,
        }
      : null;

  function buildPayload(): ReportPayload {
    const now = new Date();
    const inputs: ReportRow[] = [
      { label: "Product price", value: formatMoney(parsed.price, currency), section: "inputs" },
      { label: "Quantity", value: String(parsed.qty), section: "inputs" },
      { label: "Product type", value: form.productType, section: "inputs" },
      { label: "Bank-account country", value: form.countryCode, section: "inputs" },
      { label: "Listing / order currency", value: currency, section: "inputs" },
      { label: "Account currency", value: form.paymentsCurrency, section: "inputs" },
      { label: "Product cost", value: formatMoney(parsed.productCost, currency), section: "inputs" },
      { label: "Materials", value: formatMoney(parsed.materials, currency), section: "inputs" },
      { label: "Packaging", value: formatMoney(parsed.packaging, currency), section: "inputs" },
      { label: "Shipping charged", value: formatMoney(parsed.shippingCharged, currency), section: "inputs" },
      { label: "Actual shipping", value: formatMoney(parsed.shippingActual, currency), section: "inputs" },
      { label: "Labor", value: `${parsed.laborMinutes} min @ ${formatMoney(parsed.hourlyRate, currency)}/h`, section: "inputs" },
      { label: "Other expenses", value: formatMoney(parsed.otherExpenses, currency), section: "inputs" },
      { label: "Offsite Ads", value: form.offsiteAdsEnabled ? `${formatBp(defaultOffsiteAdsRate(form.offsiteThresholdReached))} enabled` : "off", section: "inputs" },
      { label: "Etsy Ads + promo spend", value: formatMoney(parsed.advertisingSpend, currency), section: "inputs" },
      { label: "Listing fees allocated", value: formatMoney(parsed.listingFeePerOrder, currency), section: "inputs" },
    ];
    const results: ReportRow[] = fees && profit
      ? [
          { label: "Total order revenue", value: formatMoney(profit.revenueMinor, currency), section: "results" },
          { label: "Total Etsy fees", value: formatMoney(profit.totalFeesMinor, currency), section: "results" },
          ...fees.lines.map((l) => ({ label: `  ${l.label}`, value: formatMoney(l.amountMinor, currency), section: "results" as const })),
          { label: "Estimated seller proceeds", value: formatMoney(profit.proceedsMinor, currency), section: "results" },
          { label: "Total expenses", value: formatMoney(profit.totalExpensesMinor, currency), section: "results" },
          { label: "Estimated net profit", value: formatMoney(profit.netProfitMinor, currency), section: "results" },
          { label: "Profit margin", value: formatPercent(profit.marginPercent), section: "results" },
          { label: "Profit per item", value: formatMoney(profit.profitPerItemMinor, currency), section: "results" },
        ]
      : [];
    return {
      calculator: "profit",
      calculatorName: "Etsy Profit Calculator",
      currency,
      generatedAt: now.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }),
      feeDataVersion: ETSY_FEES_VERSION,
      inputs,
      results,
      disclaimer: CALCULATOR_DISCLAIMER,
    };
  }

  const printed = new Date().toLocaleDateString("en-US", { dateStyle: "long" });

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-8 xl:gap-10" id="profit-calculator">
      {/* ------------------------------------------------ inputs */}
      <form
        className="no-print space-y-4 lg:col-span-7"
        onFocusCapture={handleFirstInteraction}
        onSubmit={(e) => e.preventDefault()}
        aria-label="Etsy profit calculator inputs"
      >
        <ExampleBanner>
          You&apos;re looking at example values — a $25.00 handmade order with US shipping. Replace every field with
          your own numbers; results update instantly and are saved in your browser.
        </ExampleBanner>

        <Card>
          <CardHeader>
            <CardTitle>Product information</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <MoneyField
              id="price"
              label="Product selling price"
              perUnit="per item"
              currency={currency}
              value={form.price}
              onChange={update("price")}
              error={parsed.errors.price}
              hint="What one buyer pays for one item, before shipping."
            />
            <NumberField
              id="qty"
              label="Quantity sold"
              perUnit="items in this order"
              value={form.qty}
              onChange={update("qty")}
              error={parsed.errors.qty}
              hint="Multi-item orders pay the flat processing fee only once."
            />
            <SegmentedField
              label="Product type"
              value={form.productType}
              onChange={(v) => update("productType")(v)}
              options={[
                { value: "physical", label: "Physical" },
                { value: "digital", label: "Digital" },
              ]}
              className="col-span-2 sm:col-span-1"
            />
            <MoneyField id="productCost" label="Product cost" perUnit="per item" currency={currency} value={form.productCost} onChange={update("productCost")} error={parsed.errors.productCost} hint="What you pay for a finished product (leave 0 if you make items yourself — use material cost instead)." />
            <MoneyField id="materials" label="Material cost" perUnit="per item" currency={currency} value={form.materials} onChange={update("materials")} error={parsed.errors.materials} hint="Raw materials for one item." />
            <MoneyField id="packaging" label="Packaging cost" perUnit="per order" currency={currency} value={form.packaging} onChange={update("packaging")} error={parsed.errors.packaging} hint="Box, mailer, tape, thank-you card." />
            <MoneyField id="otherExpenses" label="Other expenses" perUnit="per order" currency={currency} value={form.otherExpenses} onChange={update("otherExpenses")} error={parsed.errors.otherExpenses} hint="Inserts, labels, tool wear — anything else per order." />
          </CardContent>
        </Card>

        {parsed.physical ? (
          <Card>
            <CardHeader>
              <CardTitle>Shipping &amp; labor</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <MoneyField id="shippingCharged" label="Shipping charged to buyer" perUnit="per order" currency={currency} value={form.shippingCharged} onChange={update("shippingCharged")} error={parsed.errors.shippingCharged} hint="What the buyer pays you for shipping. Etsy fees apply to this amount." />
              <MoneyField id="shippingActual" label="Actual shipping expense" perUnit="per order" currency={currency} value={form.shippingActual} onChange={update("shippingActual")} error={parsed.errors.shippingActual} hint="What you actually pay for postage." />
              <NumberField id="laborMinutes" label="Labor time" perUnit="minutes per item" value={form.laborMinutes} onChange={update("laborMinutes")} error={parsed.errors.laborMinutes} hint="Making, packing and admin time for one item." />
              <MoneyField id="hourlyRate" label="Hourly labor rate" currency={currency} value={form.hourlyRate} onChange={update("hourlyRate")} error={parsed.errors.hourlyRate} hint="What an hour of your work should earn." />
            </CardContent>
          </Card>
        ) : null}

        <Card>
          <CardHeader>
            <CardTitle>Etsy account &amp; fees</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <SelectField
              id="country"
              label="Bank-account country"
              value={form.countryCode}
              onChange={handleCountryChange}
              options={countryOptions}
              hint="Etsy's payment processing rate follows your bank account, not your buyer."
              className="col-span-2"
            />
            <SelectField id="listingCurrency" label="Listing / order currency" value={form.listingCurrency} onChange={(v) => { handleFirstInteraction(); const code = v as CurrencyCode; setForm((f) => ({ ...f, listingCurrency: code })); }} options={currencyOptions} hint="The currency buyers pay in — results are reported in this currency." />
            <SelectField id="paymentsCurrency" label="Payment account currency" value={form.paymentsCurrency} onChange={(v) => { handleFirstInteraction(); const code = v as CurrencyCode; setForm((f) => ({ ...f, paymentsCurrency: code })); }} options={currencyOptions} hint="Usually set automatically from your country." />
            <div className="col-span-2 space-y-3 rounded-xl border border-line bg-background p-4">
              <Toggle id="conversion" label="Currency conversion fee (2.5%)" checked={form.conversionEnabled} onChange={(v) => update("conversionEnabled")(v)} hint="Etsy charges 2.5% when an order must be converted to your account currency." />
              <div className="border-t border-line pt-3">
                <Toggle id="vatFees" label="VAT on seller fees" checked={form.vatOnFeesEnabled} onChange={(v) => update("vatOnFeesEnabled")(v)} hint="Some countries charge VAT on Etsy's fees (not on your sales)." />
                {form.vatOnFeesEnabled ? (
                  <PercentField id="vatRate" label="VAT rate on fees" value={form.vatRate} onChange={update("vatRate")} error={parsed.errors.vatRate} className="mt-3" hint="e.g. 20 for 20%." />
                ) : null}
              </div>
              <div className="border-t border-line pt-3">
                <Toggle id="manualProcessing" label="Manual processing rate" checked={form.manualProcessingEnabled} onChange={(v) => update("manualProcessingEnabled")(v)} hint="Override the built-in country rate with the exact rate from your Etsy account." />
                {form.manualProcessingEnabled ? (
                  <div className="mt-3 grid grid-cols-2 gap-4">
                    <PercentField id="manualRate" label="Processing rate" value={form.manualProcessingRate} onChange={update("manualProcessingRate")} error={parsed.errors.manualProcessingRate} hint="Percentage part, e.g. 4." />
                    <MoneyField id="manualFlat" label="Flat fee" perUnit="per order" currency={currency} value={form.manualProcessingFlat} onChange={update("manualProcessingFlat")} error={parsed.errors.manualProcessingFlat} hint="Fixed part in your reporting currency." />
                  </div>
                ) : null}
              </div>
              <div className="border-t border-line pt-3">
                <MoneyField id="otherFees" label="Other seller fees" perUnit="per order" currency={currency} value={form.otherFees} onChange={update("otherFees")} error={parsed.errors.otherFees} hint="Etsy Plus, Pattern, deposit fees — anything else Etsy charges." />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Advertising &amp; listing information</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-3 rounded-xl border border-line bg-background p-4">
              <Toggle id="offsiteAds" label="Order attributed to Offsite Ads" checked={form.offsiteAdsEnabled} onChange={(v) => update("offsiteAdsEnabled")(v)} hint="Etsy charges 15% of the order total (12% above US$10k annual sales), capped at US$100 per order." />
              {form.offsiteAdsEnabled ? (
                <Toggle id="offsiteThreshold" label="Reached US$10,000 in sales (past 365 days)" checked={form.offsiteThresholdReached} onChange={(v) => update("offsiteThresholdReached")(v)} hint={`Applies the discounted ${formatBp(1200)} rate instead of ${formatBp(1500)}.`} />
              ) : null}
            </div>
            <MoneyField id="etsyAdsSpend" label="Etsy Ads spending" perUnit="per order" currency={currency} value={form.etsyAdsSpend} onChange={update("etsyAdsSpend")} error={parsed.errors.etsyAdsSpend} hint="Your average Etsy Ads cost per order. Enter your monthly budget ÷ orders." />
            <MoneyField id="otherPromo" label="Other promotional expenses" perUnit="per order" currency={currency} value={form.otherPromo} onChange={update("otherPromo")} error={parsed.errors.otherPromo} hint="Social ads, influencer samples, promo cards." />
            <MoneyField id="listingFee" label="Listing fee" perUnit="per listing" currency={currency} value={form.listingFee} onChange={update("listingFee")} error={parsed.errors.listingFee} hint="Etsy charges US$0.20 per listing (4 months). Enter the equivalent you're charged." />
            <NumberField id="renewalQuantity" label="Renewal quantity" perUnit="extra fees" value={form.renewalQuantity} onChange={update("renewalQuantity")} error={parsed.errors.renewalQuantity} hint="Extra listing fees for renewals or additional quantities sold." />
            <NumberField id="ordersPerListing" label="Orders sharing this listing" perUnit="orders" value={form.ordersPerListing} onChange={update("ordersPerListing")} error={parsed.errors.ordersPerListing} hint="1 counts the whole listing fee against this order. Use 5 if the same listing usually brings 5 orders." />
          </CardContent>
        </Card>
      </form>

      {/* ------------------------------------------------ results */}
      <div className="lg:col-span-5">
        <div className="space-y-4 lg:sticky lg:top-24" id="results">
          <div className="print-only">
            <p className="text-lg font-bold">EtsyCalc — Etsy Profit Calculator</p>
            <p className="text-xs text-ink-faint">Generated {printed} · Fee dataset v{ETSY_FEES_VERSION}</p>
          </div>

          {!fees || !profit ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-sm font-semibold text-ink">
                  {computed.error ? computed.error : "Enter a product price to see your estimated profit."}
                </p>
                <p className="mt-2 text-xs text-ink-faint">
                  {computed.error ? "Adjust the highlighted fields and the results will return." : "Results update instantly as you type — nothing is sent to a server."}
                </p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Results
                  <span className="inline-flex items-center rounded-md bg-background px-2 py-0.5 text-xs font-semibold text-ink-soft">
                    {getCurrency(currency).symbol} {currency}
                  </span>
                  {hydrated ? (
                    <InfoTip
                      label="saved results"
                      text="Your inputs are saved in this browser (localStorage) — no account needed and nothing leaves your device."
                    />
                  ) : null}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {errorCount > 0 ? (
                  <p role="status" className="flex items-center gap-2 rounded-lg bg-danger-soft px-3 py-2 text-xs font-medium text-danger">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden />
                    {errorCount} field{errorCount > 1 ? "s" : ""} need{errorCount > 1 ? "" : "s"} attention — the estimate uses the last valid values.
                  </p>
                ) : null}

                <ResultsGrid>
                  <StatCard label="Total order revenue" value={formatMoney(profit.revenueMinor, currency)} tone="neutral" emphasis hint={`${parsed.qty} × ${formatMoney(parsed.price, currency)} + shipping`} />
                  <StatCard label="Etsy listing fees" value={formatMoney(feeByKind("listing"), currency)} />
                  <StatCard label="Transaction fees" value={formatMoney(feeByKind("transaction"), currency)} />
                  <StatCard label="Payment processing fees" value={formatMoney(feeByKind("processing"), currency)} />
                  <StatCard label="Offsite Ads fees" value={formatMoney(feeByKind("offsite-ads"), currency)} hint={form.offsiteAdsEnabled ? undefined : "Offsite Ads off"} />
                  <StatCard label="Currency conversion fees" value={formatMoney(feeByKind("currency-conversion"), currency)} hint={form.conversionEnabled ? undefined : "Not applied"} />
                  <StatCard label="Other seller fees" value={formatMoney(sumMinor([feeByKind("regulatory"), feeByKind("vat-on-fees"), feeByKind("other")]), currency)} hint="Regulatory Operating Fee, VAT on fees and anything manual" />
                  <StatCard label="Product expenses" value={formatMoney(profit.productCostsMinor, currency)} hint="Product, materials and packaging" />
                  <StatCard label="Labor expenses" value={formatMoney(profit.laborMinor, currency)} />
                  <StatCard label="Shipping expenses" value={formatMoney(profit.shippingCostMinor, currency)} hint={parsed.physical ? `Charged to buyer: ${formatMoney(parsed.shippingCharged, currency)}` : "Digital — no shipping"} />
                  <StatCard label="Advertising expenses" value={formatMoney(profit.advertisingMinor, currency)} hint="Etsy Ads + other promo" />
                  <StatCard label="Total expenses" value={formatMoney(profit.totalExpensesMinor, currency)} hint={`${formatPercent(profit.expensePercent)} of revenue`} />
                  <StatCard label="Estimated net profit" value={formatMoney(profit.netProfitMinor, currency)} tone={profit.isProfitable ? "positive" : "negative"} emphasis />
                  <StatCard label="Profit margin" value={formatPercent(profit.marginPercent)} tone={profit.isProfitable ? "positive" : "negative"} />
                  <StatCard label="Profit per item" value={formatMoney(profit.profitPerItemMinor, currency)} />
                  <StatCard label="Estimated seller proceeds" value={formatMoney(profit.proceedsMinor, currency)} hint="Revenue minus Etsy fees — before your costs" />
                </ResultsGrid>

                <Button variant="outline" className="w-full" onClick={() => setBreakdownOpen(true)}>
                  <ScrollText aria-hidden />
                  Open full breakdown sheet
                </Button>

                {profit.netProfitMinor <= 0n ? <LossBanner revenue={profit.revenueMinor} currency={currency} /> : <KeptPer100 sentence={keptPer100Sentence(profit.netProfitMinor, profit.revenueMinor, currency)} />}

                <BreakdownDonut slices={donutSlices} currency={currency} ariaLabel={`Where the money goes for a ${formatMoney(profit.revenueMinor, currency)} order`} />

                <FeeBreakdownList lines={fees.lines} currency={currency} />

                <WarningsList warnings={computed.warnings} />

                <CalculatorActions calculator="profit" payload={buildPayload} onReset={() => setForm(DEFAULTS)} />

                <Disclaimer text={CALCULATOR_DISCLAIMER} />
              </CardContent>
            </Card>
          )}

          {breakdownResult ? (
            <BreakdownSheet
              open={breakdownOpen}
              onOpenChange={setBreakdownOpen}
              currency={currency}
              orderLabel={`Live estimate for ${parsed.qty} × ${formatMoney(parsed.price, currency)} — values follow the calculator as you edit.`}
              sections={breakdownSections}
              result={breakdownResult}
              disclaimer={CALCULATOR_DISCLAIMER}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
