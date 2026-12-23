/**
 * Shared marketplace maths: price solving and result summarising used by the
 * Amazon, eBay, Shopify and comparison engines. Pure functions, no UI.
 */
import type { CurrencyCode } from "@/config/currencies";
import { percentOf, sumMinor, type Minor } from "@/lib/money";
import type {
  MarketplaceCostLine,
  MarketplaceFeeLine,
  MarketplaceId,
  MarketplaceResult,
} from "@/types/marketplace";

/**
 * Selling price at which net profit is zero.
 *
 * profit = revenue × (1 − rate) − flatFees − sellerCosts, with
 * revenue = price × quantity + shippingCharged. Solved for price.
 */
export function solveBreakEvenPrice(params: {
  rateBp: number;
  flatFeesMinor: Minor;
  sellerCostsMinor: Minor;
  shippingChargedMinor: Minor;
  quantity: number;
}): Minor | null {
  const rate = params.rateBp / 10_000;
  if (!Number.isFinite(rate) || rate < 0 || rate >= 1) return null;
  const qty = Math.max(1, params.quantity);
  const requiredRevenue = (Number(params.flatFeesMinor) + Number(params.sellerCostsMinor)) / (1 - rate);
  const price = (requiredRevenue - Number(params.shippingChargedMinor)) / qty;
  if (!Number.isFinite(price) || price < 0) return null;
  return BigInt(Math.ceil(price - 1e-9));
}

/**
 * Selling price that produces the requested net margin on revenue.
 * margin = (revenue − fees − costs) ÷ revenue.
 */
export function solvePriceForMargin(params: {
  rateBp: number;
  flatFeesMinor: Minor;
  sellerCostsMinor: Minor;
  shippingChargedMinor: Minor;
  quantity: number;
  targetMarginPercent: number;
}): Minor | null {
  const rate = params.rateBp / 10_000;
  const margin = params.targetMarginPercent / 100;
  if (!Number.isFinite(rate) || rate < 0 || rate >= 1) return null;
  if (!Number.isFinite(margin) || margin < 0 || margin >= 1) return null;
  const denominator = 1 - rate - margin;
  if (denominator <= 0) return null;
  const requiredRevenue = (Number(params.flatFeesMinor) + Number(params.sellerCostsMinor)) / denominator;
  const qty = Math.max(1, params.quantity);
  const price = (requiredRevenue - Number(params.shippingChargedMinor)) / qty;
  if (!Number.isFinite(price) || price < 0) return null;
  return BigInt(Math.ceil(price - 1e-9));
}

/** Units required to cover a fixed cost at a known per-order contribution. */
export function unitsToCoverFixedCost(fixedCostMinor: Minor, contributionMinor: Minor): number | null {
  if (fixedCostMinor <= 0n) return 0;
  if (contributionMinor <= 0n) return null;
  return Number((fixedCostMinor + contributionMinor - 1n) / contributionMinor);
}

export interface SummarizeMarketplaceInput {
  marketplace: MarketplaceId;
  currency: CurrencyCode;
  quantity: number;
  revenueMinor: Minor;
  feeLines: MarketplaceFeeLine[];
  costLines: MarketplaceCostLine[];
  /** Sum of revenue-proportional fee rates, in basis points. */
  pricingRateBp: number;
  /** Sum of flat per-order fees already present in `feeLines`. */
  pricingFlatFeesMinor: Minor;
  shippingChargedMinor: Minor;
  targetMarginPercent: number;
  breakEvenUnits?: number | null;
  warnings?: string[];
}

/** Roll fee lines and seller costs into a consistent profit result. */
export function summarizeMarketplace(input: SummarizeMarketplaceInput): MarketplaceResult {
  const revenue = input.revenueMinor;
  const feeLines = input.feeLines.filter((line) => line.amountMinor !== 0n);
  const costLines = input.costLines.filter((line) => line.amountMinor !== 0n);
  const totalFees = sumMinor(feeLines.map((line) => line.amountMinor));
  const totalCosts = sumMinor(costLines.map((line) => line.amountMinor));
  const totalExpenses = totalFees + totalCosts;
  const netProfit = revenue - totalExpenses;
  const qty = Math.max(1, input.quantity);

  const solverParams = {
    rateBp: input.pricingRateBp,
    flatFeesMinor: input.pricingFlatFeesMinor,
    sellerCostsMinor: totalCosts,
    shippingChargedMinor: input.shippingChargedMinor,
    quantity: qty,
  };

  return {
    marketplace: input.marketplace,
    currency: input.currency,
    revenueMinor: revenue,
    feeLines,
    totalFeesMinor: totalFees,
    costLines,
    totalExpensesMinor: totalExpenses,
    netProfitMinor: netProfit,
    profitPerUnitMinor: netProfit / BigInt(qty),
    marginPercent: percentOf(netProfit, revenue),
    roiPercent: totalExpenses > 0n ? percentOf(netProfit, totalExpenses) : 0,
    effectiveFeePercent: percentOf(totalFees, revenue),
    breakEvenPriceMinor: solveBreakEvenPrice(solverParams),
    recommendedPriceMinor: solvePriceForMargin({ ...solverParams, targetMarginPercent: input.targetMarginPercent }),
    breakEvenUnits: input.breakEvenUnits ?? null,
    warnings: input.warnings ?? [],
  };
}
