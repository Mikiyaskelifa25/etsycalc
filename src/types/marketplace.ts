/** Shared result shapes for the Amazon, eBay, Shopify and comparison engines. */
import type { CurrencyCode } from "@/config/currencies";

export type MarketplaceId = "etsy" | "amazon" | "ebay" | "shopify";

export interface MarketplaceFeeLine {
  /** Stable identifier for analytics/tests, e.g. "referral". */
  kind: string;
  label: string;
  amountMinor: bigint;
  /** Human-readable "how this was computed" string. */
  formula: string;
  note?: string;
}

export interface MarketplaceCostLine {
  label: string;
  amountMinor: bigint;
}

export interface MarketplaceResult {
  marketplace: MarketplaceId;
  currency: CurrencyCode;
  revenueMinor: bigint;
  feeLines: MarketplaceFeeLine[];
  totalFeesMinor: bigint;
  costLines: MarketplaceCostLine[];
  /** Marketplace fees plus every seller cost (not just fees). */
  totalExpensesMinor: bigint;
  netProfitMinor: bigint;
  profitPerUnitMinor: bigint;
  marginPercent: number;
  /** Net profit ÷ total expenses × 100. */
  roiPercent: number;
  effectiveFeePercent: number;
  /** Selling price at which net profit is zero, for the entered costs. */
  breakEvenPriceMinor: bigint | null;
  /** Selling price that hits the requested net margin. */
  recommendedPriceMinor: bigint | null;
  /** Orders/units needed to cover the fixed cost entered, when provided. */
  breakEvenUnits: number | null;
  warnings: string[];
}
