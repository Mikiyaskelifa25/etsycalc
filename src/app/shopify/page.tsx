import { MarketplaceHubPage } from "@/components/layout/marketplace-hub-page";
import { SHOPIFY_HUB } from "@/config/marketplace-pages";
import { buildMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = buildMetadata({
  title: SHOPIFY_HUB.title,
  description: SHOPIFY_HUB.description,
  path: SHOPIFY_HUB.path,
  keywords: SHOPIFY_HUB.keywords,
});

export default function ShopifyHubPage() {
  return <MarketplaceHubPage id="shopify" content={SHOPIFY_HUB} />;
}
