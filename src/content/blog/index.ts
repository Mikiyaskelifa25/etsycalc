import { adsAndPlanningGuides } from "./ads-and-planning";
import { marketplaceGuides } from "./marketplaces";
import { pricingGuides } from "./pricing-and-products";
import { profitGuides } from "./profit-and-fees";
import type { Article } from "@/types/content";

/**
 * Article registry. To add a post: create the article object in one of the
 * guide files (or a new one), add it to `ARTICLES` here — it automatically
 * appears in the blog index, sitemap, navigation and related-tools sections.
 */
export const ARTICLES: Article[] = [
  ...profitGuides,
  ...pricingGuides,
  ...adsAndPlanningGuides,
  ...marketplaceGuides,
];

export function getArticle(slug: string): Article | undefined {
  return ARTICLES.find((article) => article.slug === slug);
}
