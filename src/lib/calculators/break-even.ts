/**
 * Break-even engine: how many orders (and how much revenue) a shop needs to
 * recover startup costs and ongoing fixed costs.
 */
import { mulBasisPoints, sumMinor, type Minor } from "@/lib/money";

export interface BreakEvenInput {
  /** One-time startup investment (equipment, supplies, branding…). */
  startupCostMinor: Minor;
  /** Fixed costs per month (subscriptions, studio rent, software…). */
  fixedMonthlyCostMinor: Minor;
  /** Price per item. */
  priceMinor: Minor;
  /** Items per order. */
  quantityPerOrder: number;
  shippingChargedMinor: Minor;
  shippingActualMinor: Minor;
  /** Product + materials + packaging per item. */
  itemCostsMinor: Minor;
  /** Other variable costs per order. */
  otherVariableMinor: Minor;
  /** Revenue-proportional fees (transaction + processing % + regulatory + ads %). */
  rateSumBp: number;
  /** Flat fees per order (processing flat fee + listing fee allocation). */
  flatFeesMinor: Minor;
  /** Assumed orders per month (for the time estimate). Optional. */
  expectedOrdersPerMonth: number | null;
}

export interface BreakEvenResult {
  /** Money each order adds toward fixed costs, after fees and variable costs. */
  contributionPerOrderMinor: Minor;
  breakEvenOrders: number | null;
  breakEvenRevenueMinor: Minor | null;
  /** Contribution after covering monthly fixed costs at the assumed sales rate. */
  contributionWithFixedMinor: Minor | null;
  breakEvenOrdersWithFixed: number | null;
  monthsToBreakEven: number | null;
  infeasibleReason: string | null;
}

export function computeBreakEven(input: BreakEvenInput): BreakEvenResult {
  const qty = BigInt(Math.max(1, input.quantityPerOrder));
  const orderRevenue = input.priceMinor * qty + input.shippingChargedMinor;

  const proportionalFees = mulBasisPoints(orderRevenue, input.rateSumBp);
  const variableCosts = sumMinor([
    input.itemCostsMinor * qty,
    input.shippingActualMinor,
    input.otherVariableMinor,
    proportionalFees,
    input.flatFeesMinor,
  ]);
  const contribution = orderRevenue - variableCosts;

  if (contribution <= 0n) {
    return {
      contributionPerOrderMinor: contribution,
      breakEvenOrders: null,
      breakEvenRevenueMinor: null,
      contributionWithFixedMinor: null,
      breakEvenOrdersWithFixed: null,
      monthsToBreakEven: null,
      infeasibleReason:
        "Each order loses money after fees and variable costs, so break-even is impossible at this price. Raise your price or cut costs.",
    };
  }

  const breakEvenOrders = input.startupCostMinor > 0n
    ? Number((input.startupCostMinor + contribution - 1n) / contribution)
    : 0;

  const result: BreakEvenResult = {
    contributionPerOrderMinor: contribution,
    breakEvenOrders,
    breakEvenRevenueMinor: orderRevenue * BigInt(breakEvenOrders),
    contributionWithFixedMinor: null,
    breakEvenOrdersWithFixed: null,
    monthsToBreakEven: null,
    infeasibleReason: null,
  };

  const orders = input.expectedOrdersPerMonth;
  if (orders !== null && orders > 0) {
    const monthlyOrders = BigInt(Math.floor(orders));
    const monthlyContribution = contribution * monthlyOrders - input.fixedMonthlyCostMinor;
    if (monthlyContribution <= 0n) {
      result.infeasibleReason =
        "At your assumed sales rate, monthly contribution does not cover your fixed monthly costs. Increase sales, cut fixed costs, or improve the margin.";
      return result;
    }
    // ceil(startup ÷ (contribution − fixed/ordersPerMonth)) without fractions:
    // = ceil(startup × N ÷ monthlyContribution)
    const ordersWithFixed = Number(
      (input.startupCostMinor * monthlyOrders + monthlyContribution - 1n) / monthlyContribution,
    );
    result.contributionWithFixedMinor = monthlyContribution / monthlyOrders;
    result.breakEvenOrdersWithFixed = ordersWithFixed;
    result.monthsToBreakEven = Math.round((ordersWithFixed / orders) * 10) / 10;
  }
  return result;
}
