import { MarketplaceHubPage } from "@/components/layout/marketplace-hub-page";
import { EBAY_HUB } from "@/config/marketplace-pages";
import { buildMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = buildMetadata({
  title: EBAY_HUB.title,
  description: EBAY_HUB.description,
  path: EBAY_HUB.path,
  keywords: EBAY_HUB.keywords,
});

export default function EbayHubPage() {
  return <MarketplaceHubPage id="ebay" content={EBAY_HUB} />;
}
