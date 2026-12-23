import { getMarketplaceToolsByPaths } from "@/config/marketplace-tools";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

export function MarketplaceRelatedTools({
  paths,
  title = "Related marketplace calculators",
}: {
  paths: string[];
  title?: string;
}) {
  const items = getMarketplaceToolsByPaths(paths);
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="related-marketplace-tools" className="mt-10">
      <h2 id="related-marketplace-tools" className="text-xl font-bold text-ink">
        {title}
      </h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              href={item.path}
              className="group flex items-start gap-3 rounded-xl border border-line bg-surface p-4 transition-colors hover:border-brand-border hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand group-hover:bg-surface">
                <Icon className="h-4.5 w-4.5" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-1 text-sm font-semibold text-ink">
                  {item.name}
                  <ArrowRight className="h-3.5 w-3.5 text-brand transition-transform group-hover:translate-x-0.5" aria-hidden />
                </span>
                <span className="mt-0.5 block text-xs leading-snug text-ink-soft">{item.tagline}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
