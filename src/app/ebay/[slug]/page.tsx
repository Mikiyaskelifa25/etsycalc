import { MarketplacePageCalculator } from "@/components/calculators/marketplace-page-calculator";
import {
  EBAY_SOURCES,
  MarketplaceCalculatorPageShell,
} from "@/components/layout/marketplace-calculator-page-shell";
import { EBAY_HUB, EBAY_PAGES, getMarketplacePage } from "@/config/marketplace-pages";
import { getMarketplaceToolsByPaths } from "@/config/marketplace-tools";
import { buildMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export function generateStaticParams() {
  return EBAY_PAGES.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = getMarketplacePage("ebay", slug);
  if (!page) return {};
  return buildMetadata({
    title: page.title,
    description: page.description,
    path: page.path,
    keywords: page.keywords,
  });
}

export default async function EbayCalculatorPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = getMarketplacePage("ebay", slug);
  if (!page) notFound();

  const tool = getMarketplaceToolsByPaths([page.path])[0];

  return (
    <MarketplaceCalculatorPageShell
      name={page.name}
      path={page.path}
      hubName={EBAY_HUB.name}
      hubPath={EBAY_HUB.path}
      intro={page.intro}
      sections={page.sections}
      faqs={page.faqs}
      relatedPaths={page.relatedPaths}
      webAppDescription={page.webAppDescription}
      sources={EBAY_SOURCES}
    >
      <MarketplacePageCalculator
        calculator={page.calculator}
        marketplace="ebay"
        phase={tool?.phase}
        slug={page.slug}
      />
    </MarketplaceCalculatorPageShell>
  );
}
