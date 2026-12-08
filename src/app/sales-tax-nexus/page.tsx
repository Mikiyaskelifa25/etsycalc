import { NexusChecker } from "@/components/nexus/nexus-checker";
import { AdSlot } from "@/components/layout/ad-slot";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { JsonLd } from "@/components/seo/json-ld";
import { buildMetadata } from "@/lib/seo/metadata";
import { breadcrumbSchema, faqPageSchema, webApplicationSchema } from "@/lib/seo/schema";
import { STATES } from "@/lib/nexus/nexus-data";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = buildMetadata({
  title: "US Sales Tax Nexus Checker — Economic Nexus by State",
  description:
    "Free US sales tax economic nexus checker for Etsy, Amazon, Shopify, and online sellers. Check state thresholds, sales progress, and registration links. Calculations stay in your browser.",
  path: "/sales-tax-nexus",
  keywords: ["sales tax nexus calculator", "economic nexus checker", "etsy sales tax nexus", "amazon sales tax nexus", "shopify sales tax nexus"],
});

const faqs = [
  { question: "What is economic nexus?", answer: "Economic nexus is a rule that can require an out-of-state seller to register and collect sales tax in a state once sales or transaction thresholds are met. Rules vary by state and are based on the state's law and official guidance." },
  { question: "Do Etsy or Amazon sales count toward nexus thresholds?", answer: "It depends on the state and the type of sale. Marketplace facilitators often collect/remit tax on marketplace-facilitated sales, but states can differ on whether those sales count toward economic nexus thresholds or whether sellers still have registration/filing duties. Confirm with the state's official source." },
  { question: "Do Shopify or own-website sales count?", answer: "Usually yes. Sales you make through your own website or Shopify store generally count toward your own economic nexus thresholds where applicable." },
  { question: "Is this tax advice?", answer: "No. NexusCheck is a planning tool based on public threshold data. Confirm thresholds, marketplace rules, and registration duties with the state Department of Revenue or a qualified tax professional." },
  { question: "Is my data uploaded?", answer: "No. Calculations and CSV imports are processed locally in your browser by default. Your entered sales numbers are not sent to a server by this tool." },
];

export default function SalesTaxNexusPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Sales Tax Nexus Checker", path: "/sales-tax-nexus" }]} />
      <div className="max-w-3xl">
        <p className="inline-flex rounded-full border border-brand-border bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-strong">Free seller tool · No signup · Browser-only</p>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">US Sales Tax Nexus Checker for Etsy, Amazon &amp; Shopify Sellers</h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-soft">Check where your online sales may have triggered economic nexus. Pick states, enter sales and transaction counts, and see plain-English status with official registration links.</p>
        <p className="mt-3 text-sm leading-relaxed text-ink-faint">Built for Etsy, Amazon, Shopify, WooCommerce, and multichannel ecommerce sellers. Threshold data is shown with verification status — unverified entries are labeled and should be confirmed with official state sources before action.</p>
      </div>

      <div className="mt-8">
        <NexusChecker />
      </div>

      <AdSlot placement="calculator" className="mt-10" />

      <section className="mt-12 max-w-4xl">
        <h2 className="text-2xl font-bold text-ink">How to use this nexus checker</h2>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-ink-soft">
          <li>Select every state where you made sales.</li>
          <li>Enter your sales amount and transaction/order count for the measurement period.</li>
          <li>Review the status: likely nexus, approaching, below threshold, or needs verification.</li>
          <li>Open the state guide and official Department of Revenue source before registering or collecting tax.</li>
        </ol>
      </section>

      <section className="mt-10 max-w-4xl">
        <h2 className="text-2xl font-bold text-ink">State nexus guides</h2>
        <p className="mt-2 text-ink-soft">State pages include thresholds, measurement periods, notes, and official links. Unverified data is clearly marked.</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {STATES.map((s) => (
            <Link key={s.code} href={`/sales-tax-nexus/${s.slug}/`} className="rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink hover:border-brand-border hover:bg-brand-soft">
              {s.state}{s.status === "VERIFY" ? <span className="ml-2 text-xs text-ink-faint">(verify)</span> : ""}
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-10 max-w-3xl">
        <h2 className="text-xl font-bold text-ink">Frequently asked questions</h2>
        <div className="mt-4 space-y-4">
          {faqs.map((f) => (
            <details key={f.question} className="rounded-xl border border-line bg-surface p-4">
              <summary className="cursor-pointer font-medium text-ink">{f.question}</summary>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{f.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <p className="mt-8 max-w-3xl text-xs leading-relaxed text-ink-faint">Estimates for planning only. NexusCheck is not tax advice. State rules change and details vary by business model, product taxability, marketplace facilitation, and measurement period. Always confirm with the state Department of Revenue or a qualified tax professional.</p>

      <JsonLd data={[
        breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Sales Tax Nexus Checker", path: "/sales-tax-nexus" }]),
        webApplicationSchema("US Sales Tax Nexus Checker", "/sales-tax-nexus", "Free US economic nexus checker for online sellers. Evaluate state sales and transaction thresholds with official source links."),
        faqPageSchema(faqs),
      ]} />
    </div>
  );
}
