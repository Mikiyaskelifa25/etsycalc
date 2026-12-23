import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Article } from "@/types/content";

export function ArticleCard({ article }: { article: Article }) {
  return (
    <Link
      href={`/blog/${article.slug}`}
      className="group flex h-full flex-col rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-brand-border hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
    >
      <p className="text-xs font-medium text-ink-faint">
        {article.marketplace && article.marketplace !== "etsy" ? (
          <span className="mr-2 rounded-full bg-brand-soft px-2 py-0.5 font-semibold text-brand-strong uppercase">
            {article.marketplace}
          </span>
        ) : null}
        Updated {new Date(article.updatedOn + "T00:00:00").toLocaleDateString("en-US", { dateStyle: "medium" })} ·{" "}
        {article.readingMinutes} min read
      </p>
      <h3 className="mt-2 text-base font-semibold leading-snug text-ink group-hover:text-brand-strong">
        {article.title}
      </h3>
      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-soft">{article.description}</p>
      <span className="mt-auto pt-3 text-sm font-medium text-brand inline-flex items-center gap-1">
        Read the guide
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
      </span>
    </Link>
  );
}
