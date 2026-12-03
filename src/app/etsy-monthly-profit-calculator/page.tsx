import { MonthlyProfitCalculator } from "@/components/calculators/monthly-calculator";
import { CalculatorPageShell } from "@/components/layout/calculator-page-shell";
import { buildMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = buildMetadata({
  title: "Etsy Monthly Profit Calculator — Project Monthly & Yearly Earnings",
  description:
    "Free Etsy monthly profit calculator: project monthly and yearly profit from your average order value, costs and fees — with country-specific Etsy fee rates, advertising and fixed costs included.",
  path: "/etsy-monthly-profit-calculator",
  keywords: [
    "etsy monthly profit calculator",
    "etsy monthly earnings calculator",
    "etsy yearly profit calculator",
    "etsy revenue calculator",
    "how much do etsy sellers make",
  ],
});

export default function EtsyMonthlyPage() {
  return (
    <CalculatorPageShell
      name="Etsy Monthly Profit Calculator"
      path="/etsy-monthly-profit-calculator"
      webAppDescription="Free Etsy monthly profit calculator projecting monthly and yearly profit from average order revenue, product costs, Etsy fees by country, advertising spend and fixed monthly costs."
      intro={[
        "\"How much can I actually make on Etsy?\" is the right question, and the answer is never your revenue number. A shop turning $2,950 a month in orders can carry anywhere from a small side income to a real salary depending on costs: Etsy's fees take 10–20% before you start, product and postage take their share, advertising and fixed costs come out of what remains.",
        "This calculator scales your typical order to a month and a year. Feed it your average order revenue and product cost from Etsy's own statistics, pick your bank-account country for the verified fee rates, add advertising and fixed costs — and you get monthly profit, margin, profit per order and a yearly projection you can actually plan around.",
      ]}
      sections={[
        {
          type: "h2",
          text: "How the monthly projection works",
        },
        {
          type: "formula",
          text: "monthly revenue  = orders × average order revenue\nmonthly fees     = fee rate × revenue + flat fee × orders\nproduct costs    = average product cost × orders\nmonthly profit   = revenue − fees − product costs − ads − fixed costs − other\nyearly profit    = monthly profit × 12",
          caption: "Fee rate = 6.5% transaction + processing % + regulatory % (+ Offsite Ads % if you enable it). Flat fee = processing flat fee + listing fee per order.",
        },
        {
          type: "example",
          title: "Worked example — US seller, 100 orders/month",
          lines: [
            { label: "Monthly revenue (100 × $29.50)", value: "$2,950.00", tone: "muted" },
            { label: "Etsy fees (9.5% + $0.45/order)", value: "−$325.25", tone: "neg" },
            { label: "Product costs (100 × $11.20)", value: "−$1,120.00", tone: "neg" },
            { label: "Advertising + fixed costs", value: "−$150.00", tone: "neg" },
            { label: "Estimated monthly profit", value: "$1,354.75", tone: "pos" },
            { label: "Monthly margin", value: "45.9%", tone: "pos" },
            { label: "Yearly projection", value: "$16,257.00", tone: "pos" },
          ],
        },
        {
          type: "callout",
          tone: "info",
          title: "Averages hide extremes",
          text: "One 10-item wholesale order can distort your averages for weeks. Check your Etsy stats over 60–90 days, and re-run the projection when you spot a shift.",
        },
        {
          type: "h2",
          text: "Making the yearly number useful",
        },
        {
          type: "ul",
          items: [
            "**Plan with the monthly profit, decide with the margin.** Profit tells you what's left; margin tells you how much pricing or cost changes will move it.",
            "**Sanity-check against real payouts.** Compare your projected fees against two months of actual Etsy statements — if they diverge, update the fee assumption with the manual override.",
            "**Include your salary in your head, not in the model.** This projection is before your own drawings — subtract what you need to live on to see true business health.",
            "**Model seasonality.** Multiply October–December by 2–3× and January–February by 0.5× for a more honest yearly picture.",
            "**Watch profit per order drift.** If it shrinks month over month, postage or materials are creeping — fix the input costs before they eat the year.",
          ],
        },
        {
          type: "h2",
          text: "Common projection mistakes",
        },
        {
          type: "ul",
          items: [
            "**Projecting revenue, not profit.** Growth that doubles revenue can halve margin if it arrives through ads or discounts.",
            "**Using item price instead of order revenue.** Shipping counts in revenue — and in fees.",
            "**Forgetting that fees scale too.** Every extra dollar of monthly revenue brings roughly 10–15 cents of extra fees with it.",
            "**Treating a good month as the new normal.** December is not a forecast; use trailing averages.",
            "**Ignoring tax.** Profit before tax is not take-home — set aside an amount for income tax that suits your jurisdiction and speak to a professional for specifics.",
          ],
        },
      ]}
      faqs={[
        {
          question: "How much do Etsy sellers make per month?",
          answer:
            "It varies enormously by shop, category and time invested — there's no honest single number. What this calculator gives you is your shop's number: orders × average order revenue minus fees, costs, advertising and fixed expenses. That's the figure worth planning around.",
        },
        {
          question: "What fee percentage should I use?",
          answer:
            "Leave the country setting to do it: the calculator applies the 6.5% transaction fee plus your country's processing rate and any regulatory fee, plus the flat fee and listing fee per order. For a US seller that's about 9.5% plus $0.45 per order; UK sellers run about 11% plus £0.40.",
        },
        {
          question: "Does the yearly projection assume steady growth?",
          answer:
            "It multiplies the monthly result by 12 — a deliberately simple baseline. Use it as a midpoint, then adjust for your own seasonality (most handmade shops peak in Q4).",
        },
        {
          question: "Should advertising be included monthly or per order?",
          answer:
            "Monthly is how you actually pay for Etsy Ads, so this calculator takes a monthly figure. If you want per-order economics instead — for example to judge a single campaign — use the ROAS calculator.",
        },
        {
          question: "What about income tax?",
          answer:
            "The results are before income tax. Tax treatment depends on your country and business structure, so treat the projection as pre-tax and consult a local professional for your specific situation.",
        },
      ]}
      related={[
        "etsy-profit-calculator",
        "etsy-ads-roas-calculator",
        "etsy-break-even-calculator",
        "etsy-digital-product-profit-calculator",
      ]}
    >
      <MonthlyProfitCalculator />
    </CalculatorPageShell>
  );
}
