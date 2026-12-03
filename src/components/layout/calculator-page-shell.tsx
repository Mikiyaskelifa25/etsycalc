import { AdSlot } from "@/components/layout/ad-slot";
import { Breadcrumbs, type BreadcrumbItem } from "@/components/layout/breadcrumbs";
import { RelatedCalculators } from "@/components/calculators/related-calculators";
import { BlockRenderer } from "@/components/content/block-renderer";
import { DisclaimerNote, FaqList, FeeDataNote } from "@/components/content/sections";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbSchema, faqPageSchema, webApplicationSchema, CALCULATOR_DISCLAIMER } from "@/lib/seo/schema";
import type { Block, Faq } from "@/types/content";
import type { ReactNode } from "react";

/**
 * Consistent layout for every calculator page: breadcrumbs, H1, intro,
 * the calculator itself, unique explanation content, FAQs, related tools and
 * the structured-data set (WebApplication + BreadcrumbList + FAQPage).
 */
export function CalculatorPageShell({
  name,
  path,
  intro,
  children,
  sections,
  faqs,
  related,
  webAppDescription,
}: {
  name: string;
  path: string;
  intro: string[];
  children: ReactNode;
  sections: Block[];
  faqs: Faq[];
  related: string[];
  webAppDescription: string;
}) {
  const trail: BreadcrumbItem[] = [
    { name: "Home", path: "/" },
    { name: "Calculators", path: "/#calculators" },
    { name, path },
  ];
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={trail} />
      <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{name}</h1>
      <div className="mt-4 max-w-3xl space-y-3">
        {intro.map((paragraph) => (
          <p key={paragraph.slice(0, 32)} className="leading-relaxed text-ink-soft">
            {paragraph}
          </p>
        ))}
      </div>

      <div className="mt-8 scroll-mt-20">{children}</div>

      {/* Ad slot directly below the calculator's primary functionality */}
      <AdSlot placement="calculator" className="mt-12" />

      <div className="max-w-3xl">
        <BlockRenderer blocks={sections} />
      </div>

      <section className="mt-10 max-w-3xl">
        <h2 className="text-xl font-bold text-ink sm:text-2xl">Frequently asked questions</h2>
        <FaqList faqs={faqs} />
      </section>

      <div className="mt-8 max-w-3xl space-y-3">
        <DisclaimerNote />
        <FeeDataNote />
      </div>

      <RelatedCalculators slugs={related} />

      <JsonLd
        data={[
          breadcrumbSchema(trail),
          webApplicationSchema(name, path, webAppDescription),
          faqPageSchema(faqs),
        ]}
      />
    </div>
  );
}

export { CALCULATOR_DISCLAIMER };
