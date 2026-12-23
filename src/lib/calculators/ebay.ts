/**
 * eBay seller engine. Final value, per-order, promoted-listing and store
 * subscription fees are caller-supplied (editable) assumptions so the
 * calculator stays accurate across categories and seller levels.
 */
import type { CurrencyCode } from "@/config/currencies";
import type { MarketplaceRegion } from "@/config/marketplace-fees";
import { mulBasisPoints, percentOf, type Minor } from "@/lib/money";
import type { MarketplaceCostLine, MarketplaceFeeLine, MarketplaceResult } from "@/types/marketplace";
import { summarizeMarketplace, unitsToCoverFixedCost } from "./marketplace";

export interface EbayInput {
  region: MarketplaceRegion;
  currency: CurrencyCode;
  sellingPriceMinor: Minor;
  shippingChargedMinor: Minor;
  quantity: number;
  itemCostMinor: Minor;
  shippingCostMinor: Minor;
  packagingMinor: Minor;
  advertisingMinor: Minor;
  otherExpensesMinor: Minor;
  otherFeesMinor: Minor;
  finalValueFeeBp: number;
  perOrderFeeMinor: Minor;
  promotedEnabled: boolean;
  promotedRateBp: number;
  storeSubscriptionMonthlyMinor: Minor;
  ordersPerMonth: number;
  targetMarginPercent: number;
}

export interface EbayResult extends MarketplaceResult {
  finalValueFeeMinor: Minor;
  perOrderFeeMinor: Minor;
  promotedFeeMinor: Minor;
  storeFeeAllocatedMinor: Minor;
  shippingProfitMinor: Minor;
}

export function calculateEbayProfit(input: EbayInput): EbayResult {
  const qty = BigInt(Math.max(1, Math.trunc(input.quantity)));
  const quantityNumber = Number(qty);
  const revenue = input.sellingPriceMinor * qty + input.shippingChargedMinor;
  const warnings: string[] = [];

  const finalValueFee = mulBasisPoints(revenue, input.finalValueFeeBp);
  const promotedFee = input.promotedEnabled ? mulBasisPoints(revenue, input.promotedRateBp) : 0n;
  const storeOrders = Math.max(1, Math.trunc(input.ordersPerMonth));
  const storeFeeAllocated =
    input.storeSubscriptionMonthlyMinor > 0n
      ? input.storeSubscriptionMonthlyMinor / BigInt(storeOrders)
      : 0n;

  const feeLines: MarketplaceFeeLine[] = [
    {
      kind: "final-value",
      label: "Final value fee",
      amountMinor: finalValueFee,
      formula: `${input.finalValueFeeBp / 100}% × ${formatAmount(revenue, input.currency)}`,
      note: "eBay final value fees are category- and seller-level-specific. Edit the rate to match your category.",
    },
    {
      kind: "per-order",
      label: "Per-order fee",
      amountMinor: input.perOrderFeeMinor,
      formula: "Fixed fee per order",
      note: "Many categories include a small fixed fee per order. Enter the current amount for your marketplace.",
    },
  ];
  if (input.promotedEnabled) {
    feeLines.push({
      kind: "promoted",
      label: "Promoted Listings ad fee",
      amountMinor: promotedFee,
      formula: `${input.promotedRateBp / 100}% × ${formatAmount(revenue, input.currency)}`,
      note: "Ad rate is chosen by the seller and applies to attributed sales.",
    });
  }
  if (storeFeeAllocated > 0n) {
    feeLines.push({
      kind: "store",
      label: "Store subscription (allocated per order)",
      amountMinor: storeFeeAllocated,
      formula: `${formatAmount(input.storeSubscriptionMonthlyMinor, input.currency)} ÷ ${storeOrders} orders/month`,
      note: "A fixed subscription spread across an assumed monthly order volume.",
    });
  }
  if (input.otherFeesMinor > 0n) {
    feeLines.push({
      kind: "other-fees",
      label: "Other eBay fees",
      amountMinor: input.otherFeesMinor,
      formula: "Entered manually",
      note: "Insertion, optional listing upgrade or other charges.",
    });
  }

  const shippingProfit = input.shippingChargedMinor - input.shippingCostMinor;
  const costLines: MarketplaceCostLine[] = [
    { label: "Item cost", amountMinor: input.itemCostMinor * qty },
    { label: "Shipping cost", amountMinor: input.shippingCostMinor },
    { label: "Packaging", amountMinor: input.packagingMinor },
    { label: "Advertising", amountMinor: input.advertisingMinor },
    { label: "Other expenses", amountMinor: input.otherExpensesMinor },
  ];

  if (input.finalValueFeeBp === 0) {
    warnings.push("The final value fee rate is 0. Enter the category rate from eBay's official fee page.");
  }
  if (input.promotedEnabled && input.promotedRateBp === 0) {
    warnings.push("Promoted Listings is enabled with a 0% ad rate — no ad fee will be added.");
  }
  if (input.shippingChargedMinor < input.shippingCostMinor) {
    warnings.push(
      `Shipping loses ${formatAmount(input.shippingCostMinor - input.shippingChargedMinor, input.currency)} per order: you charge less than you pay.`,
    );
  }

  const totalCosts = costLines.reduce((sum, line) => sum + line.amountMinor, 0n);
  const variableFees =
    finalValueFee + promotedFee + input.perOrderFeeMinor + input.otherFeesMinor;
  const contribution = revenue - variableFees - totalCosts;
  const breakEvenUnits = unitsToCoverFixedCost(input.storeSubscriptionMonthlyMinor, contribution);

  const result = summarizeMarketplace({
    marketplace: "ebay",
    currency: input.currency,
    quantity: quantityNumber,
    revenueMinor: revenue,
    feeLines,
    costLines,
    pricingRateBp: input.finalValueFeeBp + (input.promotedEnabled ? input.promotedRateBp : 0),
    pricingFlatFeesMinor: input.perOrderFeeMinor + storeFeeAllocated + input.otherFeesMinor,
    shippingChargedMinor: input.shippingChargedMinor,
    targetMarginPercent: input.targetMarginPercent,
    breakEvenUnits,
    warnings,
  });

  return {
    ...result,
    finalValueFeeMinor: finalValueFee,
    perOrderFeeMinor: input.perOrderFeeMinor,
    promotedFeeMinor: promotedFee,
    storeFeeAllocatedMinor: storeFeeAllocated,
    shippingProfitMinor: shippingProfit,
  };
}

/** Percentage of the item price consumed by fees, useful for fee-only views. */
export function ebayEffectiveFeePercent(result: EbayResult): number {
  return percentOf(result.totalFeesMinor, result.revenueMinor);
}

function formatAmount(amountMinor: Minor, currency: CurrencyCode): string {
  const digits = currency === "JPY" || currency === "VND" ? 0 : 2;
  return (Number(amountMinor) / 10 ** digits).toFixed(digits);
}
