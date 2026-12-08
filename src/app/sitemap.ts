import { CALCULATORS, calculatorPath } from "@/config/calculators";
import { ETSY_FEES_LAST_VERIFIED } from "@/config/etsy-fees";
import { ARTICLES } from "@/content/blog";
import { STATES } from "@/lib/nexus/nexus-data";
import { site } from "@/config/site";
import type { MetadataRoute } from "next";

/**
 * Sitemap with content-driven lastModified values: calculator pages only
 * "change" when the fee dataset is re-verified, guides when their copy is
 * updated. A stable lastMod keeps search engines trusting the signal —
 * timestamps that churn on every deploy get ignored.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const feeDataDate = new Date(ETSY_FEES_LAST_VERIFIED + "T00:00:00");

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${site.url}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${site.url}/dashboard`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${site.url}/sales-tax-nexus`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${site.url}/economic-nexus-calculator`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${site.url}/us-sales-tax-nexus-calculator`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${site.url}/etsy-sales-tax-nexus`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${site.url}/amazon-sales-tax-nexus`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${site.url}/shopify-sales-tax-nexus`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${site.url}/state-sales-tax-nexus`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${site.url}/resources`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${site.url}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${site.url}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${site.url}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${site.url}/privacy-policy`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${site.url}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${site.url}/affiliate-disclosure`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];

  const calculators: MetadataRoute.Sitemap = CALCULATORS.map((calc) => ({
    url: `${site.url}${calculatorPath(calc.slug)}`,
    lastModified: feeDataDate,
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }));

  const articles: MetadataRoute.Sitemap = ARTICLES.map((article) => ({
    url: `${site.url}/blog/${article.slug}`,
    lastModified: new Date(article.updatedOn + "T00:00:00"),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const nexusStates: MetadataRoute.Sitemap = STATES
    .filter((s) => s.status === "verified")
    .map((s) => ({
      url: `${site.url}/sales-tax-nexus/${s.slug}/`,
      lastModified: s.lastVerified ? new Date(s.lastVerified + "T00:00:00") : now,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }));

  return [...staticPages, ...calculators, ...articles, ...nexusStates];
}
