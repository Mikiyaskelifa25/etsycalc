import { RoasCalculator } from "@/components/calculators/roas-calculator";
import { CalculatorPageShell } from "@/components/layout/calculator-page-shell";
import { buildMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = buildMetadata({
  title: "Etsy Ads ROAS Calculator — Return on Ad Spend & Profit",
  description:
    "Free Etsy Ads ROAS calculator: compute ROAS, ACOS, cost per sale, real profit after advertising, and your break-even ROAS — so you know whether a campaign actually makes money after Etsy fees and costs.",
  path: "/etsy-ads-roas-calculator",
  keywords: [
    "etsy ads roas calculator",
    "etsy roas calculator",
    "etsy advertising calculator",
    "etsy acos",
    "break even roas etsy",
  ],
});

export default function EtsyRoasPage() {
  return (
    <CalculatorPageShell
      name="Etsy Ads ROAS Calculator"
      path="/etsy-ads-roas-calculator"
      webAppDescription="Free Etsy Ads ROAS calculator computing return on ad spend, ACOS, cost per sale, profit after advertising, and the break-even ROAS after Etsy fees and product costs."
      intro={[
        "Etsy's Ads dashboard celebrates revenue: spend $25, earn $125, and the summary shows a healthy 5x. But revenue is not profit. Those five attributed orders still pay the 6.5% transaction fee, your processing rate, listing fees, product costs and postage before a single cent of the ad spend is justified. ROAS answers \"how much revenue did each ad dollar bring?\" — the question that matters is \"how much profit survived?\"",
        "This calculator computes both sides. It derives ROAS and the advertising cost percentage (ACOS) exactly as Etsy reports them, then subtracts fees, product costs and the ad spend to show true profit after advertising — plus the break-even ROAS: the return below which the campaign loses money no matter how impressive it looks.",
      ]}
      sections={[
        {
          type: "h2",
          text: "The ROAS formulas",
        },
        {
          type: "formula",
          text: "ROAS            = attributed revenue ÷ ad spending\nACOS            = ad spending ÷ attributed revenue × 100\ncost per sale   = ad spending ÷ attributed orders\nprofit after ads = attributed revenue − Etsy fees − product costs − ad spending\nbreak-even ROAS  = attributed revenue ÷ maximum profitable spend",
          caption: "ROAS is revenue-based by definition — always pair it with the profit line.",
        },
        {
          type: "example",
          title: "Worked example — $25.00 spend, $125.00 attributed revenue, 5 orders",
          lines: [
            { label: "ROAS", value: "5.00x", tone: "pos" },
            { label: "Advertising cost percentage (ACOS)", value: "20.0%", tone: "muted" },
            { label: "Advertising cost per sale", value: "$5.00", tone: "muted" },
            { label: "Etsy fees on attributed sales", value: "−$14.13", tone: "neg" },
            { label: "Product + shipping costs (5 sales)", value: "−$56.00", tone: "neg" },
            { label: "Profit after advertising", value: "$29.87", tone: "pos" },
            { label: "Break-even ROAS", value: "2.28x", tone: "muted" },
          ],
        },
        {
          type: "callout",
          tone: "tip",
          title: "Read the gap, not just the ratio",
          text: "A 5x ROAS at a 2.28x break-even has room to breathe. A 3x ROAS at a 2.9x break-even is one fee increase away from losing money — even though the dashboard looks fine.",
        },
        {
          type: "h2",
          text: "How to use ROAS honestly",
        },
        {
          type: "ul",
          items: [
            "**Judge campaigns against your own break-even ROAS, not a generic target.** High-cost handmade goods support a much lower ROAS than high-margin digital products.",
            "**Track ROAS per campaign and per product.** Etsy Ads lets you bid by listing — cut spend where attributed orders can't clear the break-even line.",
            "**Include Offsite Ads separately.** Offsite Ads isn't part of your Etsy Ads budget; it's a per-order fee modeled by the [Offsite Ads calculator](/etsy-offsite-ads-calculator).",
            "**Re-check after price changes.** A price rise raises revenue per order and your break-even ROAS falls — the same spend becomes more justifiable.",
            "**Give new listings a testing budget with a deadline.** Spend on a new listing only until you have enough attributed orders to compute an honest profit after ads.",
          ],
        },
        {
          type: "h2",
          text: "Common ROAS mistakes",
        },
        {
          type: "ul",
          items: [
            "**Celebrating revenue ROAS while profit is negative.** The most common — and most expensive — mistake in Etsy advertising.",
            "**Forgetting fees in the profit calculation.** Between 9% and 25% of attributed revenue goes to Etsy before you count a single cost.",
            "**Attributing all growth to ads.** Some of those orders would have happened organically; Etsy Ads can influence as well as create sales.",
            "**Never pausing losers.** Without a break-even line, there's no rule for when to stop — compute one and enforce it.",
            "**Optimizing ROAS at the expense of profit per sale.** A lower-ROAS campaign selling bundles can beat a high-ROAS campaign selling loss leaders.",
          ],
        },
        {
          type: "cta",
          text: "Want the full order-level view with ads included?",
          href: "/etsy-profit-calculator",
          label: "Model ad spend per order",
        },
      ]}
      faqs={[
        {
          question: "What is a good ROAS on Etsy?",
          answer:
            "There's no universal number — the honest benchmark is your break-even ROAS: attributed revenue ÷ the maximum spend that still leaves profit after Etsy fees, product costs and shipping. Staying comfortably above that line matters far more than hitting an arbitrary multiple.",
        },
        {
          question: "How is ROAS different from ACOS?",
          answer:
            "They're two views of the same ratio: ROAS = revenue ÷ spend, ACOS = spend ÷ revenue × 100. A 5x ROAS equals a 20% ACOS. Etsy Ads dashboards often emphasize ROAS; many sellers find ACOS easier to compare against margins.",
        },
        {
          question: "Where do I find attributed revenue and orders?",
          answer:
            "In Etsy Shop Manager, the Etsy Ads dashboard reports attributed revenue and orders for the period and per listing. Use the same period for your ad spend so the ratio stays consistent.",
        },
        {
          question: "Does this include Offsite Ads fees?",
          answer:
            "No — Offsite Ads is a commission-style fee on attributed orders outside your Etsy Ads budget. Model it separately with the Offsite Ads calculator; this tool is for spend-based Etsy Ads campaigns.",
        },
        {
          question: "Why did my profitable campaign become unprofitable without the spend changing?",
          answer:
            "Break-even ROAS moves with your costs and Etsy's rates: a postage increase, a supplier price change, or a regulatory fee in your country all push the break-even line up — the same ROAS can cross from profit into loss.",
        },
      ]}
      related={[
        "etsy-offsite-ads-calculator",
        "etsy-monthly-profit-calculator",
        "etsy-profit-calculator",
        "etsy-pricing-calculator",
      ]}
    >
      <RoasCalculator />
    </CalculatorPageShell>
  );
}
