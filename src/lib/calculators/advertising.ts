/**
 * Advertising engine: ROAS, ACOS, cost per sale, profit after advertising and
 * the break-even ROAS — the ROAS at which profit after ads hits zero.
 *
 * ROAS = attributed revenue ÷ ad spend (revenue-based, not profit).
 */
import { percentOf, type Minor } from "@/lib/money";

export interface RoasInput {
  adSpendMinor: Minor;
  attributedRevenueMinor: Minor;
  attributedOrders: number;
  /** Costs of goods for the attributed sales (items + shipping + labor…). */
  productCostsMinor: Minor;
  /** Etsy fees for the attributed sales. */
  feesMinor: Minor;
}

export interface RoasResult {
  /** False when ad spend is zero — ROAS is undefined then, not 0. */
  hasSpend: boolean;
  roas: number | null;
  /** Ad spend ÷ attributed revenue × 100 (ACOS). */
  acosPercent: number | null;
  costPerSaleMinor: Minor | null;
  profitAfterAdsMinor: Minor;
  /** Maximum ad spend that keeps profit at zero. */
  breakEvenAdSpendMinor: Minor;
  /** Revenue ÷ break-even spend. Null when ads can never be profitable. */
  breakEvenRoas: number | null;
  adsCannotBeProfitable: boolean;
}

export function computeRoas(input: RoasInput): RoasResult {
  const spend = Number(input.adSpendMinor);
  const revenue = Number(input.attributedRevenueMinor);
  const hasSpend = spend > 0;
  const contributionBeforeAds = revenue - Number(input.productCostsMinor) - Number(input.feesMinor);
  const profitAfterAds = Math.round(contributionBeforeAds) - Math.round(spend);

  const breakEvenAdSpendMinor = BigInt(Math.max(0, Math.round(contributionBeforeAds)));
  const adsCannotBeProfitable = contributionBeforeAds <= 0;

  return {
    hasSpend,
    roas: hasSpend ? revenue / spend : null,
    acosPercent: revenue > 0 && hasSpend ? (spend * 100) / revenue : null,
    costPerSaleMinor:
      input.attributedOrders > 0 && hasSpend
        ? BigInt(Math.round(spend / input.attributedOrders))
        : null,
    profitAfterAdsMinor: BigInt(profitAfterAds),
    breakEvenAdSpendMinor,
    breakEvenRoas: !adsCannotBeProfitable && revenue > 0 ? revenue / Math.max(1, Number(breakEvenAdSpendMinor)) : null,
    adsCannotBeProfitable,
  };
}

/** Advertising cost percentage = spend ÷ revenue × 100 (Etsy-style ACOS). */
export function adCostPercent(spendMinor: Minor, revenueMinor: Minor): number {
  return percentOf(spendMinor, revenueMinor);
}
