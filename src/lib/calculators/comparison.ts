/**
 * Marketplace profit comparison. Takes the results of the individual engines
 * and ranks them on the same revenue basis, so the comparison page cannot
 * drift away from the calculators it links to.
 */
import { marketplaceLabel } from "@/config/marketplace-fees";
import type { MarketplaceId, MarketplaceResult } from "@/types/marketplace";

export interface ComparisonRow {
  marketplace: MarketplaceId;
  label: string;
  netProfitMinor: bigint;
  profitPerUnitMinor: bigint;
  marginPercent: number;
  roiPercent: number;
  totalFeesMinor: bigint;
  effectiveFeePercent: number;
  breakEvenPriceMinor: bigint | null;
  rank: number;
  /** Difference from the best net profit (0 or negative). */
  differenceFromBestMinor: bigint;
  /** Difference from Etsy, when Etsy is part of the comparison. */
  differenceFromEtsyMinor: bigint | null;
}

export interface MarketplaceComparisonResult {
  rows: ComparisonRow[];
  bestProfit: ComparisonRow | null;
  bestMargin: ComparisonRow | null;
  lowestFees: ComparisonRow | null;
  spreadMinor: bigint;
  /** All results must share a currency for a like-for-like comparison. */
  comparable: boolean;
  warnings: string[];
}

export function compareMarketplaces(results: MarketplaceResult[]): MarketplaceComparisonResult {
  const warnings: string[] = [];
  const currencies = new Set(results.map((result) => result.currency));
  const comparable = currencies.size <= 1;
  if (!comparable) {
    warnings.push("These results use different currencies. Convert them to one currency before comparing profit.");
  }
  if (results.length < 2) {
    warnings.push("Add at least two marketplaces to compare.");
  }

  const sorted = [...results].sort((a, b) => {
    if (a.netProfitMinor !== b.netProfitMinor) return a.netProfitMinor > b.netProfitMinor ? -1 : 1;
    if (a.totalFeesMinor !== b.totalFeesMinor) return a.totalFeesMinor < b.totalFeesMinor ? -1 : 1;
    return a.marketplace.localeCompare(b.marketplace);
  });

  const etsy = sorted.find((result) => result.marketplace === "etsy");
  const bestProfitMinor = sorted[0]?.netProfitMinor ?? 0n;
  const worstProfitMinor = sorted[sorted.length - 1]?.netProfitMinor ?? 0n;

  const rows: ComparisonRow[] = sorted.map((result, index) => ({
    marketplace: result.marketplace,
    label: marketplaceLabel(result.marketplace),
    netProfitMinor: result.netProfitMinor,
    profitPerUnitMinor: result.profitPerUnitMinor,
    marginPercent: result.marginPercent,
    roiPercent: result.roiPercent,
    totalFeesMinor: result.totalFeesMinor,
    effectiveFeePercent: result.effectiveFeePercent,
    breakEvenPriceMinor: result.breakEvenPriceMinor,
    rank: index + 1,
    differenceFromBestMinor: result.netProfitMinor - bestProfitMinor,
    differenceFromEtsyMinor: etsy ? result.netProfitMinor - etsy.netProfitMinor : null,
  }));

  const byMargin = [...rows].sort((a, b) => b.marginPercent - a.marginPercent);
  const byFees = [...rows].sort((a, b) => {
    if (a.totalFeesMinor === b.totalFeesMinor) return 0;
    return a.totalFeesMinor < b.totalFeesMinor ? -1 : 1;
  });

  if (rows.some((row) => row.netProfitMinor < 0n)) {
    warnings.push("At least one marketplace shows a loss at the entered costs and fees. Review that marketplace's assumptions.");
  }

  return {
    rows,
    bestProfit: rows[0] ?? null,
    bestMargin: byMargin[0] ?? null,
    lowestFees: byFees[0] ?? null,
    spreadMinor: bestProfitMinor - worstProfitMinor,
    comparable,
    warnings,
  };
}
