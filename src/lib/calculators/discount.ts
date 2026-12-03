/**
 * Discount engine: what a sale-price promotion actually does to profit once
 * Etsy's percentage fees are recomputed on the discounted order total.
 */
import { mulBasisPoints, percentOf, type Minor } from "@/lib/money";

export interface DiscountInput {
  basePriceMinor: Minor;
  /** Discount in percent (0–100). */
  discountPercent: number;
  quantity: number;
  shippingChargedMinor: Minor;
  shippingActualMinor: Minor;
  /** Total per-order costs excluding shipping: items + packaging + labor + other. */
  costsMinor: Minor;
  /** Revenue-proportional fee rate (transaction + processing % + regulatory + ads %). */
  rateSumBp: number;
  /** Flat fees per order (processing flat fee + listing fee allocation). */
  flatFeesMinor: Minor;
}

export interface DiscountResult {
  originalPriceMinor: Minor;
  discountedPriceMinor: Minor;
  originalRevenueMinor: Minor;
  discountedRevenueMinor: Minor;
  originalFeesMinor: Minor;
  discountedFeesMinor: Minor;
  originalProfitMinor: Minor;
  discountedProfitMinor: Minor;
  /** original profit − discounted profit (positive when the discount costs you money). */
  profitDifferenceMinor: Minor;
  originalMarginPercent: number;
  discountedMarginPercent: number;
  /** True when the discounted order still makes money. */
  stillProfitable: boolean;
}

function orderEconomics(
  priceMinor: Minor,
  input: DiscountInput,
): { revenue: Minor; fees: Minor; profit: Minor; margin: number } {
  const qty = BigInt(Math.max(1, input.quantity));
  const revenue = priceMinor * qty + input.shippingChargedMinor;
  const fees = mulBasisPoints(revenue, input.rateSumBp) + input.flatFeesMinor;
  const costs = input.costsMinor + input.shippingActualMinor;
  const profit = revenue - fees - costs;
  return { revenue, fees, profit, margin: percentOf(profit, revenue) };
}

export function computeDiscount(input: DiscountInput): DiscountResult {
  if (input.discountPercent < 0 || input.discountPercent > 100) {
    throw new Error("Discount must be between 0% and 100%.");
  }
  const original = orderEconomics(input.basePriceMinor, input);
  const discountedPrice = mulBasisPoints(input.basePriceMinor, 10_000 - Math.round(input.discountPercent * 100));
  const discounted = orderEconomics(discountedPrice, input);

  return {
    originalPriceMinor: input.basePriceMinor,
    discountedPriceMinor: discountedPrice,
    originalRevenueMinor: original.revenue,
    discountedRevenueMinor: discounted.revenue,
    originalFeesMinor: original.fees,
    discountedFeesMinor: discounted.fees,
    originalProfitMinor: original.profit,
    discountedProfitMinor: discounted.profit,
    profitDifferenceMinor: original.profit - discounted.profit,
    originalMarginPercent: original.margin,
    discountedMarginPercent: discounted.margin,
    stillProfitable: discounted.profit > 0n,
  };
}
