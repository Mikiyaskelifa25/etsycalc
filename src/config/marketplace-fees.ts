/**
 * Default fee assumptions for the Amazon, eBay and Shopify calculators.
 *
 * IMPORTANT: marketplace fees depend on category, seller level, fulfilment
 * programme, buyer/seller country and current marketplace policy. The values
 * below are deliberately treated as EDITABLE EXAMPLE DEFAULTS, not as an
 * authoritative fee schedule. Each calculator shows the source pages, the date
 * these defaults were prepared, and lets the seller replace every rate before
 * relying on a result. Never hard-code a marketplace rate in a component.
 */
import type { CurrencyCode } from "./currencies";
import type { MarketplaceId } from "@/types/marketplace";

export const MARKETPLACE_FEE_SOURCES = {
  amazonReferral: "https://sell.amazon.com/pricing#referral-fees",
  amazonFulfillment: "https://sell.amazon.com/pricing#fulfillment-fees",
  amazonRevenueCalculator: "https://sellercentral.amazon.com/revcal",
  amazonStorage: "https://sell.amazon.com/pricing#storage-fees",
  ebaySellerFees: "https://www.ebay.com/sellercenter/fees",
  ebayPromoted: "https://www.ebay.com/sellercenter/advertising/promoted-listings",
  shopifyPricing: "https://www.shopify.com/pricing",
  shopifyPayments: "https://help.shopify.com/en/manual/payments/shopify-payments",
  shopifyTransactionFees: "https://help.shopify.com/en/manual/payments/transaction-fees",
} as const;

/** Date the example defaults in this file were prepared (not a fee verification). */
export const MARKETPLACE_DEFAULTS_PREPARED = "2026-12-12";
export const MARKETPLACE_DEFAULTS_VERSION = "2026-12-12.1";

export const MARKETPLACE_DEFAULTS_NOTICE =
  "These defaults are example starting points prepared on 2026-12-12 — they are not an official fee quote. Marketplace fees vary by category, seller level, region and programme. Edit every rate to match the current figure on the official fee page before relying on a result.";

export const MARKETPLACE_DISCLAIMER =
  "These marketplace calculations are estimates for planning purposes. Actual fees depend on the marketplace, category, seller level, fulfilment method, region, taxes and current policy. Always confirm the charge in your seller account and the official fee documentation before pricing a product.";

export type MarketplaceRegion = "US" | "UK" | "CA" | "AU";

export type ShopifyPlanId = "basic" | "shopify" | "advanced";
export type ShopifyPaymentProvider = "shopify-payments" | "third-party";

export interface AmazonRegionDefaults {
  /** Typical referral commission, editable in the UI. */
  referralFeeBp: number;
  /** Example FBA pick-and-pack fee per unit (enter your category's exact fee). */
  fulfillmentFeeMinor: bigint;
  /** Example monthly storage fee per unit (enter your product's exact fee). */
  storageFeePerUnitMinor: bigint;
}

export interface EbayRegionDefaults {
  finalValueFeeBp: number;
  perOrderFeeMinor: bigint;
  /** Monthly store subscription; 0 by default so no plan is assumed. */
  storeSubscriptionMonthlyMinor: bigint;
}

export interface ShopifyPlanDefaults {
  label: string;
  monthlySubscriptionMinor: bigint;
  /** Online payment processing percentage, when Shopify Payments is used. */
  paymentPercentBp: number;
  /** Online payment processing fixed fee, when Shopify Payments is used. */
  paymentFlatMinor: bigint;
  /** Extra fee Shopify charges for a third-party payment provider. */
  thirdPartyFeeBp: number;
}

export interface MarketplaceRegionConfig {
  code: MarketplaceRegion;
  label: string;
  currency: CurrencyCode;
  /** Matching Etsy bank-account country for the comparison tool. */
  etsyCountryCode: string;
  amazon: AmazonRegionDefaults;
  ebay: EbayRegionDefaults;
  shopify: Record<ShopifyPlanId, ShopifyPlanDefaults>;
}

export const MARKETPLACE_REGIONS: Record<MarketplaceRegion, MarketplaceRegionConfig> = {
  US: {
    code: "US",
    label: "United States (USD)",
    currency: "USD",
    etsyCountryCode: "US",
    amazon: { referralFeeBp: 1500, fulfillmentFeeMinor: 500n, storageFeePerUnitMinor: 50n },
    ebay: { finalValueFeeBp: 1325, perOrderFeeMinor: 30n, storeSubscriptionMonthlyMinor: 0n },
    shopify: {
      basic: { label: "Basic", monthlySubscriptionMinor: 3900n, paymentPercentBp: 290, paymentFlatMinor: 30n, thirdPartyFeeBp: 200 },
      shopify: { label: "Shopify", monthlySubscriptionMinor: 10500n, paymentPercentBp: 260, paymentFlatMinor: 30n, thirdPartyFeeBp: 100 },
      advanced: { label: "Advanced", monthlySubscriptionMinor: 39900n, paymentPercentBp: 240, paymentFlatMinor: 30n, thirdPartyFeeBp: 50 },
    },
  },
  UK: {
    code: "UK",
    label: "United Kingdom (GBP)",
    currency: "GBP",
    etsyCountryCode: "GB",
    amazon: { referralFeeBp: 1500, fulfillmentFeeMinor: 400n, storageFeePerUnitMinor: 40n },
    ebay: { finalValueFeeBp: 1280, perOrderFeeMinor: 30n, storeSubscriptionMonthlyMinor: 0n },
    shopify: {
      basic: { label: "Basic", monthlySubscriptionMinor: 2500n, paymentPercentBp: 270, paymentFlatMinor: 25n, thirdPartyFeeBp: 200 },
      shopify: { label: "Shopify", monthlySubscriptionMinor: 7900n, paymentPercentBp: 240, paymentFlatMinor: 25n, thirdPartyFeeBp: 100 },
      advanced: { label: "Advanced", monthlySubscriptionMinor: 25900n, paymentPercentBp: 220, paymentFlatMinor: 25n, thirdPartyFeeBp: 50 },
    },
  },
  CA: {
    code: "CA",
    label: "Canada (CAD)",
    currency: "CAD",
    etsyCountryCode: "CA",
    amazon: { referralFeeBp: 1500, fulfillmentFeeMinor: 600n, storageFeePerUnitMinor: 60n },
    ebay: { finalValueFeeBp: 1325, perOrderFeeMinor: 30n, storeSubscriptionMonthlyMinor: 0n },
    shopify: {
      basic: { label: "Basic", monthlySubscriptionMinor: 4900n, paymentPercentBp: 290, paymentFlatMinor: 30n, thirdPartyFeeBp: 200 },
      shopify: { label: "Shopify", monthlySubscriptionMinor: 14900n, paymentPercentBp: 260, paymentFlatMinor: 30n, thirdPartyFeeBp: 100 },
      advanced: { label: "Advanced", monthlySubscriptionMinor: 49900n, paymentPercentBp: 240, paymentFlatMinor: 30n, thirdPartyFeeBp: 50 },
    },
  },
  AU: {
    code: "AU",
    label: "Australia (AUD)",
    currency: "AUD",
    etsyCountryCode: "AU",
    amazon: { referralFeeBp: 1500, fulfillmentFeeMinor: 700n, storageFeePerUnitMinor: 70n },
    ebay: { finalValueFeeBp: 1340, perOrderFeeMinor: 30n, storeSubscriptionMonthlyMinor: 0n },
    shopify: {
      basic: { label: "Basic", monthlySubscriptionMinor: 4900n, paymentPercentBp: 290, paymentFlatMinor: 30n, thirdPartyFeeBp: 200 },
      shopify: { label: "Shopify", monthlySubscriptionMinor: 14900n, paymentPercentBp: 260, paymentFlatMinor: 30n, thirdPartyFeeBp: 100 },
      advanced: { label: "Advanced", monthlySubscriptionMinor: 49900n, paymentPercentBp: 240, paymentFlatMinor: 30n, thirdPartyFeeBp: 50 },
    },
  },
};

export const MARKETPLACE_REGION_LIST = Object.values(MARKETPLACE_REGIONS);

export function getMarketplaceRegion(code: MarketplaceRegion): MarketplaceRegionConfig {
  return MARKETPLACE_REGIONS[code];
}

export function marketplaceLabel(id: MarketplaceId): string {
  return { etsy: "Etsy", amazon: "Amazon", ebay: "eBay", shopify: "Shopify" }[id];
}
