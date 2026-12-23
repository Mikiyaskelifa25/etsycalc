"use client";

import {
  ETSY_FEES_VERSION,
  ETSY_TRANSACTION_FEE_BP,
  getCountryFees,
} from "@/config/etsy-fees";
import {
  MARKETPLACE_DEFAULTS_NOTICE,
  MARKETPLACE_DEFAULTS_PREPARED,
  MARKETPLACE_DEFAULTS_VERSION,
  MARKETPLACE_FEE_SOURCES,
  MARKETPLACE_REGION_LIST,
  getMarketplaceRegion,
  type MarketplaceRegion,
} from "@/config/marketplace-fees";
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
import { Toggle } from "@/components/ui/toggle";
import {
  calculateAmazonProfit,
  calculateEbayProfit,
  calculateShopifyProfit,
  calculateEtsyFees,
  compareMarketplaces,
  computeProfit,
  parseMoneyField,
  parsePercentField,
  parseQuantity,
  solveBreakEvenPrice,
  solvePriceForMargin,
} from "@/lib/calculators";
import { usePersistentState } from "@/lib/hooks/use-persistent-state";
import { formatMoney, formatPercent, percentOf, sumMinor } from "@/lib/money";
import { CALCULATOR_DISCLAIMER } from "@/lib/seo/schema";
import type { ReportPayload, ReportRow } from "@/types/calculator";
import type { MarketplaceResult } from "@/types/marketplace";

interface ComparisonForm {
  region: MarketplaceRegion;
  price: string;
  quantity: string;
  shippingCharged: string;
  productCost: string;
  shippingCost: string;
  packaging: string;
  advertising: string;
  otherExpenses: string;
  targetMargin: string;
  amazonReferralRate: string;
  amazonFulfillmentFee: string;
  amazonStorageFee: string;
  amazonInboundShipping: string;
  ebayFinalValueRate: string;
  ebayPerOrderFee: string;
  ebayPromotedEnabled: boolean;
  ebayPromotedRate: string;
  shopifySubscription: string;
  shopifyPaymentRate: string;
  shopifyPaymentFlat: string;
  shopifyMonthlyOrders: string;
}

const DEFAULTS: ComparisonForm = {
  region: "US",
  price: "35.00",
  quantity: "1",
  shippingCharged: "4.00",
  productCost: "9.00",
  shippingCost: "5.00",
  packaging: "1.00",
  advertising: "3.00",
  otherExpenses: "1.00",
  targetMargin: "20",
  amazonReferralRate: "15",
  amazonFulfillmentFee: "5.00",
  amazonStorageFee: "0.50",
  amazonInboundShipping: "1.00",
  ebayFinalValueRate: "13.25",
  ebayPerOrderFee: "0.30",
  ebayPromotedEnabled: false,
  ebayPromotedRate: "5",
  shopifySubscription: "39.00",
  shopifyPaymentRate: "2.9",
  shopifyPaymentFlat: "0.30",
  shopifyMonthlyOrders: "50",
};

function regionDefaults(region: MarketplaceRegion): Partial<ComparisonForm> {
  const config = getMarketplaceRegion(region);
  const plan = config.shopify.basic;
  return {
    amazonReferralRate: String(config.amazon.referralFeeBp / 100),
    amazonFulfillmentFee: (Number(config.amazon.fulfillmentFeeMinor) / 100).toFixed(2),
    amazonStorageFee: (Number(config.amazon.storageFeePerUnitMinor) / 100).toFixed(2),
    ebayFinalValueRate: String(config.ebay.finalValueFeeBp / 100),
    ebayPerOrderFee: (Number(config.ebay.perOrderFeeMinor) / 100).toFixed(2),
    shopifySubscription: (Number(plan.monthlySubscriptionMinor) / 100).toFixed(2),
    shopifyPaymentRate: String(plan.paymentPercentBp / 100),
    shopifyPaymentFlat: (Number(plan.paymentFlatMinor) / 100).toFixed(2),
  };
}

export function MarketplaceComparisonCalculator() {
  const [form, setForm] = usePersistentState<ComparisonForm>("etsycalc:marketplace-comparison:v1", DEFAULTS);
  const regionConfig = getMarketplaceRegion(form.region);
  const currency = regionConfig.currency;

  function update<K extends keyof ComparisonForm>(key: K) {
    return (value: ComparisonForm[K]) => setForm((current) => ({ ...current, [key]: value }));
  }

  function changeRegion(region: MarketplaceRegion) {
    setForm((current) => ({ ...current, region, ...regionDefaults(region) }));
  }

  const parsed = {
    price: parseMoneyField(form.price, currency, { label: "Selling price" }),
    quantity: parseQuantity(form.quantity),
    shippingCharged: parseMoneyField(form.shippingCharged, currency, { label: "Shipping charged" }),
    productCost: parseMoneyField(form.productCost, currency, { label: "Product cost" }),
    shippingCost: parseMoneyField(form.shippingCost, currency, { label: "Shipping cost" }),
    packaging: parseMoneyField(form.packaging, currency, { label: "Packaging" }),
    advertising: parseMoneyField(form.advertising, currency, { label: "Advertising" }),
    otherExpenses: parseMoneyField(form.otherExpenses, currency, { label: "Other expenses" }),
    targetMargin: parsePercentField(form.targetMargin, { label: "Target margin" }),
    amazonReferralRate: parsePercentField(form.amazonReferralRate, { label: "Amazon referral rate" }),
    amazonFulfillmentFee: parseMoneyField(form.amazonFulfillmentFee, currency, { label: "Amazon fulfilment fee" }),
    amazonStorageFee: parseMoneyField(form.amazonStorageFee, currency, { label: "Amazon storage fee" }),
    amazonInboundShipping: parseMoneyField(form.amazonInboundShipping, currency, { label: "Amazon inbound shipping" }),
    ebayFinalValueRate: parsePercentField(form.ebayFinalValueRate, { label: "eBay final value fee" }),
    ebayPerOrderFee: parseMoneyField(form.ebayPerOrderFee, currency, { label: "eBay per-order fee" }),
    ebayPromotedRate: parsePercentField(form.ebayPromotedRate, { label: "Promoted Listings rate" }),
    shopifySubscription: parseMoneyField(form.shopifySubscription, currency, { label: "Shopify subscription" }),
    shopifyPaymentRate: parsePercentField(form.shopifyPaymentRate, { label: "Shopify payment rate" }),
    shopifyPaymentFlat: parseMoneyField(form.shopifyPaymentFlat, currency, { label: "Shopify payment flat fee" }),
    shopifyMonthlyOrders: parseQuantity(form.shopifyMonthlyOrders, "Shopify orders per month"),
  };
  const errors = Object.values(parsed).filter((field) => field.error);
  const marginPercent = parsed.targetMargin.value / 100;

  function calculate(): { results: MarketplaceResult[] | null; error: string | null } {
    if (parsed.price.value <= 0n) return { results: null, error: null };
    try {
      const country = getCountryFees(regionConfig.etsyCountryCode);
      const fees = calculateEtsyFees({
        countryCode: regionConfig.etsyCountryCode,
        paymentsCurrency: currency,
        orderCurrency: currency,
        itemPriceMinor: parsed.price.value,
        quantity: parsed.quantity.value,
        shippingChargedMinor: parsed.shippingCharged.value,
        giftWrapMinor: 0n,
        digitalProduct: false,
        listingFeeMinor: 20n,
        extraListingFees: 0,
        offsiteAds: { enabled: false, rateBp: 1500, thresholdReached: false },
        currencyConversion: { enabled: false },
        vatOnFees: { enabled: false, rateBp: 0 },
        manualProcessing: null,
        otherFeesMinor: 0n,
      });
      const profit = computeProfit({
        fees,
        quantity: parsed.quantity.value,
        productCostMinor: parsed.productCost.value,
        materialsMinor: 0n,
        packagingMinor: parsed.packaging.value,
        shippingActualMinor: parsed.shippingCost.value,
        laborMinutes: 0,
        hourlyRateMinor: 0n,
        otherExpensesMinor: parsed.otherExpenses.value,
        advertisingSpendMinor: parsed.advertising.value,
      });
      const costLines = profit.expenseLines
        .filter((line) => line.kind !== "fees")
        .map((line) => ({ label: line.label, amountMinor: line.amountMinor }));
      const sellerCosts = sumMinor(costLines.map((line) => line.amountMinor));
      const listingFees = sumMinor(
        fees.lines.filter((line) => line.kind === "listing").map((line) => line.amountMinor),
      );
      const flatFees = listingFees + (fees.processingRateUsed?.flatMinor ?? 0n);
      const rateBp =
        ETSY_TRANSACTION_FEE_BP +
        (fees.processingRateUsed?.percentBp ?? 0) +
        (country?.regulatoryOperatingFeeBp ?? 0);
      const solver = {
        rateBp,
        flatFeesMinor: flatFees,
        sellerCostsMinor: sellerCosts,
        shippingChargedMinor: parsed.shippingCharged.value,
        quantity: parsed.quantity.value,
      };
      const etsy: MarketplaceResult = {
        marketplace: "etsy",
        currency,
        revenueMinor: profit.revenueMinor,
        feeLines: fees.lines,
        totalFeesMinor: profit.totalFeesMinor,
        costLines,
        totalExpensesMinor: profit.totalExpensesMinor,
        netProfitMinor: profit.netProfitMinor,
        profitPerUnitMinor: profit.profitPerItemMinor,
        marginPercent: profit.marginPercent,
        roiPercent: profit.totalExpensesMinor > 0n ? percentOf(profit.netProfitMinor, profit.totalExpensesMinor) : 0,
        effectiveFeePercent: fees.effectiveFeePercent,
        breakEvenPriceMinor: solveBreakEvenPrice(solver),
        recommendedPriceMinor: solvePriceForMargin({ ...solver, targetMarginPercent: marginPercent }),
        breakEvenUnits: null,
        warnings: fees.warnings,
      };

      const amazon = calculateAmazonProfit({
        region: form.region,
        currency,
        fulfillment: "fba",
        sellingPriceMinor: parsed.price.value,
        shippingChargedMinor: parsed.shippingCharged.value,
        quantity: parsed.quantity.value,
        productCostMinor: parsed.productCost.value,
        inboundShippingMinor: parsed.amazonInboundShipping.value,
        packagingMinor: parsed.packaging.value,
        actualShippingMinor: parsed.shippingCost.value,
        referralFeeBp: parsed.amazonReferralRate.value,
        referralFeeMinMinor: 0n,
        fulfillmentFeePerUnitMinor: parsed.amazonFulfillmentFee.value,
        storageFeePerUnitMinor: parsed.amazonStorageFee.value,
        advertisingMinor: parsed.advertising.value,
        otherExpensesMinor: parsed.otherExpenses.value,
        otherAmazonFeesMinor: 0n,
        fixedMonthlyCostMinor: 0n,
        targetMarginPercent: marginPercent,
      });

      const ebay = calculateEbayProfit({
        region: form.region,
        currency,
        sellingPriceMinor: parsed.price.value,
        shippingChargedMinor: parsed.shippingCharged.value,
        quantity: parsed.quantity.value,
        itemCostMinor: parsed.productCost.value,
        shippingCostMinor: parsed.shippingCost.value,
        packagingMinor: parsed.packaging.value,
        advertisingMinor: parsed.advertising.value,
        otherExpensesMinor: parsed.otherExpenses.value,
        otherFeesMinor: 0n,
        finalValueFeeBp: parsed.ebayFinalValueRate.value,
        perOrderFeeMinor: parsed.ebayPerOrderFee.value,
        promotedEnabled: form.ebayPromotedEnabled,
        promotedRateBp: parsed.ebayPromotedRate.value,
        storeSubscriptionMonthlyMinor: 0n,
        ordersPerMonth: 20,
        targetMarginPercent: marginPercent,
      });

      const shopify = calculateShopifyProfit({
        region: form.region,
        currency,
        plan: "basic",
        paymentProvider: "shopify-payments",
        sellingPriceMinor: parsed.price.value,
        shippingChargedMinor: parsed.shippingCharged.value,
        quantity: parsed.quantity.value,
        productCostMinor: parsed.productCost.value,
        shippingCostMinor: parsed.shippingCost.value,
        packagingMinor: parsed.packaging.value,
        advertisingMinor: parsed.advertising.value,
        otherExpensesMinor: parsed.otherExpenses.value,
        paymentPercentBp: parsed.shopifyPaymentRate.value,
        paymentFlatMinor: parsed.shopifyPaymentFlat.value,
        thirdPartyFeeBp: regionConfig.shopify.basic.thirdPartyFeeBp,
        monthlySubscriptionMinor: parsed.shopifySubscription.value,
        monthlyOrders: parsed.shopifyMonthlyOrders.value,
        otherFixedMonthlyMinor: 0n,
        otherFeesMinor: 0n,
        targetMarginPercent: marginPercent,
      });

      return { results: [etsy, amazon, ebay, shopify], error: null };
    } catch (error) {
      return {
        results: null,
        error: error instanceof Error ? error.message : "Something went wrong comparing these inputs.",
      };
    }
  }

  const calculated = calculate();
  const comparison = calculated.results ? compareMarketplaces(calculated.results) : null;
  const warnings = [
    ...(comparison?.warnings ?? []),
    ...(calculated.results ?? []).flatMap((result) =>
      result.warnings.map((warning) => `${marketplaceName(result.marketplace)}: ${warning}`),
    ),
  ];

  function buildPayload(): ReportPayload {
    const inputs: ReportRow[] = [
      { label: "Region", value: regionConfig.label, section: "inputs" },
      { label: "Selling price", value: formatMoney(parsed.price.value, currency), section: "inputs" },
      { label: "Quantity", value: String(parsed.quantity.value), section: "inputs" },
      { label: "Shipping charged", value: formatMoney(parsed.shippingCharged.value, currency), section: "inputs" },
      { label: "Product cost", value: formatMoney(parsed.productCost.value, currency), section: "inputs" },
      { label: "Shipping cost", value: formatMoney(parsed.shippingCost.value, currency), section: "inputs" },
      { label: "Packaging", value: formatMoney(parsed.packaging.value, currency), section: "inputs" },
      { label: "Advertising", value: formatMoney(parsed.advertising.value, currency), section: "inputs" },
      { label: "Other expenses", value: formatMoney(parsed.otherExpenses.value, currency), section: "inputs" },
      { label: "Target margin", value: formatPercent(marginPercent), section: "inputs" },
    ];
    return {
      calculator: "comparison",
      calculatorName: "Marketplace Profit Comparison",
      currency,
      generatedAt: new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }),
      feeDataVersion: `${MARKETPLACE_DEFAULTS_VERSION} / Etsy ${ETSY_FEES_VERSION}`,
      inputs,
      results:
        comparison?.rows.flatMap((row) => [
          { label: `${row.label} net profit`, value: formatMoney(row.netProfitMinor, currency), section: "results" as const },
          { label: `${row.label} fees`, value: formatMoney(row.totalFeesMinor, currency), section: "results" as const },
          { label: `${row.label} margin`, value: formatPercent(row.marginPercent), section: "results" as const },
        ]) ?? [],
      disclaimer: CALCULATOR_DISCLAIMER,
    };
  }

  return (
    <div className="space-y-6" id="marketplace-comparison-calculator">
      <ExampleBanner>
        {MARKETPLACE_DEFAULTS_NOTICE} Prepared {MARKETPLACE_DEFAULTS_PREPARED}. Etsy processing rates come from the
        verified Etsy dataset; Amazon, eBay and Shopify rates are editable example defaults. Read the official fee pages
        linked below before relying on a comparison.
      </ExampleBanner>

      <form className="no-print grid gap-4 lg:grid-cols-2" onSubmit={(event) => event.preventDefault()} aria-label="Marketplace comparison inputs">
        <Card>
          <CardHeader><CardTitle>Same product, same orders</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <SelectField id="region" label="Seller region" value={form.region} onChange={(value) => changeRegion(value as MarketplaceRegion)} options={MARKETPLACE_REGION_LIST.map((region) => ({ value: region.code, label: region.label }))} className="col-span-2" hint="All four results are shown in this region's currency." />
            <MoneyField id="price" label="Selling price" perUnit="per item" currency={currency} value={form.price} onChange={update("price")} error={parsed.price.error} />
            <NumberField id="quantity" label="Quantity" value={form.quantity} onChange={update("quantity")} error={parsed.quantity.error} />
            <MoneyField id="shippingCharged" label="Shipping charged" currency={currency} value={form.shippingCharged} onChange={update("shippingCharged")} error={parsed.shippingCharged.error} />
            <PercentField id="targetMargin" label="Target margin" value={form.targetMargin} onChange={update("targetMargin")} error={parsed.targetMargin.error} />
            <MoneyField id="productCost" label="Product cost" perUnit="per item" currency={currency} value={form.productCost} onChange={update("productCost")} error={parsed.productCost.error} />
            <MoneyField id="packaging" label="Packaging" currency={currency} value={form.packaging} onChange={update("packaging")} error={parsed.packaging.error} />
            <MoneyField id="shippingCost" label="Shipping cost" currency={currency} value={form.shippingCost} onChange={update("shippingCost")} error={parsed.shippingCost.error} />
            <MoneyField id="advertising" label="Advertising" currency={currency} value={form.advertising} onChange={update("advertising")} error={parsed.advertising.error} />
            <MoneyField id="otherExpenses" label="Other expenses" currency={currency} value={form.otherExpenses} onChange={update("otherExpenses")} error={parsed.otherExpenses.error} className="col-span-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Fee assumptions</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <div className="col-span-2 rounded-lg border border-line bg-background p-3 text-xs leading-relaxed text-ink-soft">
              Etsy uses the verified {regionConfig.etsyCountryCode} processing rate and standard 6.5% transaction fee. No
              Offsite Ads or currency conversion is assumed.
            </div>
            <PercentField id="amazonReferral" label="Amazon referral" value={form.amazonReferralRate} onChange={update("amazonReferralRate")} error={parsed.amazonReferralRate.error} />
            <MoneyField id="amazonFulfillment" label="Amazon FBA fee" currency={currency} value={form.amazonFulfillmentFee} onChange={update("amazonFulfillmentFee")} error={parsed.amazonFulfillmentFee.error} />
            <MoneyField id="amazonStorage" label="Amazon storage" currency={currency} value={form.amazonStorageFee} onChange={update("amazonStorageFee")} error={parsed.amazonStorageFee.error} />
            <MoneyField id="amazonInbound" label="Amazon inbound" currency={currency} value={form.amazonInboundShipping} onChange={update("amazonInboundShipping")} error={parsed.amazonInboundShipping.error} />
            <PercentField id="ebayFvf" label="eBay final value fee" value={form.ebayFinalValueRate} onChange={update("ebayFinalValueRate")} error={parsed.ebayFinalValueRate.error} />
            <MoneyField id="ebayPerOrder" label="eBay per-order fee" currency={currency} value={form.ebayPerOrderFee} onChange={update("ebayPerOrderFee")} error={parsed.ebayPerOrderFee.error} />
            <div className="col-span-2 rounded-xl border border-line bg-background p-3">
              <Toggle id="ebayPromoted" label="eBay Promoted Listings" checked={form.ebayPromotedEnabled} onChange={update("ebayPromotedEnabled")} />
              {form.ebayPromotedEnabled ? <PercentField id="ebayPromotedRate" label="Ad rate" value={form.ebayPromotedRate} onChange={update("ebayPromotedRate")} error={parsed.ebayPromotedRate.error} className="mt-3" /> : null}
            </div>
            <MoneyField id="shopifySubscription" label="Shopify subscription" perUnit="per month" currency={currency} value={form.shopifySubscription} onChange={update("shopifySubscription")} error={parsed.shopifySubscription.error} />
            <NumberField id="shopifyOrders" label="Shopify orders/month" value={form.shopifyMonthlyOrders} onChange={update("shopifyMonthlyOrders")} error={parsed.shopifyMonthlyOrders.error} />
            <PercentField id="shopifyRate" label="Shopify payment rate" value={form.shopifyPaymentRate} onChange={update("shopifyPaymentRate")} error={parsed.shopifyPaymentRate.error} />
            <MoneyField id="shopifyFlat" label="Shopify payment flat fee" currency={currency} value={form.shopifyPaymentFlat} onChange={update("shopifyPaymentFlat")} error={parsed.shopifyPaymentFlat.error} />
          </CardContent>
        </Card>
      </form>

      <Card>
        <CardHeader><CardTitle>Comparison results</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {errors.length > 0 ? <p role="status" className="rounded-lg bg-danger-soft px-3 py-2 text-xs font-medium text-danger">{errors.length} field{errors.length > 1 ? "s" : ""} need attention — using valid values.</p> : null}
          {!comparison ? (
            <p className="py-8 text-center text-sm text-ink-soft">{calculated.error ?? "Enter a selling price to compare marketplaces."}</p>
          ) : (
            <>
              <ResultsGrid>
                <StatCard label="Best net profit" value={comparison.bestProfit ? `${comparison.bestProfit.label} · ${formatMoney(comparison.bestProfit.netProfitMinor, currency)}` : "—"} emphasis />
                <StatCard label="Profit spread" value={formatMoney(comparison.spreadMinor, currency)} hint="Best minus worst" />
                <StatCard label="Lowest fees" value={comparison.lowestFees?.label ?? "—"} hint={comparison.lowestFees ? formatMoney(comparison.lowestFees.totalFeesMinor, currency) : undefined} />
              </ResultsGrid>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead className="border-b border-line text-xs uppercase tracking-wide text-ink-faint">
                    <tr>
                      <th className="py-2 pr-3 font-semibold">Marketplace</th>
                      <th className="py-2 pr-3 font-semibold">Net profit</th>
                      <th className="py-2 pr-3 font-semibold">Margin</th>
                      <th className="py-2 pr-3 font-semibold">Fees</th>
                      <th className="py-2 pr-3 font-semibold">Effective fee</th>
                      <th className="py-2 font-semibold">Break-even price</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {comparison.rows.map((row) => (
                      <tr key={row.marketplace} className={row.rank === 1 ? "bg-brand-soft/50" : undefined}>
                        <td className="py-3 pr-3 font-semibold text-ink">
                          {row.rank === 1 ? <span className="mr-1 text-brand-strong">Best</span> : null}
                          {row.label}
                        </td>
                        <td className="py-3 pr-3 tabular-nums font-semibold text-ink">
                          {formatMoney(row.netProfitMinor, currency)}
                          {row.rank > 1 ? <span className="ml-1 text-xs font-normal text-ink-faint">({formatMoney(row.differenceFromBestMinor, currency)})</span> : null}
                        </td>
                        <td className="py-3 pr-3 tabular-nums text-ink-soft">{formatPercent(row.marginPercent)}</td>
                        <td className="py-3 pr-3 tabular-nums text-ink-soft">{formatMoney(row.totalFeesMinor, currency)}</td>
                        <td className="py-3 pr-3 tabular-nums text-ink-soft">{formatPercent(row.effectiveFeePercent)}</td>
                        <td className="py-3 tabular-nums text-ink-soft">{row.breakEvenPriceMinor === null ? "—" : formatMoney(row.breakEvenPriceMinor, currency)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <WarningsList warnings={warnings} />

              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-faint">
                <a className="underline underline-offset-2" href={MARKETPLACE_FEE_SOURCES.amazonReferral} target="_blank" rel="noopener noreferrer">Amazon fees</a>
                <a className="underline underline-offset-2" href={MARKETPLACE_FEE_SOURCES.ebaySellerFees} target="_blank" rel="noopener noreferrer">eBay fees</a>
                <a className="underline underline-offset-2" href={MARKETPLACE_FEE_SOURCES.shopifyPricing} target="_blank" rel="noopener noreferrer">Shopify pricing</a>
                <a className="underline underline-offset-2" href="https://help.etsy.com/hc/en-us/articles/115014483627-What-are-the-Fees-and-Taxes-for-Selling-on-Etsy" target="_blank" rel="noopener noreferrer">Etsy fees</a>
              </div>

              <CalculatorActions calculator="comparison" payload={buildPayload} onReset={() => setForm(DEFAULTS)} resetLabel="Reset example inputs" />
              <Disclaimer text={CALCULATOR_DISCLAIMER} />
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function marketplaceName(marketplace: MarketplaceResult["marketplace"]): string {
  return { etsy: "Etsy", amazon: "Amazon", ebay: "eBay", shopify: "Shopify" }[marketplace];
}
