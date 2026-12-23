import { AdSlot } from "@/components/layout/ad-slot";
import { Breadcrumbs, type BreadcrumbItem } from "@/components/layout/breadcrumbs";
import { MarketplaceRelatedTools } from "@/components/calculators/marketplace-related-tools";
import { BlockRenderer } from "@/components/content/block-renderer";
import { DisclaimerNote, FaqList } from "@/components/content/sections";
import { JsonLd } from "@/components/seo/json-ld";
import {
  MARKETPLACE_DEFAULTS_PREPARED,
  MARKETPLACE_DISCLAIMER,
  MARKETPLACE_FEE_SOURCES,
} from "@/config/marketplace-fees";
import { breadcrumbSchema, faqPageSchema, webApplicationSchema } from "@/lib/seo/schema";
import type { Block, Faq } from "@/types/content";
import Link from "next/link";
import type { ReactNode } from "react";

export function MarketplaceCalculatorPageShell({
  name,
  path,
  hubName,
  hubPath,
  intro,
  children,
  sections,
  faqs,
  relatedPaths,
  webAppDescription,
  sources,
}: {
  name: string;
  path: string;
  hubName?: string;
  hubPath?: string;
  intro: string[];
  children: ReactNode;
  sections: Block[];
  faqs: Faq[];
  relatedPaths: string[];
  webAppDescription: string;
  sources: { label: string; href: string }[];
}) {
  const trail: BreadcrumbItem[] = [
    { name: "Home", path: "/" },
    ...(hubName && hubPath ? [{ name: hubName, path: hubPath }] : []),
    { name, path },
  ];
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={trail} />
      <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{name}</h1>
      <div className="mt-4 max-w-3xl space-y-3">
        {intro.map((paragraph) => (
          <p key={paragraph.slice(0, 40)} className="leading-relaxed text-ink-soft">
            {paragraph}
          </p>
        ))}
      </div>

      <div className="mt-8 scroll-mt-20">{children}</div>

      <AdSlot placement="calculator" className="mt-12" />

      <div className="max-w-3xl">
        <BlockRenderer blocks={sections} />
      </div>

      <section className="mt-10 max-w-3xl">
        <h2 className="text-xl font-bold text-ink sm:text-2xl">Frequently asked questions</h2>
        <FaqList faqs={faqs} />
      </section>

      <div className="mt-8 max-w-3xl space-y-3">
        <DisclaimerNote text={MARKETPLACE_DISCLAIMER} />
        <p className="text-xs leading-relaxed text-ink-faint">
          Example fee assumptions prepared {MARKETPLACE_DEFAULTS_PREPARED}. Marketplace fees vary by category, seller
          level, region and programme — confirm current figures with the official sources before acting:{" "}
          {sources.map((source, index) => (
            <span key={source.href}>
              {index > 0 ? ", " : ""}
              <Link className="underline underline-offset-2 hover:text-brand" href={source.href} target="_blank" rel="noopener noreferrer">
                {source.label}
              </Link>
            </span>
          ))}
          .
        </p>
      </div>

      <MarketplaceRelatedTools paths={relatedPaths} />

      <JsonLd
        data={[
          breadcrumbSchema(trail),
          webApplicationSchema(name, path, webAppDescription),
          faqPageSchema(faqs),
        ]}
      />
    </div>
  );
}

export const AMAZON_SOURCES = [
  { label: "Amazon referral fees", href: MARKETPLACE_FEE_SOURCES.amazonReferral },
  { label: "Amazon fulfilment fees", href: MARKETPLACE_FEE_SOURCES.amazonFulfillment },
  { label: "Amazon storage fees", href: MARKETPLACE_FEE_SOURCES.amazonStorage },
];

export const EBAY_SOURCES = [
  { label: "eBay seller fees", href: MARKETPLACE_FEE_SOURCES.ebaySellerFees },
  { label: "Promoted Listings", href: MARKETPLACE_FEE_SOURCES.ebayPromoted },
];

export const SHOPIFY_SOURCES = [
  { label: "Shopify plans", href: MARKETPLACE_FEE_SOURCES.shopifyPricing },
  { label: "Shopify Payments", href: MARKETPLACE_FEE_SOURCES.shopifyPayments },
  { label: "Transaction fees", href: MARKETPLACE_FEE_SOURCES.shopifyTransactionFees },
];
