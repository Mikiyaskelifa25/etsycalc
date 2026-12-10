import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { JsonLd } from "@/components/seo/json-ld";
import { buildMetadata } from "@/lib/seo/metadata";
import { breadcrumbSchema, articleSchema } from "@/lib/seo/schema";
import { STATES, STATE_BY_SLUG, formatMoney, formatInt, isVerified, thresholdSummary } from "@/lib/nexus/nexus-data";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

export const dynamicParams = false;

export function generateStaticParams() {
  return STATES.map((s) => ({ state: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ state: string }> }): Promise<Metadata> {
  const { state } = await params;
  const s = STATE_BY_SLUG[state];
  if (!s) return {};
  const title = `Sales Tax Nexus in ${s.state} — Thresholds & Rules`;
  const description = `${s.state} economic nexus threshold for remote sellers: ${thresholdSummary(s)}, ${s.measurementPeriod}. See official state sources, marketplace rules and registration links.`;
  return {
    ...buildMetadata({ title, description, path: `/sales-tax-nexus/${s.slug}` }),
    robots: isVerified(s) ? { index: true, follow: true } : { index: false, follow: true },
  };
}

function testSentence(s: (typeof STATES)[number]): string {
  const sales = s.salesThreshold !== null ? formatMoney(s.salesThreshold) : null;
  const tx = s.transactionThreshold !== null ? formatInt(s.transactionThreshold) : null;
  if (sales && tx) return `${s.state} uses ${s.thresholdCombination === "and" ? "both" : "either"} tests: ${sales} ${s.thresholdCombination === "and" ? "AND" : "OR"} ${tx} separate transactions.`;
  if (sales) return `${s.state} uses a sales threshold of ${sales} for the stated measurement period.`;
  return `${s.state}'s threshold data is still being verified.`;
}

export default async function StateNexusPage({ params }: { params: Promise<{ state: string }> }) {
  const { state } = await params;
  const s = STATE_BY_SLUG[state];
  if (!s) notFound();
  const verified = isVerified(s);
  const related = STATES.filter((x) => x.code !== s.code).slice(0, 6);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Sales Tax Nexus", path: "/sales-tax-nexus" }, { name: s.state, path: `/sales-tax-nexus/${s.slug}` }]} />
      <article>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Sales tax nexus in {s.state}</h1>
          <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${verified ? "border-green-600/30 bg-green-50 text-green-800 dark:bg-green-950" : "border-amber-600/30 bg-warning-soft text-warning"}`}>{verified ? `Verified ${s.lastVerified}` : "Needs verification"}</span>
        </div>
        <p className="mt-4 leading-relaxed text-ink-soft">Economic nexus rules for remote sellers in {s.state}, with official links and practical limitations. Use the numbers only after confirming them against the state&apos;s official source.</p>
        <p className="mt-2 text-sm text-ink-faint">Last checked: {s.lastVerified ?? "Not yet verified"}.</p>

        {!verified && (
          <div className="mt-6 rounded-xl border border-warning/30 bg-warning-soft p-4 text-sm text-warning">
            <strong>Verify before you act.</strong> This page has not been checked against the official Department of Revenue source. The information shown is for research only. Open the official source below and confirm all current details.
          </div>
        )}

        <section className="mt-8 grid gap-3 sm:grid-cols-2">
          {[
            ["Sales threshold", formatMoney(s.salesThreshold)],
            ["Transaction threshold", s.transactionThreshold !== null ? formatInt(s.transactionThreshold) : "None / verify"],
            ["Combination", s.thresholdCombination === "and" ? "Both tests (AND)" : s.thresholdCombination === "or" ? "Either test (OR)" : "Sales only / verify"],
            ["Measurement period", s.measurementPeriod],
            ["Last checked", s.lastVerified ?? "Not verified"],
            ["Marketplace facilitator rules", "Confirm on official state source; marketplace sales may be excluded from your own threshold in many states."],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-line bg-surface p-4"><p className="text-xs text-ink-faint">{label}</p><p className="mt-1 font-medium text-ink">{value}</p></div>
          ))}
        </section>

        <section className="mt-8">
          <h2 className="text-xl font-bold text-ink">How the {s.state} test works</h2>
          <p className="mt-3 leading-relaxed text-ink-soft">{testSentence(s)}</p>
          <p className="mt-3 leading-relaxed text-ink-soft">Once a threshold is met for the stated measurement period, a state may require registration, collection, and filing. Marketplace-facilitator rules differ; sales through your own Shopify or website generally count toward your thresholds. Registration and filing frequency are assigned by the state after registration.</p>
        </section>

        <section className="mt-8">
          <h2 className="text-xl font-bold text-ink">Official sources and registration</h2>
          <div className="mt-3 flex flex-wrap gap-3">
            <a href={s.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-strong">Official {s.state} source</a>
            <a href={s.registrationUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center rounded-lg border border-line-strong bg-surface px-4 text-sm font-medium text-ink hover:bg-brand-soft">Registration portal</a>
            <Link href="/sales-tax-nexus" className="inline-flex h-10 items-center rounded-lg border border-line-strong bg-surface px-4 text-sm font-medium text-ink hover:bg-brand-soft">Open checker</Link>
          </div>
          <p className="mt-3 text-sm text-ink-soft">{s.filingFrequencyNote}</p>
          {s.notes ? <p className="mt-3 text-sm text-ink-soft">{s.notes}</p> : null}
        </section>

        <section className="mt-10">
          <h2 className="text-lg font-bold text-ink">Other state guides</h2>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {related.map((r) => <Link key={r.code} className="text-brand hover:underline" href={`/sales-tax-nexus/${r.slug}`}>{r.state}</Link>)}
          </div>
        </section>

        <p className="mt-10 text-xs leading-relaxed text-ink-faint">Not tax advice. Information can change and may be incomplete. Confirm with the {s.state} Department of Revenue or a qualified tax professional before registering, collecting, or filing.</p>
      </article>

      <JsonLd data={[
        breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Sales Tax Nexus", path: "/sales-tax-nexus" }, { name: s.state, path: `/sales-tax-nexus/${s.slug}` }]),
        articleSchema({ title: `Sales Tax Nexus in ${s.state}`, description: `Economic nexus threshold and rules for ${s.state}.`, path: `/sales-tax-nexus/${s.slug}`, publishedOn: s.lastVerified ?? "2026-12-08", updatedOn: s.lastVerified ?? "2026-12-08", authorName: "EtsyCalc" }),
      ]} />
    </div>
  );
}
