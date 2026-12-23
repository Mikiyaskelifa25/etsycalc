import { MarketplaceHubPage } from "@/components/layout/marketplace-hub-page";
import { AMAZON_HUB } from "@/config/marketplace-pages";
import { buildMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = buildMetadata({
  title: AMAZON_HUB.title,
  description: AMAZON_HUB.description,
  path: AMAZON_HUB.path,
  keywords: AMAZON_HUB.keywords,
});

export default function AmazonHubPage() {
  return <MarketplaceHubPage id="amazon" content={AMAZON_HUB} />;
}
