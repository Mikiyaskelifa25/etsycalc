"use client";

import { getCurrency, type CurrencyCode } from "@/config/currencies";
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
  FeeBreakdownList,
  LossBanner,
  ResultsGrid,
  StatCard,
  WarningsList,
  type StatCardProps,
} from "@/components/calculator-results/results";
import {
  MoneyField,
  NumberField,
  PercentField,
  SegmentedField,
  SelectField,
} from "@/components/calculators/fields";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Toggle } from "@/components/ui/toggle";
import { trackEvent } from "@/lib/analytics/gtag";
import {
  calculateAmazonProfit,
  calculateEbayProfit,
  calculateShopifyProfit,
  parseMoneyField,
  parsePercentField,
  parseQuantity,
} from "@/lib/calculators";
import { usePersistentState } from "@/lib/hooks/use-persistent-state";
import { formatMoney, formatPercent } from "@/lib/money";
import { CALCULATOR_DISCLAIMER } from "@/lib/seo/schema";
import type { ReportPayload, ReportRow } from "@/types/calculator";
import type { MarketplaceResult } from "@/types/marketplace";
import { AlertTriangle } from "lucide-react";
import { useMemo } from "react";

export type MarketplaceProfitType = "amazon" | "ebay" | "shopify";

interface MarketplaceForm {
  region: MarketplaceRegion;
  price: string;
  quantity: string;
  shippingCharged: string;
  productCost: string;
  shippingCost: string;
  packaging: string;
  advertising: string;
  otherExpenses: string;
  otherFees: string;
  targetMargin: string;
  fulfillment: "fba" | "fbm";
  referralRate: string;
  referralMin: string;
  fulfillmentFee: string;
  storageFee: string;
  inboundShipping: string;
  fixedMonthly: string;
  finalValueRate: string;
  perOrderFee: string;
  promotedEnabled: boolean;
  promotedRate: string;
  storeSubscription: string;
  ordersPerMonth: string;
  plan: ShopifyPlanId;
  paymentProvider: ShopifyPaymentProvider;
  paymentRate: string;
  paymentFlat: string;
  thirdPartyRate: string;
  monthlySubscription: string;
  monthlyOrders: string;
  otherFixedMonthly: string;
}

function regionFeeFields(type: MarketplaceProfitType, region: MarketplaceRegion): Partial<MarketplaceForm> {
  const config = getMarketplaceRegion(region);
  if (type === "amazon") {
    return {
      referralRate: String(config.amazon.referralFeeBp / 100),
      fulfillmentFee: minorToInput(config.amazon.fulfillmentFeeMinor),
      storageFee: minorToInput(config.amazon.storageFeePerUnitMinor),
    };
  }
  if (type === "ebay") {
    return {
      finalValueRate: String(config.ebay.finalValueFeeBp / 100),
      perOrderFee: minorToInput(config.ebay.perOrderFeeMinor),
      storeSubscription: minorToInput(config.ebay.storeSubscriptionMonthlyMinor),
    };
  }
  const plan = config.shopify.basic;
  return {
    plan: "basic",
    paymentRate: String(plan.paymentPercentBp / 100),
    paymentFlat: minorToInput(plan.paymentFlatMinor),
    thirdPartyRate: String(plan.thirdPartyFeeBp / 100),
    monthlySubscription: minorToInput(plan.monthlySubscriptionMinor),
  };
}

function makeDefaults(type: MarketplaceProfitType, phase: string, region: MarketplaceRegion): MarketplaceForm {
  const common = {
    region,
    price: "29.99",
    quantity: "1",
    shippingCharged: "0",
    productCost: "8.00",
    shippingCost: "0",
    packaging: "0.50",
    advertising: "2.00",
    otherExpenses: "0",
    otherFees: "0",
    targetMargin: "20",
    fulfillment: "fba" as const,
    referralRate: "15",
    referralMin: "0.30",
    fulfillmentFee: "5.00",
    storageFee: "0.50",
    inboundShipping: "1.00",
    fixedMonthly: "0",
    finalValueRate: "13.25",
    perOrderFee: "0.30",
    promotedEnabled: false,
    promotedRate: "5",
    storeSubscription: "0",
    ordersPerMonth: "20",
    plan: "basic" as ShopifyPlanId,
    paymentProvider: "shopify-payments" as ShopifyPaymentProvider,
    paymentRate: "2.9",
    paymentFlat: "0.30",
    thirdPartyRate: "2",
    monthlySubscription: "39.00",
    monthlyOrders: "50",
    otherFixedMonthly: "10.00",
  };
  const base: MarketplaceForm = { ...common, ...regionFeeFields(type, region) };

  if (type === "amazon") {
    if (phase === "fbm-profit") return { ...base, fulfillment: "fbm", shippingCost: "4.50" };
    return base;
  }
  if (type === "ebay") {
    return {
      ...base,
      price: "50.00",
      shippingCharged: "5.00",
      shippingCost: "6.00",
      productCost: "20.00",
      packaging: "1.00",
      promotedEnabled: phase === "promoted-listings" || phase === "promoted",
      targetMargin: "15",
    };
  }
  return {
    ...base,
    price: "40.00",
    shippingCharged: "0",
    shippingCost: "7.00",
    productCost: "12.00",
    packaging: "1.00",
    advertising: "3.00",
    targetMargin: "20",
  };
}

function minorToInput(amount: bigint): string {
  return (Number(amount) / 100).toFixed(2);
}

export function MarketplaceProfitCalculator({
  marketplace,
  phase,
}: {
  marketplace: MarketplaceProfitType;
  phase: string;
}) {
  const defaults = useMemo(() => makeDefaults(marketplace, phase, "US"), [marketplace, phase]);
  const storageKey = `etsycalc:${marketplace}-${phase}:v1`;
  const [form, setForm, hydrated] = usePersistentState<MarketplaceForm>(storageKey, defaults);

  const currency = getMarketplaceRegion(form.region).currency;

  function update<K extends keyof MarketplaceForm>(key: K) {
    return (value: MarketplaceForm[K]) => setForm((current) => ({ ...current, [key]: value }));
  }

  function changeRegion(code: string) {
    const region = code as MarketplaceRegion;
    setForm((current) => ({ ...current, region, ...regionFeeFields(marketplace, region) }));
  }

  function changePlan(plan: ShopifyPlanId) {
    const planConfig = getMarketplaceRegion(form.region).shopify[plan];
    setForm((current) => ({
      ...current,
      plan,
      paymentRate: String(planConfig.paymentPercentBp / 100),
      paymentFlat: minorToInput(planConfig.paymentFlatMinor),
      thirdPartyRate: String(planConfig.thirdPartyFeeBp / 100),
      monthlySubscription: minorToInput(planConfig.monthlySubscriptionMinor),
    }));
  }

  const parsed = useMemo(() => {
    const errors: Record<string, string> = {};
    const read = <T,>(key: string, field: { value: T; error: string | null }): T => {
      if (field.error) errors[key] = field.error;
      return field.value;
    };

    const price = read("price", parseMoneyField(form.price, currency, { label: "Selling price" }));
    const quantity = read("quantity", parseQuantity(form.quantity));
    const shippingCharged = read("shippingCharged", parseMoneyField(form.shippingCharged, currency, { label: "Shipping charged" }));
    const productCost = read("productCost", parseMoneyField(form.productCost, currency, { label: "Product cost" }));
    const shippingCost = read("shippingCost", parseMoneyField(form.shippingCost, currency, { label: "Shipping cost" }));
    const packaging = read("packaging", parseMoneyField(form.packaging, currency, { label: "Packaging" }));
    const advertising = read("advertising", parseMoneyField(form.advertising, currency, { label: "Advertising" }));
    const otherExpenses = read("otherExpenses", parseMoneyField(form.otherExpenses, currency, { label: "Other expenses" }));
    const otherFees = read("otherFees", parseMoneyField(form.otherFees, currency, { label: "Other fees" }));
    const targetMargin = read("targetMargin", parsePercentField(form.targetMargin, { label: "Target margin" }));
    const referralRate = read("referralRate", parsePercentField(form.referralRate, { label: "Referral fee rate" }));
    const referralMin = read("referralMin", parseMoneyField(form.referralMin, currency, { label: "Referral minimum" }));
    const fulfillmentFee = read("fulfillmentFee", parseMoneyField(form.fulfillmentFee, currency, { label: "Fulfilment fee" }));
    const storageFee = read("storageFee", parseMoneyField(form.storageFee, currency, { label: "Storage fee" }));
    const inboundShipping = read("inboundShipping", parseMoneyField(form.inboundShipping, currency, { label: "Inbound shipping" }));
    const fixedMonthly = read("fixedMonthly", parseMoneyField(form.fixedMonthly, currency, { label: "Fixed monthly cost" }));
    const finalValueRate = read("finalValueRate", parsePercentField(form.finalValueRate, { label: "Final value fee rate" }));
    const perOrderFee = read("perOrderFee", parseMoneyField(form.perOrderFee, currency, { label: "Per-order fee" }));
    const promotedRate = read("promotedRate", parsePercentField(form.promotedRate, { label: "Promoted Listings rate" }));
    const storeSubscription = read("storeSubscription", parseMoneyField(form.storeSubscription, currency, { label: "Store subscription" }));
    const ordersPerMonth = read("ordersPerMonth", parseQuantity(form.ordersPerMonth, "Orders per month"));
    const paymentRate = read("paymentRate", parsePercentField(form.paymentRate, { label: "Payment processing rate" }));
    const paymentFlat = read("paymentFlat", parseMoneyField(form.paymentFlat, currency, { label: "Payment flat fee" }));
    const thirdPartyRate = read("thirdPartyRate", parsePercentField(form.thirdPartyRate, { label: "Third-party fee rate" }));
    const monthlySubscription = read("monthlySubscription", parseMoneyField(form.monthlySubscription, currency, { label: "Monthly subscription" }));
    const monthlyOrders = read("monthlyOrders", parseQuantity(form.monthlyOrders, "Monthly orders"));
    const otherFixedMonthly = read("otherFixedMonthly", parseMoneyField(form.otherFixedMonthly, currency, { label: "Other fixed monthly cost" }));

    return {
      errors,
      price,
      quantity,
      shippingCharged,
      productCost,
      shippingCost,
      packaging,
      advertising,
      otherExpenses,
      otherFees,
      targetMargin,
      referralRate,
      referralMin,
      fulfillmentFee,
      storageFee,
      inboundShipping,
      fixedMonthly,
      finalValueRate,
      perOrderFee,
      promotedRate,
      storeSubscription,
      ordersPerMonth,
      paymentRate,
      paymentFlat,
      thirdPartyRate,
      monthlySubscription,
      monthlyOrders,
      otherFixedMonthly,
    };
  }, [form, currency]);

  const computed = useMemo(() => {
    if (parsed.price <= 0n) {
      return { result: null as MarketplaceResult | null, error: null as string | null };
    }
    try {
      if (marketplace === "amazon") {
        return {
          result: calculateAmazonProfit({
            region: form.region,
            currency,
            fulfillment: form.fulfillment,
            sellingPriceMinor: parsed.price,
            shippingChargedMinor: parsed.shippingCharged,
            quantity: parsed.quantity,
            productCostMinor: parsed.productCost,
            inboundShippingMinor: parsed.inboundShipping,
            packagingMinor: parsed.packaging,
            actualShippingMinor: parsed.shippingCost,
            referralFeeBp: parsed.referralRate,
            referralFeeMinMinor: parsed.referralMin,
            fulfillmentFeePerUnitMinor: parsed.fulfillmentFee,
            storageFeePerUnitMinor: parsed.storageFee,
            advertisingMinor: parsed.advertising,
            otherExpensesMinor: parsed.otherExpenses,
            otherAmazonFeesMinor: parsed.otherFees,
            fixedMonthlyCostMinor: parsed.fixedMonthly,
            targetMarginPercent: parsed.targetMargin / 100,
          }),
          error: null,
        };
      }
      if (marketplace === "ebay") {
        return {
          result: calculateEbayProfit({
            region: form.region,
            currency,
            sellingPriceMinor: parsed.price,
            shippingChargedMinor: parsed.shippingCharged,
            quantity: parsed.quantity,
            itemCostMinor: parsed.productCost,
            shippingCostMinor: parsed.shippingCost,
            packagingMinor: parsed.packaging,
            advertisingMinor: parsed.advertising,
            otherExpensesMinor: parsed.otherExpenses,
            otherFeesMinor: parsed.otherFees,
            finalValueFeeBp: parsed.finalValueRate,
            perOrderFeeMinor: parsed.perOrderFee,
            promotedEnabled: form.promotedEnabled,
            promotedRateBp: parsed.promotedRate,
            storeSubscriptionMonthlyMinor: parsed.storeSubscription,
            ordersPerMonth: parsed.ordersPerMonth,
            targetMarginPercent: parsed.targetMargin / 100,
          }),
          error: null,
        };
      }
      return {
        result: calculateShopifyProfit({
          region: form.region,
          currency,
          plan: form.plan,
          paymentProvider: form.paymentProvider,
          sellingPriceMinor: parsed.price,
          shippingChargedMinor: parsed.shippingCharged,
          quantity: parsed.quantity,
          productCostMinor: parsed.productCost,
          shippingCostMinor: parsed.shippingCost,
          packagingMinor: parsed.packaging,
          advertisingMinor: parsed.advertising,
          otherExpensesMinor: parsed.otherExpenses,
          paymentPercentBp: parsed.paymentRate,
          paymentFlatMinor: parsed.paymentFlat,
          thirdPartyFeeBp: parsed.thirdPartyRate,
          monthlySubscriptionMinor: parsed.monthlySubscription,
          monthlyOrders: parsed.monthlyOrders,
          otherFixedMonthlyMinor: parsed.otherFixedMonthly,
          otherFeesMinor: parsed.otherFees,
          targetMarginPercent: parsed.targetMargin / 100,
        }),
        error: null,
      };
    } catch (error) {
      return {
        result: null,
        error: error instanceof Error ? error.message : "Something went wrong with these inputs.",
      };
    }
  }, [marketplace, form, currency, parsed]);

  const result = computed.result;
  const errorCount = Object.keys(parsed.errors).length;
  const feeSources =
    marketplace === "amazon"
      ? [
          { label: "Amazon referral & fulfilment fees", href: MARKETPLACE_FEE_SOURCES.amazonReferral },
          { label: "Amazon storage fees", href: MARKETPLACE_FEE_SOURCES.amazonStorage },
          { label: "Amazon Revenue Calculator", href: MARKETPLACE_FEE_SOURCES.amazonRevenueCalculator },
        ]
      : marketplace === "ebay"
        ? [
            { label: "eBay seller fees", href: MARKETPLACE_FEE_SOURCES.ebaySellerFees },
            { label: "Promoted Listings", href: MARKETPLACE_FEE_SOURCES.ebayPromoted },
          ]
        : [
            { label: "Shopify plans", href: MARKETPLACE_FEE_SOURCES.shopifyPricing },
            { label: "Shopify Payments", href: MARKETPLACE_FEE_SOURCES.shopifyPayments },
            { label: "Transaction fees", href: MARKETPLACE_FEE_SOURCES.shopifyTransactionFees },
          ];

  function buildPayload(): ReportPayload {
    const inputs: ReportRow[] = [
      { label: "Marketplace", value: marketplaceLabel(marketplace), section: "inputs" },
      { label: "Region", value: getMarketplaceRegion(form.region).label, section: "inputs" },
      { label: "Selling price", value: formatMoney(parsed.price, currency), section: "inputs" },
      { label: "Quantity", value: String(parsed.quantity), section: "inputs" },
      { label: "Shipping charged", value: formatMoney(parsed.shippingCharged, currency), section: "inputs" },
      { label: "Product cost", value: formatMoney(parsed.productCost, currency), section: "inputs" },
      { label: "Shipping cost", value: formatMoney(parsed.shippingCost, currency), section: "inputs" },
      { label: "Packaging", value: formatMoney(parsed.packaging, currency), section: "inputs" },
      { label: "Advertising", value: formatMoney(parsed.advertising, currency), section: "inputs" },
      { label: "Other expenses", value: formatMoney(parsed.otherExpenses, currency), section: "inputs" },
      { label: "Other marketplace fees", value: formatMoney(parsed.otherFees, currency), section: "inputs" },
      { label: "Target margin", value: formatPercent(parsed.targetMargin / 100), section: "inputs" },
    ];
    const results: ReportRow[] = result
      ? [
          { label: "Revenue", value: formatMoney(result.revenueMinor, currency), section: "results" },
          { label: "Marketplace fees", value: formatMoney(result.totalFeesMinor, currency), section: "results" },
          { label: "Total expenses", value: formatMoney(result.totalExpensesMinor, currency), section: "results" },
          { label: "Net profit", value: formatMoney(result.netProfitMinor, currency), section: "results" },
          { label: "Margin", value: formatPercent(result.marginPercent), section: "results" },
          { label: "ROI", value: formatPercent(result.roiPercent), section: "results" },
          { label: "Break-even price", value: result.breakEvenPriceMinor === null ? "—" : formatMoney(result.breakEvenPriceMinor, currency), section: "results" },
          { label: "Recommended price", value: result.recommendedPriceMinor === null ? "—" : formatMoney(result.recommendedPriceMinor, currency), section: "results" },
          ...result.feeLines.map((line) => ({ label: `  ${line.label}`, value: formatMoney(line.amountMinor, currency), section: "results" as const })),
        ]
      : [];
    return {
      calculator: marketplace,
      calculatorName: `${marketplaceLabel(marketplace)} ${phaseTitle(phase)}`,
      currency,
      generatedAt: new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }),
      feeDataVersion: MARKETPLACE_DEFAULTS_VERSION,
      inputs,
      results,
      disclaimer: CALCULATOR_DISCLAIMER,
    };
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-8 xl:gap-10" id={`${marketplace}-calculator`}>
      <form
        className="no-print space-y-4 lg:col-span-7"
        onSubmit={(event) => event.preventDefault()}
        onFocusCapture={() => trackEvent("calculator_used", { calculator: marketplace })}
        aria-label={`${marketplaceLabel(marketplace)} calculator inputs`}
      >
        <ExampleBanner>
          <span className="block">
            Example inputs are pre-filled — replace them with your own numbers. {MARKETPLACE_DEFAULTS_NOTICE}
          </span>
          <span className="mt-1 block font-normal">
            Prepared {MARKETPLACE_DEFAULTS_PREPARED}. Official sources:{" "}
            {feeSources.map((source, index) => (
              <span key={source.href}>
                {index > 0 ? " · " : ""}
                <a className="underline underline-offset-2" href={source.href} target="_blank" rel="noopener noreferrer">
                  {source.label}
                </a>
              </span>
            ))}
          </span>
        </ExampleBanner>

        <Card>
          <CardHeader>
            <CardTitle>Order economics</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <SelectField
              id="region"
              label="Seller region"
              value={form.region}
              onChange={changeRegion}
              options={MARKETPLACE_REGION_LIST.map((region) => ({ value: region.code, label: region.label }))}
              hint="Currency follows the marketplace region. Fees still depend on your exact category and account."
              className="col-span-2"
            />
            <MoneyField id="price" label="Selling price" perUnit="per item" currency={currency} value={form.price} onChange={update("price")} error={parsed.errors.price} hint="Before marketplace fees and shipping." />
            <NumberField id="quantity" label="Quantity" perUnit="items per order" value={form.quantity} onChange={update("quantity")} error={parsed.errors.quantity} />
            <MoneyField id="shippingCharged" label="Shipping charged" perUnit="per order" currency={currency} value={form.shippingCharged} onChange={update("shippingCharged")} error={parsed.errors.shippingCharged} hint="What the buyer pays you for shipping." />
            <PercentField id="targetMargin" label="Target profit margin" value={form.targetMargin} onChange={update("targetMargin")} error={parsed.errors.targetMargin} hint="Used for the recommended price. Net profit ÷ revenue." />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Your costs</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <MoneyField id="productCost" label="Product cost" perUnit="per item" currency={currency} value={form.productCost} onChange={update("productCost")} error={parsed.errors.productCost} />
            <MoneyField id="packaging" label="Packaging" perUnit="per order" currency={currency} value={form.packaging} onChange={update("packaging")} error={parsed.errors.packaging} />
            <MoneyField id="shippingCost" label="Actual shipping cost" perUnit="per order" currency={currency} value={form.shippingCost} onChange={update("shippingCost")} error={parsed.errors.shippingCost} hint="What you pay the carrier." />
            <MoneyField id="advertising" label="Advertising" perUnit="per order" currency={currency} value={form.advertising} onChange={update("advertising")} error={parsed.errors.advertising} />
            <MoneyField id="otherExpenses" label="Other expenses" perUnit="per order" currency={currency} value={form.otherExpenses} onChange={update("otherExpenses")} error={parsed.errors.otherExpenses} />
            <MoneyField id="otherFees" label="Other marketplace fees" perUnit="per order" currency={currency} value={form.otherFees} onChange={update("otherFees")} error={parsed.errors.otherFees} hint="Optional closing, insertion or manual fees." />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{marketplaceLabel(marketplace)} fee assumptions</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            {marketplace === "amazon" ? (
              <>
                <SegmentedField
                  label="Fulfilment method"
                  value={form.fulfillment}
                  onChange={(value) => update("fulfillment")(value)}
                  options={[
                    { value: "fba", label: "FBA" },
                    { value: "fbm", label: "FBM" },
                  ]}
                  className="col-span-2"
                />
                <PercentField id="referralRate" label="Referral fee rate" value={form.referralRate} onChange={update("referralRate")} error={parsed.errors.referralRate} hint="Set your category's commission." />
                <MoneyField id="referralMin" label="Referral minimum" perUnit="per order" currency={currency} value={form.referralMin} onChange={update("referralMin")} error={parsed.errors.referralMin} hint="Use 0 if your category has no minimum." />
                {form.fulfillment === "fba" ? (
                  <>
                    <MoneyField id="fulfillmentFee" label="FBA fulfilment fee" perUnit="per unit" currency={currency} value={form.fulfillmentFee} onChange={update("fulfillmentFee")} error={parsed.errors.fulfillmentFee} hint="Use the exact size/weight fee from Amazon." />
                    <MoneyField id="storageFee" label="Storage allocation" perUnit="per unit" currency={currency} value={form.storageFee} onChange={update("storageFee")} error={parsed.errors.storageFee} hint="Monthly storage spread across units." />
                    <MoneyField id="inboundShipping" label="Inbound shipping" perUnit="per unit" currency={currency} value={form.inboundShipping} onChange={update("inboundShipping")} error={parsed.errors.inboundShipping} hint="Cost to send inventory to Amazon." />
                  </>
                ) : null}
                <MoneyField id="fixedMonthly" label="Fixed monthly costs" perUnit="month" currency={currency} value={form.fixedMonthly} onChange={update("fixedMonthly")} error={parsed.errors.fixedMonthly} hint="Optional. Used to estimate break-even units." />
              </>
            ) : marketplace === "ebay" ? (
              <>
                <PercentField id="finalValueRate" label="Final value fee" value={form.finalValueRate} onChange={update("finalValueRate")} error={parsed.errors.finalValueRate} hint="Category and seller-level dependent." />
                <MoneyField id="perOrderFee" label="Per-order fee" perUnit="per order" currency={currency} value={form.perOrderFee} onChange={update("perOrderFee")} error={parsed.errors.perOrderFee} />
                <div className="col-span-2 space-y-3 rounded-xl border border-line bg-background p-4">
                  <Toggle id="promoted" label="Promoted Listings" checked={form.promotedEnabled} onChange={update("promotedEnabled")} hint="Applies your ad rate to attributed sales." />
                  {form.promotedEnabled ? (
                    <PercentField id="promotedRate" label="Ad rate" value={form.promotedRate} onChange={update("promotedRate")} error={parsed.errors.promotedRate} />
                  ) : null}
                </div>
                <MoneyField id="storeSubscription" label="Store subscription" perUnit="month" currency={currency} value={form.storeSubscription} onChange={update("storeSubscription")} error={parsed.errors.storeSubscription} hint="Leave 0 if you do not have an eBay Store." />
                <NumberField id="ordersPerMonth" label="Orders per month" perUnit="orders" value={form.ordersPerMonth} onChange={update("ordersPerMonth")} error={parsed.errors.ordersPerMonth} hint="Used to spread the store subscription per order." />
              </>
            ) : (
              <>
                <SelectField
                  id="plan"
                  label="Shopify plan"
                  value={form.plan}
                  onChange={(value) => changePlan(value as ShopifyPlanId)}
                  options={[
                    { value: "basic", label: "Basic" },
                    { value: "shopify", label: "Shopify" },
                    { value: "advanced", label: "Advanced" },
                  ]}
                />
                <SelectField
                  id="paymentProvider"
                  label="Payment provider"
                  value={form.paymentProvider}
                  onChange={(value) => update("paymentProvider")(value as ShopifyPaymentProvider)}
                  options={[
                    { value: "shopify-payments", label: "Shopify Payments" },
                    { value: "third-party", label: "Third-party gateway" },
                  ]}
                />
                <PercentField id="paymentRate" label="Processing rate" value={form.paymentRate} onChange={update("paymentRate")} error={parsed.errors.paymentRate} hint="Online card rate for your plan and country." />
                <MoneyField id="paymentFlat" label="Processing flat fee" perUnit="per order" currency={currency} value={form.paymentFlat} onChange={update("paymentFlat")} error={parsed.errors.paymentFlat} />
                {form.paymentProvider === "third-party" ? (
                  <PercentField id="thirdPartyRate" label="Shopify third-party fee" value={form.thirdPartyRate} onChange={update("thirdPartyRate")} error={parsed.errors.thirdPartyRate} />
                ) : null}
                <MoneyField id="monthlySubscription" label="Monthly subscription" perUnit="month" currency={currency} value={form.monthlySubscription} onChange={update("monthlySubscription")} error={parsed.errors.monthlySubscription} />
                <NumberField id="monthlyOrders" label="Orders per month" perUnit="orders" value={form.monthlyOrders} onChange={update("monthlyOrders")} error={parsed.errors.monthlyOrders} hint="Used to spread fixed costs per order." />
                <MoneyField id="otherFixedMonthly" label="Other fixed monthly costs" perUnit="month" currency={currency} value={form.otherFixedMonthly} onChange={update("otherFixedMonthly")} error={parsed.errors.otherFixedMonthly} hint="Apps, domains, themes — anything billed monthly." />
              </>
            )}
          </CardContent>
        </Card>
      </form>

      <div className="lg:col-span-5">
        <div className="space-y-4 lg:sticky lg:top-24" id="results">
          {!result ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-sm font-semibold text-ink">
                  {computed.error ?? "Enter a selling price to see your estimate."}
                </p>
                <p className="mt-2 text-xs text-ink-faint">
                  Results update instantly and stay in your browser.
                </p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between gap-2">
                  <span>Results</span>
                  <span className="inline-flex items-center rounded-md bg-background px-2 py-0.5 text-xs font-semibold text-ink-soft">
                    {getCurrency(currency).symbol} {currency}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {errorCount > 0 ? (
                  <p role="status" className="flex items-center gap-2 rounded-lg bg-danger-soft px-3 py-2 text-xs font-medium text-danger">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden />
                    {errorCount} field{errorCount > 1 ? "s" : ""} need attention — using the last valid values.
                  </p>
                ) : null}

                <HeadlineStats result={result} currency={currency} phase={phase} marketplace={marketplace} />

                {result.netProfitMinor < 0n ? (
                  <LossBanner revenue={result.revenueMinor} currency={currency} />
                ) : null}

                <ResultsGrid>
                  <StatCard label="Revenue" value={formatMoney(result.revenueMinor, currency)} hint="Price × quantity + shipping charged" />
                  <StatCard label="Marketplace fees" value={formatMoney(result.totalFeesMinor, currency)} hint={`${formatPercent(result.effectiveFeePercent)} of revenue`} />
                  <StatCard label="Net profit" value={formatMoney(result.netProfitMinor, currency)} tone={result.netProfitMinor > 0n ? "positive" : "negative"} />
                  <StatCard label="Margin" value={formatPercent(result.marginPercent)} tone={result.netProfitMinor > 0n ? "positive" : "negative"} />
                  <StatCard label="ROI" value={formatPercent(result.roiPercent)} hint="Net profit ÷ total expenses" />
                  <StatCard label="Profit per unit" value={formatMoney(result.profitPerUnitMinor, currency)} />
                  <StatCard label="Break-even price" value={result.breakEvenPriceMinor === null ? "—" : formatMoney(result.breakEvenPriceMinor, currency)} hint="Net profit equals zero" />
                  <StatCard label="Recommended price" value={result.recommendedPriceMinor === null ? "—" : formatMoney(result.recommendedPriceMinor, currency)} hint={`Hits your ${formatPercent(parsed.targetMargin / 100)} target margin`} />
                  {result.breakEvenUnits !== null ? (
                    <StatCard label="Break-even units" value={String(result.breakEvenUnits)} hint="Orders needed to cover fixed monthly costs" />
                  ) : null}
                </ResultsGrid>

                <FeeBreakdownList lines={result.feeLines} currency={currency} title="Fee breakdown" />

                <WarningsList warnings={result.warnings} />

                <CalculatorActions
                  calculator={marketplace}
                  payload={buildPayload}
                  onReset={() => setForm(defaults)}
                  resetLabel="Reset example inputs"
                />
                {hydrated ? <p className="text-xs text-ink-faint">Inputs are saved only in this browser.</p> : null}
                <Disclaimer text={CALCULATOR_DISCLAIMER} />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function HeadlineStats({
  result,
  currency,
  phase,
  marketplace,
}: {
  result: MarketplaceResult;
  currency: CurrencyCode;
  phase: string;
  marketplace: MarketplaceProfitType;
}) {
  const net = { label: "Estimated net profit", value: formatMoney(result.netProfitMinor, currency), tone: result.netProfitMinor > 0n ? ("positive" as const) : ("negative" as const), emphasis: true };
  const margin = { label: "Profit margin", value: formatPercent(result.marginPercent), tone: result.netProfitMinor > 0n ? ("positive" as const) : ("negative" as const) };
  const fees = { label: "Total marketplace fees", value: formatMoney(result.totalFeesMinor, currency), hint: `${formatPercent(result.effectiveFeePercent)} of revenue` };

  const items: StatCardProps[] =
    phase === "pricing" || phase === "product-pricing"
      ? [
          { label: "Recommended price", value: result.recommendedPriceMinor === null ? "—" : formatMoney(result.recommendedPriceMinor, currency), emphasis: true, hint: "Price that reaches your target margin" },
          net,
          margin,
        ]
      : phase === "break-even"
        ? [
            { label: "Break-even price", value: result.breakEvenPriceMinor === null ? "—" : formatMoney(result.breakEvenPriceMinor, currency), emphasis: true, hint: "Net profit equals zero at this price" },
            net,
            margin,
          ]
        : phase === "promoted-listings" || phase === "promoted"
          ? [
              { label: "Promoted ad fee", value: formatMoney(result.feeLines.find((line) => line.kind === "promoted")?.amountMinor ?? 0n, currency), emphasis: true },
              fees,
              net,
            ]
          : phase === "shipping"
            ? [
                { label: "Total expenses", value: formatMoney(result.totalExpensesMinor, currency), emphasis: true, hint: "Includes marketplace fees, shipping and your other costs" },
                net,
                fees,
              ]
            : phase === "fee" || phase === "fee-calculator" || phase === "transaction-fee" || phase === "payment-fee"
              ? [fees, net, margin]
              : [net, margin, fees];

  return (
    <ResultsGrid>
      {items.map((item) => (
        <StatCard key={item.label} {...item} tone={item.tone ?? "neutral"} />
      ))}
      <span className="sr-only">{marketplaceLabel(marketplace)} estimate</span>
    </ResultsGrid>
  );
}

function marketplaceLabel(marketplace: MarketplaceProfitType): string {
  return { amazon: "Amazon", ebay: "eBay", shopify: "Shopify" }[marketplace];
}

function phaseTitle(phase: string): string {
  return phase
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
