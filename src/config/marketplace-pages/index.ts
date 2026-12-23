import { AMAZON_HUB, AMAZON_PAGES } from "./amazon";
import { COMPARISON_PAGE } from "./comparison";
import { EBAY_HUB, EBAY_PAGES } from "./ebay";
import { SHOPIFY_HUB, SHOPIFY_PAGES } from "./shopify";
import type { MarketplaceHubContent, MarketplacePageContent } from "./types";

export type MarketplaceContentId = "amazon" | "ebay" | "shopify";

export const MARKETPLACE_PAGES: Record<MarketplaceContentId, MarketplacePageContent[]> = {
  amazon: AMAZON_PAGES,
  ebay: EBAY_PAGES,
  shopify: SHOPIFY_PAGES,
};

export const MARKETPLACE_HUB_CONTENT: Record<MarketplaceContentId, MarketplaceHubContent> = {
  amazon: AMAZON_HUB,
  ebay: EBAY_HUB,
  shopify: SHOPIFY_HUB,
};

export function getMarketplacePage(
  marketplace: MarketplaceContentId,
  slug: string,
): MarketplacePageContent | undefined {
  return MARKETPLACE_PAGES[marketplace].find((page) => page.slug === slug);
}

export { AMAZON_HUB, AMAZON_PAGES, COMPARISON_PAGE, EBAY_HUB, EBAY_PAGES, SHOPIFY_HUB, SHOPIFY_PAGES };
export type { MarketplaceHubContent, MarketplacePageContent };
