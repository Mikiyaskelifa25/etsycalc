import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { FaqList } from "@/components/content/sections";
import { JsonLd } from "@/components/seo/json-ld";
import { CALCULATORS, calculatorPath } from "@/config/calculators";
import { ETSY_FEES_LAST_VERIFIED, ETSY_FEES_VERSION, FEE_SOURCES } from "@/config/etsy-fees";
import { site } from "@/config/site";
import { breadcrumbSchema } from "@/lib/seo/schema";
import { BadgePercent, Check, Database, HeartHandshake } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About EtsyCalc",
  description:
    "Who builds EtsyCalc, how the Etsy fee data is verified and maintained, and the editorial standards behind the calculators and guides.",
  alternates: { canonical: "/about" },
  openGraph: { title: "About EtsyCalc", description: "How EtsyCalc verifies Etsy fee data and builds free seller tools.", url: "/about" },
};

const ABOUT_FAQS = [
  {
    question: "Is EtsyCalc affiliated with Etsy?",
    answer:
      "No. EtsyCalc is an independent project for Etsy sellers and is not affiliated with, endorsed by, or operated by Etsy, Inc. All fee references come from Etsy's public Help Center, cited on every calculator.",
  },
  {
    question: "How do you make money?",
    answer:
      "The plan is sustainable, user-respecting monetization: unobtrusive advertising in clearly separated slots, transparent affiliate recommendations (only ever real, relevant products), and optional downloadable seller resources. The core calculators stay free and un-gated regardless.",
  },
  {
    question: "Can I trust the numbers?",
    answer:
      "Every calculation runs on a tested engine with unit tests against hand-computed examples, and every rate is dated. Trust but verify: compare any order with your actual Etsy Payments statement — if they disagree, your statement wins and the manual override exists for exactly that case.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ]}
      />
      <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">About EtsyCalc</h1>

      <p className="mt-5 text-lg leading-relaxed text-ink-soft">
        EtsyCalc exists because the most common financial problem on Etsy is invisible: a shop can look successful
        in every dashboard and still not pay its maker. Revenue is publicized, deposits are visible — profit is buried
        under six separate fee types, postage gaps and unbilled labor. Our job is to make it visible in under a minute,
        for free, without an account.
      </p>

      <h2 className="mt-10 text-2xl font-bold text-ink">What we build</h2>
      <p className="mt-3 leading-relaxed text-ink-soft">
        Ten focused calculators — profit, fees, pricing, Offsite Ads, digital products, break-even, discounts, ROAS,
        monthly projections and a handmade labor-coverage check — plus a library of guides that teach the same math with
        worked numbers. Everything runs in your browser: inputs are saved only in your own device, nothing is sent to a
        server, and no feature is locked behind registration.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          {
            icon: Database,
            title: "Verified fee data",
            text: `Rates are read from Etsy's official Help Center and re-verified by hand (dataset v${ETSY_FEES_VERSION}, verified ${ETSY_FEES_LAST_VERIFIED}), with the source pages cited on every calculator.`,
          },
          {
            icon: BadgePercent,
            title: "Tested math",
            text: "The calculation engine is a dedicated module with automated unit tests — every fee rule and formula is checked against independently hand-computed examples.",
          },
          {
            icon: HeartHandshake,
            title: "Free at the core",
            text: "No registration walls, no paywalled results, no selling of data. Monetization stays in clearly separated slots that never touch calculator inputs or results.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="rounded-2xl border border-line bg-surface p-5">
              <Icon className="h-5 w-5 text-brand" aria-hidden />
              <h3 className="mt-2.5 text-sm font-semibold text-ink">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{item.text}</p>
            </div>
          );
        })}
      </div>

      <h2 className="mt-10 text-2xl font-bold text-ink">How fee data is maintained</h2>
      <p className="mt-3 leading-relaxed text-ink-soft">
        All rates live in a single, versioned configuration file — never scattered across pages — and each entry carries
        its own verification date. The primary sources are Etsy&apos;s official Help Center articles on{" "}
        <a href={FEE_SOURCES.feesArticle} target="_blank" rel="noopener noreferrer" className="font-medium text-brand underline underline-offset-2 hover:text-brand-strong">
          fees and taxes
        </a>
        ,{" "}
        <a href={FEE_SOURCES.processingArticle} target="_blank" rel="noopener noreferrer" className="font-medium text-brand underline underline-offset-2 hover:text-brand-strong">
          payment processing by country
        </a>
        ,{" "}
        <a href={FEE_SOURCES.paymentsArticle} target="_blank" rel="noopener noreferrer" className="font-medium text-brand underline underline-offset-2 hover:text-brand-strong">
          Etsy Payments eligibility
        </a>{" "}
        and{" "}
        <a href={FEE_SOURCES.regulatoryArticle} target="_blank" rel="noopener noreferrer" className="font-medium text-brand underline underline-offset-2 hover:text-brand-strong">
          the Regulatory Operating Fee
        </a>
        . When Etsy changes a rate, the dataset is re-verified, the version is bumped, and the change is announced in
        the dataset notes.
      </p>

      <h2 className="mt-10 text-2xl font-bold text-ink">Editorial standards</h2>
      <ul className="mt-3 space-y-2 leading-relaxed text-ink-soft">
        {[
          "Every worked example is computed with the same engine that powers the calculators — no invented numbers.",
          "No fake testimonials, ratings, customer counts or income claims, in content or in structured data.",
          "Policy facts cite the official Etsy documentation; estimates are labeled as estimates.",
          "Calculations are planning tools, not financial or tax advice — your actual charges always come from Etsy's systems.",
        ].map((item) => (
          <li key={item} className="flex gap-2.5">
            <Check className="mt-1 h-4 w-4 shrink-0 text-brand" aria-hidden />
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <h2 className="mt-10 text-2xl font-bold text-ink">The calculators</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {CALCULATORS.map((calc) => (
          <Link
            key={calc.slug}
            href={calculatorPath(calc.slug)}
            className="rounded-full border border-line bg-surface px-3 py-1.5 text-sm font-medium text-ink transition-colors hover:border-brand-border hover:bg-brand-soft"
          >
            {calc.name}
          </Link>
        ))}
      </div>

      <section className="mt-10">
        <h2 className="text-xl font-bold text-ink sm:text-2xl">About FAQs</h2>
        <FaqList faqs={ABOUT_FAQS} />
      </section>

      <div className="mt-10 rounded-2xl border border-brand-border bg-brand-soft p-6">
        <p className="font-semibold text-ink">Found a wrong number, or want a new calculator?</p>
        <p className="mt-1.5 text-sm text-ink-soft">
          Fee data corrections are especially welcome — cite your Etsy statement and we&apos;ll re-verify. Reach us at{" "}
          <a href={`mailto:${site.email}`} className="font-medium text-brand underline underline-offset-2 hover:text-brand-strong">
            {site.email}
          </a>{" "}
          or via the <Link href="/contact" className="font-medium text-brand underline underline-offset-2 hover:text-brand-strong">contact page</Link>.
        </p>
      </div>

      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ])}
      />
    </div>
  );
}
