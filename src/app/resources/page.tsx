import { AdSlot } from "@/components/layout/ad-slot";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { buildMetadata } from "@/lib/seo/metadata";
import { breadcrumbSchema } from "@/lib/seo/schema";
import { JsonLd } from "@/components/seo/json-ld";
import type { Metadata } from "next";

export const metadata: Metadata = buildMetadata({
  title: "Seller Resources & Recommended Software — EtsyCalc",
  description: "Free seller resources and an informational directory of Etsy, ecommerce, tax, product research, and automation tools. No fake affiliate links or paid endorsements.",
  path: "/resources",
});

const resources = [
  { category: "Official tax sources", name: "US state Department of Revenue directories", description: "Official state revenue agency websites for verifying thresholds, taxability and registration.", url: "https://www.streamlinedsalestax.org/for-businesses/state-information", sponsored: false },
  { category: "Sales tax compliance", name: "Avalara", description: "Sales tax automation software for ecommerce businesses.", url: "https://www.avalara.com/", sponsored: false },
  { category: "Sales tax compliance", name: "TaxJar", description: "Sales tax reporting and automation for online sellers.", url: "https://www.taxjar.com/", sponsored: false },
  { category: "Ecommerce platforms", name: "Shopify", description: "Hosted ecommerce platform for building your own store.", url: "https://www.shopify.com/", sponsored: false },
  { category: "Etsy seller tools", name: "Etsy Seller Handbook", description: "Official Etsy guidance for sellers.", url: "https://www.etsy.com/seller-handbook", sponsored: false },
  { category: "Amazon seller tools", name: "Amazon Seller Central", description: "Official Amazon seller platform and help resources.", url: "https://sellercentral.amazon.com/", sponsored: false },
];

export default function ResourcesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Seller Resources", path: "/resources" }]} />
      <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Seller Resources</h1>
      <p className="mt-4 max-w-3xl text-ink-soft">A curated starting point for tools sellers commonly ask about. These are informational links to official or vendor websites. We do not claim endorsements, and no paid affiliate links are active here.</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {resources.map((r) => (
          <article key={r.name} className="rounded-2xl border border-line bg-surface p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-brand">{r.category}</p>
            <h2 className="mt-2 text-lg font-semibold text-ink">{r.name}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{r.description}</p>
            <a href={r.url} target="_blank" rel={r.sponsored ? "sponsored nofollow noopener noreferrer" : "noopener noreferrer"} className="mt-4 inline-flex text-sm font-medium text-brand hover:underline">
              Visit website ↗
            </a>
          </article>
        ))}
      </div>

      <AdSlot placement="article" className="mt-10" />

      <section className="mt-10 max-w-3xl rounded-2xl border border-line bg-surface p-5">
        <h2 className="text-lg font-bold text-ink">Affiliate disclosure</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">Some future links on EtsyCalc may be affiliate links. If that happens, paid links will be labeled “Sponsored” and use <code>rel=&quot;sponsored nofollow&quot;</code>. We will not present paid placement as an independent recommendation. See our <a href="/affiliate-disclosure" className="text-brand underline">affiliate disclosure</a>.</p>
      </section>

      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Seller Resources", path: "/resources" }])} />
    </div>
  );
}
