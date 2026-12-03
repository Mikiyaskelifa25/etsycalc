"use client";

import { CALCULATORS, calculatorPath } from "@/config/calculators";
import { trackEvent } from "@/lib/analytics/gtag";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

/** Related-tools grid; clicks are tracked (target slug only, no values). */
export function RelatedCalculators({ slugs, title = "Related free tools" }: { slugs: string[]; title?: string }) {
  const items = slugs.map((slug) => CALCULATORS.find((c) => c.slug === slug)).filter((c) => c !== undefined);
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="related-tools" className="mt-10">
      <h2 id="related-tools" className="text-xl font-bold text-ink">
        {title}
      </h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.slug}
              href={calculatorPath(item.slug)}
              onClick={() => trackEvent("related_calculator_clicked", { target: item.slug })}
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
