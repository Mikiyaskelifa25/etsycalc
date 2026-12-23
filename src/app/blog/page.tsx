import { AdSlot } from "@/components/layout/ad-slot";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ArticleCard } from "@/components/blog/article-card";
import { JsonLd } from "@/components/seo/json-ld";
import { ARTICLES } from "@/content/blog";
import { breadcrumbSchema } from "@/lib/seo/schema";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Seller Guides — Etsy, Amazon, eBay & Shopify Fees and Profit",
  description:
    "Practical seller guides with worked numbers: Etsy fees and pricing, Amazon FBA profit and ACoS, Shopify payment fees and break-even orders, and real profit calculations across marketplaces.",
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "Seller Guides | EtsyCalc",
    description:
      "Worked-number guides for Etsy, Amazon and Shopify sellers: fees, profit, pricing, ACoS, payment costs and break-even.",
    url: "/blog",
  },
};

export default function BlogIndexPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Guides", path: "/blog" },
        ]}
      />
      <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
        Seller Guides
      </h1>
      <p className="mt-4 max-w-3xl leading-relaxed text-ink-soft">
        Practical, example-driven articles on the money side of selling online: Etsy fees and pricing, Amazon FBA profit
        and ACoS, Shopify payment costs and break-even orders. Every guide uses fully worked numbers you can reproduce
        with the calculators.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ARTICLES.map((article) => (
          <ArticleCard key={article.slug} article={article} />
        ))}
      </div>

      <AdSlot placement="article" className="mt-10" />

      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Guides", path: "/blog" },
        ])}
      />
    </div>
  );
}
