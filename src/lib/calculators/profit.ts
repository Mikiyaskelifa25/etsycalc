/**
 * Profit engine: rolls fees, product costs, labor, shipping and advertising
 * into a net-profit result for a single order (optionally multi-item).
 */
import type { CurrencyCode } from "@/config/currencies";
import { formatMoney, mulDivRound, percentOf, sumMinor, type Minor } from "@/lib/money";
import { calculateEtsyFees, type EtsyFeeInput, type EtsyFeeResult } from "./etsy-fees";

export interface ProfitCostInput {
  /** Wholesale/resale cost of the finished product, per item (0 for makers). */
  productCostMinor: Minor;
  /** Raw materials, per item. */
  materialsMinor: Minor;
  /** Packaging, per order. */
  packagingMinor: Minor;
  /** What you actually pay to ship, per order. */
  shippingActualMinor: Minor;
  /** Labor minutes per item. */
  laborMinutes: number;
  /** Hourly labor rate. */
  hourlyRateMinor: Minor;
  /** Other per-order expenses (fees for tools, inserts, thank-you cards…). */
  otherExpensesMinor: Minor;
  /** Per-order advertising spend (Etsy Ads + other promotions). */
  advertisingSpendMinor: Minor;
}

export interface ProfitInput extends ProfitCostInput {
  quantity: number;
  fees: EtsyFeeResult;
}

export interface ExpenseLine {
  label: string;
  amountMinor: Minor;
  kind: "fees" | "product" | "labor" | "shipping" | "advertising" | "other";
}

export interface ProfitResult {
  revenueMinor: Minor;
  totalFeesMinor: Minor;
  productCostsMinor: Minor;
  laborMinor: Minor;
  shippingCostMinor: Minor;
  advertisingMinor: Minor;
  otherCostsMinor: Minor;
  totalExpensesMinor: Minor;
  netProfitMinor: Minor;
  profitPerItemMinor: Minor;
  /** Net profit ÷ revenue × 100. */
  marginPercent: number;
  /** Estimated payout from Etsy: revenue − Etsy fees (before your costs). */
  proceedsMinor: Minor;
  /** Total expenses as a share of revenue. */
  expensePercent: number;
  isProfitable: boolean;
  expenseLines: ExpenseLine[];
}

export function computeProfit(input: ProfitInput): ProfitResult {
  if (!Number.isInteger(input.quantity) || input.quantity < 1) {
    throw new Error("Quantity must be at least 1.");
  }
  const qty = BigInt(input.quantity);
  const revenue = input.fees.orderTotalMinor;

  const productCosts = (input.productCostMinor + input.materialsMinor) * qty + input.packagingMinor;
  const labor = mulDivRound(input.hourlyRateMinor, BigInt(input.laborMinutes), 60n) * qty;
  const shippingCost = input.shippingActualMinor;
  const advertising = input.advertisingSpendMinor;
  const otherCosts = input.otherExpensesMinor;

  const totalFees = input.fees.totalFeesMinor;
  const totalExpenses = sumMinor([totalFees, productCosts, labor, shippingCost, advertising, otherCosts]);
  const netProfit = revenue - totalExpenses;

  const expenseLines: ExpenseLine[] = (
    [
      { label: "Etsy fees", amountMinor: totalFees, kind: "fees" },
      { label: "Product & materials", amountMinor: productCosts, kind: "product" },
      { label: "Labor", amountMinor: labor, kind: "labor" },
      { label: "Shipping cost", amountMinor: shippingCost, kind: "shipping" },
      { label: "Advertising", amountMinor: advertising, kind: "advertising" },
      { label: "Other expenses", amountMinor: otherCosts, kind: "other" },
    ] as ExpenseLine[]
  ).filter((l) => l.amountMinor !== 0n);

  return {
    revenueMinor: revenue,
    totalFeesMinor: totalFees,
    productCostsMinor: productCosts,
    laborMinor: labor,
    shippingCostMinor: shippingCost,
    advertisingMinor: advertising,
    otherCostsMinor: otherCosts,
    totalExpensesMinor: totalExpenses,
    netProfitMinor: netProfit,
    profitPerItemMinor: netProfit / qty,
    marginPercent: percentOf(netProfit, revenue),
    proceedsMinor: revenue - totalFees,
    expensePercent: percentOf(totalExpenses, revenue),
    isProfitable: netProfit > 0n,
    expenseLines,
  };
}

/**
 * Convenience wrapper: run the fee engine and the profit rollup in one call.
 */
export function calculateProfit(
  feeInput: EtsyFeeInput,
  costs: ProfitCostInput,
): { fees: EtsyFeeResult; profit: ProfitResult } {
  const fees = calculateEtsyFees(feeInput);
  const profit = computeProfit({ ...costs, quantity: feeInput.quantity, fees });
  return { fees, profit };
}

/** "Out of every 100 units of revenue, you keep X" — returns X per 100. */
export function keptPer100(netProfitMinor: Minor, revenueMinor: Minor, digits: number): number {
  if (revenueMinor <= 0n) return 0;
  const per100 = (Number(netProfitMinor) * 100) / Number(revenueMinor);
  return Math.round(per100 * 10 ** digits) / 10 ** digits;
}

/** Formatted "Out of every $100…" sentence fragment. */
export function keptPer100Sentence(
  netProfitMinor: Minor,
  revenueMinor: Minor,
  currency: CurrencyCode,
): string {
  if (revenueMinor <= 0n) return "—";
  const digits = currency === "JPY" || currency === "VND" ? 0 : 2;
  const per100 = keptPer100(netProfitMinor, revenueMinor, digits);
  if (per100 <= 0) return "0 — you currently lose money on this order";
  return formatMoney(BigInt(Math.round(per100 * 10 ** digits)), currency);
}
