/**
 * Monthly profit engine: scales a per-order model to a month and a year.
 */
import { mulBasisPoints, percentOf, sumMinor, type Minor } from "@/lib/money";

export interface MonthlyProfitInput {
  ordersPerMonth: number;
  /** Average revenue per order (item price + shipping charged). */
  averageOrderRevenueMinor: Minor;
  /** Average product/material/packaging cost per order. */
  averageProductCostMinor: Minor;
  /** Revenue-proportional fee rate (transaction + processing % + regulatory + ads %). */
  feeRateBp: number;
  /** Flat fees per order (processing flat fee + listing allocation). */
  flatFeePerOrderMinor: Minor;
  adsSpendMinor: Minor;
  fixedMonthlyCostMinor: Minor;
  otherMonthlyMinor: Minor;
}

export interface MonthlyProfitResult {
  revenueMinor: Minor;
  feesMinor: Minor;
  productCostsMinor: Minor;
  adsMinor: Minor;
  fixedMinor: Minor;
  otherMinor: Minor;
  totalExpensesMinor: Minor;
  netProfitMinor: Minor;
  marginPercent: number;
  profitPerOrderMinor: Minor;
  yearlyProfitMinor: Minor;
}

export function computeMonthlyProfit(input: MonthlyProfitInput): MonthlyProfitResult {
  if (!Number.isInteger(input.ordersPerMonth) || input.ordersPerMonth < 0 || input.ordersPerMonth > 1_000_000) {
    throw new Error("Orders per month must be a whole number between 0 and 1,000,000.");
  }
  const orders = BigInt(Math.max(0, input.ordersPerMonth));
  const revenue = input.averageOrderRevenueMinor * orders;
  const fees = mulBasisPoints(revenue, input.feeRateBp) + input.flatFeePerOrderMinor * orders;
  const productCosts = input.averageProductCostMinor * orders;

  const ads = input.adsSpendMinor;
  const fixed = input.fixedMonthlyCostMinor;
  const other = input.otherMonthlyMinor;
  const totalExpenses = sumMinor([fees, productCosts, ads, fixed, other]);
  const netProfit = revenue - totalExpenses;

  return {
    revenueMinor: revenue,
    feesMinor: fees,
    productCostsMinor: productCosts,
    adsMinor: ads,
    fixedMinor: fixed,
    otherMinor: other,
    totalExpensesMinor: totalExpenses,
    netProfitMinor: netProfit,
    marginPercent: percentOf(netProfit, revenue),
    profitPerOrderMinor: orders > 0n ? netProfit / orders : 0n,
    yearlyProfitMinor: netProfit * 12n,
  };
}
