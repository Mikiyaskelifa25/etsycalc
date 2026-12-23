import { AdSlot } from "@/components/layout/ad-slot";
import { ArticleViewTracker } from "@/components/blog/article-view-tracker";
import { RelatedCalculators } from "@/components/calculators/related-calculators";
import { BlockRenderer } from "@/components/content/block-renderer";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { DisclaimerNote, FaqList } from "@/components/content/sections";
import { JsonLd } from "@/components/seo/json-ld";
import { ARTICLES, getArticle } from "@/content/blog";
import { site } from "@/config/site";
import { buildMetadata } from "@/lib/seo/metadata";
import { articleSchema, breadcrumbSchema, faqPageSchema } from "@/lib/seo/schema";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

export function generateStaticParams() {
  return ARTICLES.map((article) => ({ slug: article.slug }));
}

function relatedArticles(slug: string) {
  const index = ARTICLES.findIndex((a) => a.slug === slug);
  if (index < 0) return ARTICLES.slice(0, 4);
  const count = ARTICLES.length;
  return [2, 1, -1, -2]
    .map((offset) => ARTICLES[(index + offset + count) % count])
    .filter((a): a is (typeof ARTICLES)[number] => Boolean(a));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};
  return buildMetadata({
    title: article.title,
    description: article.description,
    path: `/blog/${article.slug}`,
    article: { publishedOn: article.publishedOn, updatedOn: article.updatedOn },
  });
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const trail = [
    { name: "Home", path: "/" },
    { name: "Guides", path: "/blog" },
    { name: article.title, path: `/blog/${article.slug}` },
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <ArticleViewTracker slug={article.slug} />
      <Breadcrumbs items={trail} />

      <article>
        <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
          {article.title}
        </h1>
        <p className="mt-3 text-sm text-ink-faint">
          Updated{" "}
          {new Date(article.updatedOn + "T00:00:00").toLocaleDateString("en-US", { dateStyle: "long" })} ·{" "}
          {article.readingMinutes} min read
        </p>
        <p className="mt-5 text-lg leading-relaxed text-ink-soft">{article.description}</p>

        <div className="mt-8">
          <BlockRenderer blocks={article.blocks} />
        </div>
      </article>

      {/* Ad slot between the article body and the FAQ block */}
      <AdSlot placement="article" className="mt-10" />

      <section className="mt-10">
        <h2 className="text-xl font-bold text-ink sm:text-2xl">Frequently asked questions</h2>
        <FaqList faqs={article.faqs} />
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold text-ink sm:text-2xl">Sources</h2>
        <ul className="mt-3 space-y-2">
          {article.sources.map((source) => (
            <li key={source.url} className="text-sm text-ink-soft">
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-brand underline underline-offset-2 hover:text-brand-strong"
              >
                {source.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs leading-relaxed text-ink-faint">
          {article.marketplace && article.marketplace !== "etsy"
            ? "Fee figures in this guide are editable example assumptions, not an official quote. Marketplaces may change rates at any time — always confirm current charges in your seller account and the official documentation."
            : "Fee figures in this guide reflect EtsyCalc's verified dataset. Etsy may change rates at any time — always confirm current charges in your Etsy Payments account and the official Help Center."}
        </p>
      </section>

      <div className="mt-8">
        <DisclaimerNote />
      </div>

      <RelatedCalculators slugs={article.relatedCalculators} title="Calculators used in this guide" />

      <JsonLd
        data={[
          breadcrumbSchema(trail),
          articleSchema({
            title: article.title,
            description: article.description,
            path: `/blog/${article.slug}`,
            publishedOn: article.publishedOn,
            updatedOn: article.updatedOn,
            authorName: site.name,
          }),
          faqPageSchema(article.faqs),
        ]}
      />

      <div className="mt-10 border-t border-line pt-6">
        <h2 className="text-sm font-semibold text-ink">Keep reading</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {relatedArticles(article.slug).map((other) => (
              <Link
                key={other.slug}
                href={`/blog/${other.slug}`}
                className="rounded-xl border border-line bg-surface p-4 text-sm font-medium text-ink transition-colors hover:border-brand-border hover:bg-brand-soft"
              >
                {other.title}
              </Link>
            ))}
        </div>
      </div>
    </div>
  );
}
