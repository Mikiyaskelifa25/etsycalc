import type { Metadata } from "next";
import { site } from "@/config/site";

interface PageMetaInput {
  title: string;
  description: string;
  /** Absolute path beginning with "/", e.g. "/etsy-fee-calculator". */
  path: string;
  keywords?: string[];
  /** Set on blog guides so Open Graph emits type "article" with timestamps. */
  article?: { publishedOn: string; updatedOn: string };
}

const OG_IMAGE = { url: "/opengraph-image", width: 1200, height: 630 };

/** Consistent, canonical metadata for every page. */
export function buildMetadata({ title, description, path, keywords, article }: PageMetaInput): Metadata {
  const url = `${site.url}${path}`;
  return {
    title,
    description,
    keywords,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} | ${site.name}`,
      description,
      url,
      siteName: site.name,
      type: article ? "article" : "website",
      ...(article ? { publishedTime: article.publishedOn, modifiedTime: article.updatedOn } : {}),
      locale: site.locale,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${site.name}`,
      description,
      images: [OG_IMAGE.url],
    },
  };
}
