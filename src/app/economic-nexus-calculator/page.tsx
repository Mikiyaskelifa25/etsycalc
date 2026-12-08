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
  title: "Economic Nexus Calculator \u2014 Free US Sales Tax Threshold Check",
  description: "Free economic nexus calculator for online sellers. Check US state sales and transaction thresholds for Etsy, Amazon, Shopify, and own-website sales. No signup.",
  path: "/economic-nexus-calculator",
});

const faqs = [{"question": "How often should I check nexus?", "answer": "Check whenever sales grow, you enter a new state, or state rules change."}, {"question": "Is this tax advice?", "answer": "No. This is an educational planning tool. Confirm thresholds and obligations with the state Department of Revenue or a qualified tax professional."}, {"question": "Do my numbers get uploaded?", "answer": "No. Sales and order inputs are processed in your browser. CSV imports are local and not uploaded by default."}];

export default function Page() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Sales Tax Nexus", path: "/sales-tax-nexus" }, { name: "Economic Nexus Calculator", path: "/economic-nexus-calculator" }]} />
      <div className="max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Economic Nexus Calculator</h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-soft">Economic nexus rules can require remote sellers to register and collect sales tax in a state after crossing a sales or transaction threshold. Use this free calculator to check your exposure across all 45 sales-tax states and Washington, DC — whether you sell on Etsy, Amazon, Shopify, WooCommerce, or your own website.</p>
      </div>
      <div className="mt-8"><NexusChecker /></div>
      <AdSlot placement="calculator" className="mt-10" />
      <section className="mt-10 max-w-3xl">
        <h2 className="text-xl font-bold text-ink">Related nexus tools</h2>
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          {["/economic-nexus-calculator","/us-sales-tax-nexus-calculator","/etsy-sales-tax-nexus","/amazon-sales-tax-nexus","/shopify-sales-tax-nexus","/state-sales-tax-nexus","/sales-tax-nexus"].filter((p) => p !== "/economic-nexus-calculator").map((p) => (
            <Link key={p} href={p} className="rounded-lg border border-line bg-surface px-3 py-2 text-brand hover:bg-brand-soft">{p.replace(/^\//, "").replace(/\//g, "").replace(/-/g, " ")}</Link>
          ))}
        </div>
      </section>
      <section className="mt-10 max-w-3xl">
        <h2 className="text-xl font-bold text-ink">State guides</h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {STATES.slice(0, 18).map((s) => <Link key={s.code} href={`/sales-tax-nexus/${s.slug}/`} className="text-sm text-brand hover:underline">{s.state}</Link>)}
        </div>
        <Link href="/sales-tax-nexus" className="mt-3 inline-block text-sm font-medium text-brand hover:underline">View all states →</Link>
      </section>
      <section className="mt-10 max-w-3xl">
        <h2 className="text-xl font-bold text-ink">FAQs</h2>
        <div className="mt-3 space-y-3">
          {faqs.map((f) => <details key={f.question} className="rounded-xl border border-line bg-surface p-4"><summary className="cursor-pointer font-medium text-ink">{f.question}</summary><p className="mt-2 text-sm text-ink-soft">{f.answer}</p></details>)}
        </div>
      </section>
      <p className="mt-8 max-w-3xl text-xs leading-relaxed text-ink-faint">Not tax advice. Confirm all thresholds and filing duties with the official state Department of Revenue or a qualified tax professional.</p>
      <JsonLd data={[
        breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Sales Tax Nexus", path: "/sales-tax-nexus" }, { name: "Economic Nexus Calculator", path: "/economic-nexus-calculator" }]),
        webApplicationSchema("Economic Nexus Calculator", "/economic-nexus-calculator", "Free economic nexus calculator for online sellers. Check US state sales and transaction thresholds for Etsy, Amazon, Shopify, and own-website sales. No signup."),
        faqPageSchema(faqs),
      ]} />
    </div>
  );
}
