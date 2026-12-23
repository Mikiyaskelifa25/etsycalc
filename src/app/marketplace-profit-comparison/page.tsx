import { MarketplacePageCalculator } from "@/components/calculators/marketplace-page-calculator";
import {
  AMAZON_SOURCES,
  EBAY_SOURCES,
  MarketplaceCalculatorPageShell,
  SHOPIFY_SOURCES,
} from "@/components/layout/marketplace-calculator-page-shell";
import { COMPARISON_PAGE } from "@/config/marketplace-pages";
import { FEE_SOURCES } from "@/config/etsy-fees";
import { buildMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = buildMetadata({
  title: COMPARISON_PAGE.title,
  description: COMPARISON_PAGE.description,
  path: COMPARISON_PAGE.path,
  keywords: COMPARISON_PAGE.keywords,
});

const SOURCES = [
  { label: "Etsy fees", href: FEE_SOURCES.feesArticle },
  ...AMAZON_SOURCES,
  ...EBAY_SOURCES,
  ...SHOPIFY_SOURCES,
];

export default function MarketplaceProfitComparisonPage() {
  return (
    <MarketplaceCalculatorPageShell
      name={COMPARISON_PAGE.name}
      path={COMPARISON_PAGE.path}
      intro={COMPARISON_PAGE.intro}
      sections={COMPARISON_PAGE.sections}
      faqs={COMPARISON_PAGE.faqs}
      relatedPaths={COMPARISON_PAGE.relatedPaths}
      webAppDescription={COMPARISON_PAGE.webAppDescription}
      sources={SOURCES}
    >
      <MarketplacePageCalculator
        calculator={COMPARISON_PAGE.calculator}
        marketplace="amazon"
        slug={COMPARISON_PAGE.slug}
      />
    </MarketplaceCalculatorPageShell>
  );
}
