"use client";

import { trackEvent } from "@/lib/analytics/gtag";
import { useEffect } from "react";

/** Fires a single article-opened event (slug only, no content data). */
export function ArticleViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    trackEvent("blog_article_opened", { slug });
  }, [slug]);
  return null;
}
