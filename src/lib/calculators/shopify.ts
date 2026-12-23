/**
 * Shopify seller engine. Distinguishes Shopify Payments from a third-party
 * gateway, allocates the configurable subscription across an assumed order
 * volume, and keeps every rate as an editable caller-supplied assumption.
 */
import type { CurrencyCode } from "@/config/currencies";
import type { MarketplaceRegion, ShopifyPaymentProvider, ShopifyPlanId } from "@/config/marketplace-fees";
import { mulBasisPoints, type Minor } from "@/lib/money";
import type { MarketplaceCostLine, MarketplaceFeeLine, MarketplaceResult } from "@/types/marketplace";
import { summarizeMarketplace, unitsToCoverFixedCost } from "./marketplace";

export interface ShopifyInput {
  region: MarketplaceRegion;
  currency: CurrencyCode;
  plan: ShopifyPlanId;
  paymentProvider: ShopifyPaymentProvider;
  sellingPriceMinor: Minor;
  shippingChargedMinor: Minor;
  quantity: number;
  productCostMinor: Minor;
  shippingCostMinor: Minor;
  packagingMinor: Minor;
  advertisingMinor: Minor;
  otherExpensesMinor: Minor;
  paymentPercentBp: number;
  paymentFlatMinor: Minor;
  thirdPartyFeeBp: number;
  monthlySubscriptionMinor: Minor;
  monthlyOrders: number;
  otherFixedMonthlyMinor: Minor;
  otherFeesMinor: Minor;
  targetMarginPercent: number;
}

export interface ShopifyResult extends MarketplaceResult {
  paymentFeeMinor: Minor;
  thirdPartyFeeMinor: Minor;
  subscriptionAllocatedMinor: Minor;
  otherFixedAllocatedMinor: Minor;
  fixedMonthlyCostsMinor: Minor;
}

export function calculateShopifyProfit(input: ShopifyInput): ShopifyResult {
  const qty = BigInt(Math.max(1, Math.trunc(input.quantity)));
  const quantityNumber = Number(qty);
  const revenue = input.sellingPriceMinor * qty + input.shippingChargedMinor;
  const warnings: string[] = [];

  const paymentFee = mulBasisPoints(revenue, input.paymentPercentBp) + input.paymentFlatMinor;
  const thirdPartyFee =
    input.paymentProvider === "third-party" ? mulBasisPoints(revenue, input.thirdPartyFeeBp) : 0n;
  const monthlyOrders = Math.max(1, Math.trunc(input.monthlyOrders));
  const fixedMonthly = input.monthlySubscriptionMinor + input.otherFixedMonthlyMinor;
  const subscriptionAllocated = input.monthlySubscriptionMinor / BigInt(monthlyOrders);
  const otherFixedAllocated = input.otherFixedMonthlyMinor / BigInt(monthlyOrders);

  const feeLines: MarketplaceFeeLine[] = [
    {
      kind: "payment",
      label:
        input.paymentProvider === "shopify-payments"
          ? "Shopify Payments processing fee"
          : "Payment provider processing fee",
      amountMinor: paymentFee,
      formula: `${input.paymentPercentBp / 100}% × ${formatAmount(revenue, input.currency)} + ${formatAmount(input.paymentFlatMinor, input.currency)}`,
      note:
        input.paymentProvider === "shopify-payments"
          ? "Shopify Payments rates depend on your plan and country. Edit the rate to match your account."
          : "Your third-party gateway sets this rate. Enter the percentage and fixed fee it charges.",
    },
  ];
  if (input.paymentProvider === "third-party") {
    feeLines.push({
      kind: "third-party",
      label: "Third-party transaction fee (Shopify)",
      amountMinor: thirdPartyFee,
      formula: `${input.thirdPartyFeeBp / 100}% × ${formatAmount(revenue, input.currency)}`,
      note: "Shopify charges an additional fee when you use a payment provider other than Shopify Payments.",
    });
  }
  feeLines.push({
    kind: "subscription",
    label: "Shopify subscription (allocated)",
    amountMinor: subscriptionAllocated,
    formula: `${formatAmount(input.monthlySubscriptionMinor, input.currency)} ÷ ${monthlyOrders} orders/month`,
    note: "The plan fee is spread across your assumed monthly order volume.",
  });
  if (otherFixedAllocated > 0n) {
    feeLines.push({
      kind: "fixed",
      label: "Other fixed monthly costs (allocated)",
      amountMinor: otherFixedAllocated,
      formula: `${formatAmount(input.otherFixedMonthlyMinor, input.currency)} ÷ ${monthlyOrders} orders/month`,
    });
  }
  if (input.otherFeesMinor > 0n) {
    feeLines.push({
      kind: "other-fees",
      label: "Other Shopify fees",
      amountMinor: input.otherFeesMinor,
      formula: "Entered manually",
    });
  }

  const costLines: MarketplaceCostLine[] = [
    { label: "Product cost", amountMinor: input.productCostMinor * qty },
    { label: "Shipping cost", amountMinor: input.shippingCostMinor },
    { label: "Packaging", amountMinor: input.packagingMinor },
    { label: "Advertising", amountMinor: input.advertisingMinor },
    { label: "Other expenses", amountMinor: input.otherExpensesMinor },
  ];

  if (input.monthlySubscriptionMinor === 0n) {
    warnings.push("The Shopify subscription is 0. Enter your plan's current monthly price for a complete estimate.");
  }
  if (input.paymentPercentBp === 0 && input.paymentFlatMinor === 0n) {
    warnings.push("Payment processing fees are 0. Enter your provider's percentage and fixed fee.");
  }
  if (input.paymentProvider === "third-party" && input.thirdPartyFeeBp === 0) {
    warnings.push("A third-party provider is selected but the Shopify transaction fee is 0. Verify the current rate.");
  }

  const totalCosts = costLines.reduce((sum, line) => sum + line.amountMinor, 0n);
  const variableFees = paymentFee + thirdPartyFee + input.otherFeesMinor;
  const contribution = revenue - variableFees - totalCosts;
  const breakEvenUnits = unitsToCoverFixedCost(fixedMonthly, contribution);

  const result = summarizeMarketplace({
    marketplace: "shopify",
    currency: input.currency,
    quantity: quantityNumber,
    revenueMinor: revenue,
    feeLines,
    costLines,
    pricingRateBp:
      input.paymentPercentBp + (input.paymentProvider === "third-party" ? input.thirdPartyFeeBp : 0),
    pricingFlatFeesMinor: input.paymentFlatMinor + subscriptionAllocated + otherFixedAllocated + input.otherFeesMinor,
    shippingChargedMinor: input.shippingChargedMinor,
    targetMarginPercent: input.targetMarginPercent,
    breakEvenUnits,
    warnings,
  });

  return {
    ...result,
    paymentFeeMinor: paymentFee,
    thirdPartyFeeMinor: thirdPartyFee,
    subscriptionAllocatedMinor: subscriptionAllocated,
    otherFixedAllocatedMinor: otherFixedAllocated,
    fixedMonthlyCostsMinor: fixedMonthly,
  };
}

export interface ShopifyMonthlyCostInput {
  currency: CurrencyCode;
  monthlySubscriptionMinor: Minor;
  otherFixedMonthlyMinor: Minor;
  monthlyOrders: number;
  averageOrderRevenueMinor: Minor;
  paymentPercentBp: number;
  paymentFlatMinor: Minor;
  paymentProvider: ShopifyPaymentProvider;
  thirdPartyFeeBp: number;
}

export interface ShopifyMonthlyCostResult {
  monthlyRevenueMinor: Minor;
  paymentFeesMinor: Minor;
  thirdPartyFeesMinor: Minor;
  fixedCostsMinor: Minor;
  totalMonthlyCostsMinor: Minor;
  effectiveCostPercent: number;
}

/** Monthly platform + payment cost at an assumed order volume. */
export function computeShopifyMonthlyCost(input: ShopifyMonthlyCostInput): ShopifyMonthlyCostResult {
  const orders = Math.max(0, Math.trunc(input.monthlyOrders));
  const orderCount = BigInt(orders);
  const revenue = input.averageOrderRevenueMinor * orderCount;
  const paymentFees =
    mulBasisPoints(revenue, input.paymentPercentBp) + input.paymentFlatMinor * orderCount;
  const thirdPartyFees =
    input.paymentProvider === "third-party" ? mulBasisPoints(revenue, input.thirdPartyFeeBp) : 0n;
  const fixed = input.monthlySubscriptionMinor + input.otherFixedMonthlyMinor;
  const total = paymentFees + thirdPartyFees + fixed;
  return {
    monthlyRevenueMinor: revenue,
    paymentFeesMinor: paymentFees,
    thirdPartyFeesMinor: thirdPartyFees,
    fixedCostsMinor: fixed,
    totalMonthlyCostsMinor: total,
    effectiveCostPercent: revenue > 0n ? (Number(total) / Number(revenue)) * 100 : 0,
  };
}

function formatAmount(amountMinor: Minor, currency: CurrencyCode): string {
  const digits = currency === "JPY" || currency === "VND" ? 0 : 2;
  return (Number(amountMinor) / 10 ** digits).toFixed(digits);
}
