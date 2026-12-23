import { AdSlot } from "@/components/layout/ad-slot";
import { HeroDollar } from "@/components/layout/hero-dollar";
import { ProfitCalculator } from "@/components/calculators/profit-calculator";
import { DownloadsSection } from "@/components/content/downloads-section";
import { FaqList } from "@/components/content/sections";
import { JsonLd } from "@/components/seo/json-ld";
import { ArticleCard as GuideCard } from "@/components/blog/article-card";
import { POPULAR_CALCULATORS, calculatorPath } from "@/config/calculators";
import { MARKETPLACE_HUBS } from "@/config/marketplace-tools";
import { ARTICLES } from "@/content/blog";
import {
  calculateEtsyFees,
  computeProfit,
  keptPer100Sentence,
} from "@/lib/calculators";
import { formatMoney, formatPercent } from "@/lib/money";
import { faqPageSchema, FEE_DATA_NOTE } from "@/lib/seo/schema";
import { BadgePercent, BarChart3, Check, PiggyBank, Receipt, Scale, ShieldCheck, Wallet } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: {
    absolute: "Free Seller Profit & Fee Calculators | EtsyCalc",
  },
  description:
    "Calculate your real selling profit with free Etsy, Amazon, eBay, and Shopify calculators. Estimate marketplace fees, advertising costs, shipping, expenses, and profit.",
  alternates: { canonical: "/" },
};

/* Deterministic worked example, computed with the same engine as the UI. */
const EXAMPLE = (() => {
  const fees = calculateEtsyFees({
    countryCode: "US",
    paymentsCurrency: "USD",
    orderCurrency: "USD",
    itemPriceMinor: 2500n,
    quantity: 1,
    shippingChargedMinor: 450n,
    giftWrapMinor: 0n,
    digitalProduct: false,
    listingFeeMinor: 20n,
    extraListingFees: 0,
    offsiteAds: { enabled: false, rateBp: 1500, thresholdReached: false },
    currencyConversion: { enabled: false },
    vatOnFees: { enabled: false, rateBp: 0 },
    manualProcessing: null,
    otherFeesMinor: 0n,
  });
  const profit = computeProfit({
    fees,
    quantity: 1,
    productCostMinor: 600n,
    materialsMinor: 0n,
    packagingMinor: 100n,
    shippingActualMinor: 420n,
    laborMinutes: 30,
    hourlyRateMinor: 1800n,
    otherExpensesMinor: 0n,
    advertisingSpendMinor: 0n,
  });
  return { fees, profit };
})();

const HOME_FAQS = [
  {
    question: "Is EtsyCalc really free?",
    answer:
      "Yes. Every calculator on this site is free to use with no account and no limits. Your inputs are saved only in your own browser so you can come back to them later.",
  },
  {
    question: "How accurate are the fee calculations?",
    answer:
      "Fee rates come from Etsy's official Help Center and are re-verified by hand, with the verification date and dataset version shown in the app. Payment processing rates are matched to your bank-account country, including the domestic and international splits Etsy applies in Australia, Canada and New Zealand. Results are still estimates — your actual charges can vary with order details, taxes and currency conversion.",
  },
  {
    question: "Does Etsy charge the same fees in every country?",
    answer:
      "No. The 6.5% transaction fee and the US$0.20 listing fee are global, but the payment processing fee depends on where your bank account is: for example 3% + US$0.25 in the US, 4% + £0.20 in the UK, and 4% + €0.30 across much of the EU. Sellers in some countries also pay a Regulatory Operating Fee.",
  },
  {
    question: "What is the difference between seller proceeds and profit?",
    answer:
      "Proceeds are what lands in your Etsy Payments account from the order: revenue minus Etsy's fees. Profit is what you actually earn: proceeds minus your product costs, materials, shipping, labor and advertising. A healthy-looking deposit can still be a loss once your own costs are counted, which is exactly why the calculators separate the two.",
  },
  {
    question: "Can I use these calculators for digital products?",
    answer:
      "Yes — the dedicated digital product profit calculator covers printable worksheets, planners, templates and other downloads, including design costs, discounts and monthly sales volume. The main profit calculator also supports digital products by simply leaving shipping at zero.",
  },
  {
    question: "Do you store or share my numbers?",
    answer:
      "No. All calculations run in your browser and inputs are stored only in your own device's localStorage. There are no accounts, and analytics (if enabled) records only that a calculator was used — never your prices, costs or results.",
  },
];

export default function HomePage() {
  return (
    <>
      {/* ---------------------------------------------------- hero */}
      <section className="relative overflow-hidden border-b border-line bg-surface">
        <HeroDollar />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24 xl:gap-16">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-brand-border bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-strong">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
              Etsy, Amazon, eBay &amp; Shopify calculators · No sign-up
            </p>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-6xl">
              Calculate Your Real Profit Selling Online
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-soft lg:text-xl">
              Estimate marketplace fees, shipping, advertising and product costs — then see the profit you actually
              keep on Etsy, Amazon, eBay or Shopify.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="#calculator"
                className="inline-flex h-12 items-center rounded-lg bg-brand px-6 text-base font-semibold text-white shadow-sm transition-colors hover:bg-brand-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
              >
                Calculate My Profit
              </Link>
              <Link
                href="#calculators"
                className="inline-flex h-12 items-center rounded-lg border border-line-strong bg-surface px-6 text-base font-semibold text-ink transition-colors hover:border-brand-border hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                Explore Free Tools
              </Link>
              <Link
                href="/sales-tax-nexus"
                className="inline-flex h-12 items-center rounded-lg border border-line-strong bg-surface px-6 text-base font-semibold text-ink transition-colors hover:border-brand-border hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                Check Sales Tax Nexus
              </Link>
            </div>
            <ul className="mt-9 space-y-3">
              {[
                "Understand marketplace fees — every line, in your currency.",
                "Find profitable product prices before you list.",
                "Compare the same product across Etsy, Amazon, eBay and Shopify.",
              ].map((benefit) => (
                <li key={benefit} className="flex items-start gap-2.5 text-sm font-medium text-ink">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-soft">
                    <Check className="h-3 w-3 text-brand-strong" aria-hidden />
                  </span>
                  {benefit}
                </li>
              ))}
            </ul>
          </div>

          {/* Illustrative mini-breakdown (static example, clearly labeled) */}
          <div className="rounded-2xl border border-line bg-background p-6 shadow-sm sm:p-8">
            <p className="text-sm font-semibold text-ink">Example: a $25.00 handmade order (US seller)</p>
            <p className="mt-1 text-xs text-ink-faint">Pre-computed with the same engine as the calculator below.</p>
            <ul className="mt-4 space-y-3">
              {[
                { label: "Revenue (item + shipping)", amount: EXAMPLE.profit.revenueMinor, tone: "ink" },
                { label: "Etsy fees", amount: EXAMPLE.profit.totalFeesMinor, tone: "soft" },
                { label: "Product, packaging & shipping costs", amount: 1120n, tone: "soft" },
                { label: "Labor (30 min @ $18/h)", amount: EXAMPLE.profit.laborMinor, tone: "soft" },
                { label: "Estimated net profit", amount: EXAMPLE.profit.netProfitMinor, tone: "brand" },
              ].map((row) => (
                <li key={row.label} className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-ink-soft">{row.label}</span>
                  <span
                    className={
                      row.tone === "brand"
                        ? "font-bold tabular-nums text-brand-strong"
                        : row.tone === "ink"
                          ? "font-semibold tabular-nums text-ink"
                          : "font-medium tabular-nums text-ink-soft"
                    }
                  >
                    {row.tone === "ink" ? "" : "−"}
                    {formatMoney(row.amount, "USD")}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-5 rounded-xl border border-brand-border bg-brand-soft p-3 text-sm text-ink">
              <span className="font-semibold text-brand-strong">{formatPercent(EXAMPLE.profit.marginPercent)} margin</span>{" "}
              — out of every $100 of sales you keep about{" "}
              <span className="font-bold">
                {keptPer100Sentence(EXAMPLE.profit.netProfitMinor, EXAMPLE.profit.revenueMinor, "USD")}
              </span>
              .
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------- calculator */}
      <section className="mx-auto max-w-7xl scroll-mt-20 px-4 py-14 sm:px-6 lg:py-20" id="calculator">
        <h2 className="text-2xl font-bold text-ink sm:text-3xl">Etsy profit calculator</h2>
        <p className="mt-2 max-w-2xl text-ink-soft">
          Enter your price, costs and country — every Etsy fee is itemized and your real profit updates as you type.
        </p>
        <div className="mt-8">
          <ProfitCalculator />
        </div>
      </section>

      {/* ---------------------------------------------------- ad: leaderboard */}
      <div className="mx-auto max-w-7xl px-4 pb-4 sm:px-6">
        <AdSlot placement="home" variant="leaderboard" />
      </div>

      {/* ---------------------------------------------------- how it works */}
      <section className="mt-10 border-y border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-14 lg:py-20 lg:py-20">
          <h2 className="text-2xl font-bold text-ink sm:text-3xl">How it works</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {[
              {
                step: "1",
                title: "Enter your numbers",
                text: "Price, quantity, materials, labor, shipping and what you charge for it. Everything is editable and optional — leave a field at zero if it doesn't apply.",
              },
              {
                step: "2",
                title: "Pick your bank-account country",
                text: "Etsy's payment processing fee follows your bank account, not your buyer. The calculator applies the verified rate for your country, including domestic and international splits.",
              },
              {
                step: "3",
                title: "See your real profit",
                text: "Every fee is itemized with its formula, then your costs are subtracted. You get profit per item, margin, seller proceeds and an easy copy of the whole breakdown.",
              },
            ].map((item) => (
              <div key={item.step} className="rounded-2xl border border-line bg-background p-6">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
                  {item.step}
                </span>
                <h3 className="mt-3 text-base font-semibold text-ink">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------- popular calculators */}
      <section className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14" id="calculators">
        <h2 className="text-2xl font-bold text-ink sm:text-3xl">Popular free calculators</h2>
        <p className="mt-2 max-w-2xl text-ink-soft">
          Ten focused Etsy tools, each with the fee math verified against Etsy&apos;s documentation.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {POPULAR_CALCULATORS.map((calc) => {
            const Icon = calc.icon;
            return (
              <Link
                key={calc.slug}
                href={calculatorPath(calc.slug)}
                className="group rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-brand-border hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand group-hover:bg-surface">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="mt-3 text-base font-semibold text-ink group-hover:text-brand-strong">{calc.name}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{calc.tagline}</p>
              </Link>
            );
          })}
          <Link href="/sales-tax-nexus" className="group rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-brand-border hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand group-hover:bg-surface">
              <ShieldCheck className="h-5 w-5" aria-hidden />
            </span>
            <h3 className="mt-3 text-base font-semibold text-ink group-hover:text-brand-strong">US Sales Tax Nexus Checker</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">Check economic nexus thresholds by state with an interactive US map.</p>
          </Link>
        </div>
        <Link href="#calculators" className="mt-4 inline-block text-sm font-medium text-brand hover:text-brand-strong">
          …plus the break-even, discount, monthly-profit and handmade calculators in the menu above.
        </Link>

        <AdSlot placement="home" className="mt-10" />
      </section>

      {/* ---------------------------------------------------- marketplace calculators */}
      <section className="border-y border-line bg-surface" id="marketplaces">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="text-2xl font-bold text-ink sm:text-3xl">Amazon, eBay &amp; Shopify calculators</h2>
          <p className="mt-2 max-w-2xl text-ink-soft">
            The same product can earn very different profit on different marketplaces. Every tool keeps its fee
            assumptions visible and editable — no hidden rates baked into the result.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {MARKETPLACE_HUBS.map((hub) => {
              const Icon = hub.icon;
              return (
                <Link
                  key={hub.id}
                  href={hub.path}
                  className="group rounded-2xl border border-line bg-background p-5 transition-colors hover:border-brand-border hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand group-hover:bg-surface">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <h3 className="mt-3 text-base font-semibold text-ink group-hover:text-brand-strong">{hub.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{hub.description}</p>
                </Link>
              );
            })}
          </div>
          <Link
            href="/marketplace-profit-comparison"
            className="mt-4 flex flex-col gap-3 rounded-2xl border border-brand-border bg-brand-soft p-5 transition-colors hover:bg-surface sm:flex-row sm:items-center sm:justify-between"
          >
            <span className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface text-brand">
                <Scale className="h-5 w-5" aria-hidden />
              </span>
              <span>
                <span className="block text-base font-semibold text-ink">Compare marketplaces side by side</span>
                <span className="mt-1 block text-sm text-ink-soft">
                  Run one product through Etsy, Amazon FBA, eBay and Shopify and rank the estimated net profit.
                </span>
              </span>
            </span>
            <span className="shrink-0 text-sm font-semibold text-brand-strong">Open comparison →</span>
          </Link>
        </div>
      </section>

      {/* ---------------------------------------------------- why */}
      <section className="border-y border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-14 lg:py-20">
          <h2 className="text-2xl font-bold text-ink sm:text-3xl">Why sellers need a profit calculator</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Receipt,
                title: "Etsy takes more than 6.5%",
                text: "Between the transaction fee, payment processing, listing fees and optional Offsite Ads, a $25 order can easily carry 15–20% in marketplace charges. Seeing every line is the first step to pricing with confidence.",
              },
              {
                icon: BadgePercent,
                title: "Shipping can quietly eat profit",
                text: "Etsy's percentage fees apply to what you charge for shipping too. When postage costs more than you charged, the loss lands entirely on you — the calculator shows that gap per order.",
              },
              {
                icon: BarChart3,
                title: "Ads need honest math",
                text: "A 5x ROAS looks great until materials, labor and fees are counted. The advertising tools compare revenue-based ROAS with actual profit after ads, so you know which campaigns deserve budget.",
              },
              {
                icon: PiggyBank,
                title: "Your labor deserves a price",
                text: "Handmade sellers often pay themselves last. Entering your real minutes and hourly rate makes underpricing visible — and shows exactly how much a price increase puts back in your pocket.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-2xl border border-line bg-background p-5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-soft text-brand">
                    <Icon className="h-4.5 w-4.5" aria-hidden />
                  </span>
                  <h3 className="mt-3 text-sm font-semibold text-ink">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">{item.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------- example breakdown */}
      <section className="mx-auto max-w-6xl px-4 py-14 lg:py-20">
        <h2 className="text-2xl font-bold text-ink sm:text-3xl">Example profit breakdown</h2>
        <p className="mt-2 max-w-2xl text-ink-soft">
          A US seller lists a handmade item at $25.00 and charges $4.50 for shipping. Here is exactly where the money
          goes, computed with the same engine as every calculator on this site.
        </p>
        <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-surface">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-line bg-brand-soft/60">
                <th scope="col" className="px-5 py-3 text-left font-semibold text-ink">
                  Line
                </th>
                <th scope="col" className="px-5 py-3 text-right font-semibold text-ink">
                  Amount (USD)
                </th>
                <th scope="col" className="px-5 py-3 text-left font-semibold text-ink">
                  How it&apos;s calculated
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {EXAMPLE.fees.lines.map((line) => (
                <tr key={line.kind}>
                  <td className="px-5 py-3 font-medium text-ink">{line.label}</td>
                  <td className="px-5 py-3 text-right font-semibold tabular-nums text-ink">
                    −{formatMoney(line.amountMinor, "USD")}
                  </td>
                  <td className="px-5 py-3 text-xs text-ink-faint">{line.formula}</td>
                </tr>
              ))}
              <tr>
                <td className="px-5 py-3 font-medium text-ink">Product, packaging &amp; shipping costs</td>
                <td className="px-5 py-3 text-right font-semibold tabular-nums text-ink">−$11.20</td>
                <td className="px-5 py-3 text-xs text-ink-faint">$6.00 product + $1.00 packaging + $4.20 postage</td>
              </tr>
              <tr>
                <td className="px-5 py-3 font-medium text-ink">Labor (30 min at $18/h)</td>
                <td className="px-5 py-3 text-right font-semibold tabular-nums text-ink">−$9.00</td>
                <td className="px-5 py-3 text-xs text-ink-faint">0.5 h × $18.00</td>
              </tr>
              <tr className="bg-brand-soft/60">
                <td className="px-5 py-3 font-bold text-ink">Estimated net profit</td>
                <td className="px-5 py-3 text-right font-bold tabular-nums text-brand-strong">
                  {formatMoney(EXAMPLE.profit.netProfitMinor, "USD")}
                </td>
                <td className="px-5 py-3 text-xs text-ink-soft">
                  {formatPercent(EXAMPLE.profit.marginPercent)} margin · seller proceeds{" "}
                  {formatMoney(EXAMPLE.profit.proceedsMinor, "USD")}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-ink-faint">
          No Offsite Ads, VAT or currency conversion in this example — turn them on in the calculator to see their
          effect. {FEE_DATA_NOTE}
        </p>
      </section>

      {/* ---------------------------------------------------- guides */}
      <section className="border-y border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-14 lg:py-20">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-ink sm:text-3xl">Educational guides</h2>
              <p className="mt-2 max-w-2xl text-ink-soft">
                Practical, example-driven articles on Etsy fees, pricing and profit — written for beginner sellers.
              </p>
            </div>
            <Link href="/blog" className="shrink-0 text-sm font-semibold text-brand hover:text-brand-strong">
              All guides →
            </Link>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ARTICLES.slice(0, 3).map((article) => (
              <GuideCard key={article.slug} article={article} />
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------- downloads */}
      <DownloadsSection className="mx-auto max-w-6xl px-4 py-14 lg:py-20" />

      {/* ---------------------------------------------------- FAQ */}
      <section className="mx-auto max-w-3xl px-4 py-14 lg:py-20">
        <h2 className="text-2xl font-bold text-ink sm:text-3xl">Frequently asked questions</h2>
        <FaqList faqs={HOME_FAQS} />
        <JsonLd data={faqPageSchema(HOME_FAQS)} />
      </section>

      {/* ---------------------------------------------------- final CTA */}
      <section className="border-t border-line bg-brand-soft">
        <div className="mx-auto max-w-6xl px-4 py-16 text-center">
          <Wallet className="mx-auto h-10 w-10 text-brand" aria-hidden />
          <h2 className="mt-4 text-3xl font-bold text-ink">Ready to see what you really earn?</h2>
          <p className="mx-auto mt-3 max-w-xl text-ink-soft">
            Run one order through the profit calculator — most sellers find at least one fee they weren&apos;t counting.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href="/etsy-profit-calculator"
              className="inline-flex h-12 items-center rounded-lg bg-brand px-6 text-base font-semibold text-white transition-colors hover:bg-brand-strong"
            >
              Open the profit calculator
            </Link>
            <Link
              href="/etsy-fee-calculator"
              className="inline-flex h-12 items-center rounded-lg border border-brand-border bg-surface px-6 text-base font-semibold text-ink transition-colors hover:bg-brand-soft"
            >
              Break down Etsy fees
            </Link>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
        <h2 className="text-2xl font-bold text-ink sm:text-3xl">More seller tools and nexus guides</h2>
        <p className="mt-2 max-w-3xl text-ink-soft">Use EtsyCalc for Etsy profit, pricing, and fee calculators — and for multichannel sales tax nexus checks for Etsy, Amazon, Shopify, and other online stores.</p>
        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          {[
            ["/dashboard","Seller dashboard"],
            ["/sales-tax-nexus","US sales tax nexus checker"],
            ["/economic-nexus-calculator","Economic nexus calculator"],
            ["/us-sales-tax-nexus-calculator","US sales tax nexus calculator"],
            ["/etsy-sales-tax-nexus","Etsy sales tax nexus"],
            ["/amazon-sales-tax-nexus","Amazon sales tax nexus"],
            ["/shopify-sales-tax-nexus","Shopify sales tax nexus"],
            ["/state-sales-tax-nexus","State sales tax nexus"],
          ].map(([href,label]) => <Link key={href ?? "/"} href={href ?? "/"} className="rounded-lg border border-line bg-surface px-3 py-2 text-brand hover:bg-brand-soft">{label}</Link>)}
        </div>
      </section>
    </>
  );
}
