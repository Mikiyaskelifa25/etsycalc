import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { JsonLd } from "@/components/seo/json-ld";
import { site } from "@/config/site";
import { breadcrumbSchema } from "@/lib/seo/schema";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Affiliate Disclosure",
  description:
    "How EtsyCalc handles affiliate links and advertising: current status, the standards any future recommendation must meet, and how monetization stays separate from the calculators.",
  alternates: { canonical: "/affiliate-disclosure" },
};

const UPDATED = "December 1, 2026";

export default function AffiliateDisclosurePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Affiliate Disclosure", path: "/affiliate-disclosure" },
        ]}
      />
      <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Affiliate Disclosure</h1>
      <p className="mt-3 text-sm text-ink-faint">Last updated: {UPDATED}</p>

      <section className="mt-8 space-y-3 leading-relaxed text-ink-soft">
        <h2 className="text-xl font-bold text-ink">Current status: no affiliate links</h2>
        <p>
          As of the date above, EtsyCalc does <strong>not</strong> use affiliate links. No page on this site contains
          a link that earns us a commission, and no product recommendation appears anywhere on the site. We are not
          currently a member of any affiliate program, including any program operated by Etsy or any marketplace.
        </p>

        <h2 className="text-xl font-bold text-ink">How this site may be monetized</h2>
        <p>
          EtsyCalc may eventually use two revenue streams that never restrict the free calculators:
        </p>
        <ul className="list-disc space-y-1.5 pl-6">
          <li>
            <strong>Display advertising</strong> in clearly designated slots, only if and when an ad network is properly
            configured. Ads never appear between calculator inputs and results, and no fake or placeholder
            advertisements are ever displayed.
          </li>
          <li>
            <strong>Affiliate recommendations</strong>, only if and when we join a program. If that happens, this page
            will be updated first, and any affiliate content will follow the standards below.
          </li>
        </ul>

        <h2 className="text-xl font-bold text-ink">Our standards for any future affiliate content</h2>
        <ul className="list-disc space-y-1.5 pl-6">
          <li>Only products the operators have actually evaluated and consider relevant to Etsy sellers.</li>
          <li>Clear, visible disclosure on every page that contains an affiliate link, saying the site may earn a commission.</li>
          <li>No invented partnerships, endorsements, ratings, or testimonials — ever.</li>
          <li>Affiliate income never influences calculator results, fee data, or editorial conclusions.</li>
          <li>Links are marked so you can tell them apart from ordinary references.</li>
        </ul>

        <h2 className="text-xl font-bold text-ink">Independence statement</h2>
        <p>
          EtsyCalc is an independent tool for Etsy sellers. It is not affiliated with, endorsed by, or operated by
          Etsy, Inc. Calculated figures are estimates based on Etsy&apos;s published documentation — nothing on this site
          is influenced by commercial relationships, present or future.
        </p>

        <h2 className="text-xl font-bold text-ink">Questions</h2>
        <p>
          Ask us anything about monetization or links at{" "}
          <a href={`mailto:${site.email}`} className="font-medium text-brand underline underline-offset-2">
            {site.email}
          </a>
          .
        </p>
      </section>

      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Affiliate Disclosure", path: "/affiliate-disclosure" },
        ])}
      />
    </div>
  );
}
