import { AdSlot } from "@/components/layout/ad-slot";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { MarketplaceRelatedTools } from "@/components/calculators/marketplace-related-tools";
import { BlockRenderer } from "@/components/content/block-renderer";
import { DisclaimerNote, FaqList } from "@/components/content/sections";
import { JsonLd } from "@/components/seo/json-ld";
import {
  MARKETPLACE_DEFAULTS_PREPARED,
  MARKETPLACE_DISCLAIMER,
  MARKETPLACE_FEE_SOURCES,
} from "@/config/marketplace-fees";
import { getMarketplaceToolsByPaths } from "@/config/marketplace-tools";
import type { MarketplaceContentId } from "@/config/marketplace-pages";
import type { MarketplaceHubContent } from "@/config/marketplace-pages/types";
import { site } from "@/config/site";
import { breadcrumbSchema, faqPageSchema } from "@/lib/seo/schema";
import Link from "next/link";

const HUB_SOURCES: Record<MarketplaceContentId, { label: string; href: string }[]> = {
  amazon: [
    { label: "Amazon referral fees", href: MARKETPLACE_FEE_SOURCES.amazonReferral },
    { label: "Amazon fulfilment fees", href: MARKETPLACE_FEE_SOURCES.amazonFulfillment },
    { label: "Amazon storage fees", href: MARKETPLACE_FEE_SOURCES.amazonStorage },
  ],
  ebay: [
    { label: "eBay seller fees", href: MARKETPLACE_FEE_SOURCES.ebaySellerFees },
    { label: "Promoted Listings", href: MARKETPLACE_FEE_SOURCES.ebayPromoted },
  ],
  shopify: [
    { label: "Shopify plans", href: MARKETPLACE_FEE_SOURCES.shopifyPricing },
    { label: "Shopify Payments", href: MARKETPLACE_FEE_SOURCES.shopifyPayments },
    { label: "Transaction fees", href: MARKETPLACE_FEE_SOURCES.shopifyTransactionFees },
  ],
};

export function MarketplaceHubPage({
  id,
  content,
}: {
  id: MarketplaceContentId;
  content: MarketplaceHubContent;
}) {
  const trail = [
    { name: "Home", path: "/" },
    { name: content.name, path: content.path },
  ];
  const tools = getMarketplaceToolsByPaths(content.toolPaths);
  const sources = HUB_SOURCES[id];

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: content.title,
    description: content.description,
    url: `${site.url}${content.path}`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: tools.map((tool, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${site.url}${tool.path}`,
        name: tool.name,
      })),
    },
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={trail} />
      <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{content.title}</h1>
      <div className="mt-4 max-w-3xl space-y-3">
        {content.intro.map((paragraph) => (
          <p key={paragraph.slice(0, 40)} className="leading-relaxed text-ink-soft">
            {paragraph}
          </p>
        ))}
      </div>

      <MarketplaceRelatedTools
        paths={content.toolPaths}
        title={`${content.name} calculators`}
      />

      <AdSlot placement="calculator" className="mt-12" />

      <div className="max-w-3xl">
        <BlockRenderer blocks={content.sections} />
      </div>

      <section className="mt-10 max-w-3xl">
        <h2 className="text-xl font-bold text-ink sm:text-2xl">Frequently asked questions</h2>
        <FaqList faqs={content.faqs} />
      </section>

      <div className="mt-8 max-w-3xl space-y-3">
        <DisclaimerNote text={MARKETPLACE_DISCLAIMER} />
        <p className="text-xs leading-relaxed text-ink-faint">
          Example fee assumptions prepared {MARKETPLACE_DEFAULTS_PREPARED}. Marketplace fees vary by category, seller
          level, region and programme — confirm current figures with the official sources before acting:{" "}
          {sources.map((source, index) => (
            <span key={source.href}>
              {index > 0 ? ", " : ""}
              <Link
                className="underline underline-offset-2 hover:text-brand"
                href={source.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {source.label}
              </Link>
            </span>
          ))}
          .
        </p>
      </div>

      <JsonLd data={[breadcrumbSchema(trail), faqPageSchema(content.faqs), collectionSchema]} />
    </div>
  );
}
