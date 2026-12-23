import { MarketplacePageCalculator } from "@/components/calculators/marketplace-page-calculator";
import {
  MarketplaceCalculatorPageShell,
  SHOPIFY_SOURCES,
} from "@/components/layout/marketplace-calculator-page-shell";
import { SHOPIFY_HUB, SHOPIFY_PAGES, getMarketplacePage } from "@/config/marketplace-pages";
import { getMarketplaceToolsByPaths } from "@/config/marketplace-tools";
import { buildMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export function generateStaticParams() {
  return SHOPIFY_PAGES.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = getMarketplacePage("shopify", slug);
  if (!page) return {};
  return buildMetadata({
    title: page.title,
    description: page.description,
    path: page.path,
    keywords: page.keywords,
  });
}

export default async function ShopifyCalculatorPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = getMarketplacePage("shopify", slug);
  if (!page) notFound();

  const tool = getMarketplaceToolsByPaths([page.path])[0];

  return (
    <MarketplaceCalculatorPageShell
      name={page.name}
      path={page.path}
      hubName={SHOPIFY_HUB.name}
      hubPath={SHOPIFY_HUB.path}
      intro={page.intro}
      sections={page.sections}
      faqs={page.faqs}
      relatedPaths={page.relatedPaths}
      webAppDescription={page.webAppDescription}
      sources={SHOPIFY_SOURCES}
    >
      <MarketplacePageCalculator
        calculator={page.calculator}
        marketplace="shopify"
        phase={tool?.phase}
        slug={page.slug}
      />
    </MarketplaceCalculatorPageShell>
  );
}
