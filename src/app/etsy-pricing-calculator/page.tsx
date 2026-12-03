import { PricingCalculator } from "@/components/calculators/pricing-calculator";
import { CalculatorPageShell } from "@/components/layout/calculator-page-shell";
import { buildMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = buildMetadata({
  title: "Etsy Pricing Calculator — Hit Your Target Profit",
  description:
    "Free Etsy pricing calculator: find the selling price you need for a target profit or margin, including transaction fees, country-specific payment processing, shipping and labor. Worked examples included.",
  path: "/etsy-pricing-calculator",
  keywords: [
    "etsy pricing calculator",
    "etsy price calculator",
    "how to price etsy products",
    "etsy profit margin calculator",
    "etsy pricing formula",
  ],
});

export default function EtsyPricingCalculatorPage() {
  return (
    <CalculatorPageShell
      name="Etsy Pricing Calculator"
      path="/etsy-pricing-calculator"
      webAppDescription="Free Etsy pricing calculator that solves for the selling price needed to reach a fixed profit or a target profit margin after Etsy fees, shipping, labor and product costs."
      intro={[
        "Pricing backwards is the most reliable way to protect your margin: instead of guessing a price and hoping the profit survives the fees, you tell the calculator what you want to earn and it solves for the price that gets you there — including the 6.5% transaction fee, your country's payment processing rate, listing fees and, if you use them, Offsite Ads.",
        "Two modes cover the two ways sellers think about pricing. Fixed profit answers \"what price earns me exactly $5.00 per order?\" and the margin mode answers \"what price gives me a 25% profit margin?\" Both include your materials, labor time, packaging and the gap between shipping you charge and shipping you pay.",
      ]}
      sections={[
        {
          type: "h2",
          text: "The pricing formula",
        },
        {
          type: "p",
          text: "Etsy's percentage fees take a slice of every extra dollar of price, while flat fees (the processing flat fee and the listing fee) stay constant per order. That's why the formula looks like this — the flat fees and costs are recovered first, then the fee percentage scales the rest:",
        },
        {
          type: "formula",
          text: "Fixed profit target:\nprice = (target profit + flat fees + costs) ÷ (quantity × (1 − fee rate)) − shipping ÷ quantity\n\nMargin target:\nprice = [(costs + flat fees) ÷ (1 − fee rate − margin) − shipping] ÷ quantity",
          caption: "Fee rate = transaction 6.5% + processing % + regulatory fee % (+ Offsite Ads % if enabled).",
        },
        {
          type: "example",
          title: "Worked example — US seller, fixed $5.00 profit",
          lines: [
            { label: "Costs (materials, packaging, labor, shipping)", value: "$20.20", tone: "muted" },
            { label: "Flat fees (processing + listing)", value: "$0.45", tone: "muted" },
            { label: "Fee rate (6.5% transaction + 3% processing)", value: "9.5%", tone: "muted" },
            { label: "Target profit", value: "$5.00", tone: "muted" },
            { label: "Recommended price", value: "$23.85", tone: "pos" },
          ],
        },
        {
          type: "p",
          text: "Check it: revenue $23.85 + $4.50 shipping = $28.35. Fees are 9.5% of that ($2.69) plus $0.45 flat, i.e. $3.14. Revenue − fees − costs = $28.35 − $3.14 − $20.20 = $5.01 — the penny over comes from rounding the price up so the target is always met.",
        },
        {
          type: "h2",
          text: "Practical pricing advice for Etsy sellers",
        },
        {
          type: "ul",
          items: [
            "**Price your labor first.** If the recommended price feels high, the problem is usually unbilled labor, not the market. Compare with the [handmade product calculator](/etsy-handmade-product-profit-calculator).",
            "**Round for the platform.** $23.85 converts badly to a competitive listing — try $23.95 or $24.00; both still clear the target.",
            "**Keep an eye on the margin mode at low prices.** A 40% margin on a $6 item may be impossible once flat fees are counted — the calculator tells you when fee rate + margin exceed 100%.",
            "**If Offsite Ads drives your sales, price with it on.** A 15% fee on attributed orders is the single biggest optional cost most sellers forget.",
            "**Test shipping separately.** Undercharged postage hurts more than a slightly higher item price, because fees apply to shipping either way.",
          ],
        },
        {
          type: "h2",
          text: "Common pricing mistakes",
        },
        {
          type: "ul",
          items: [
            "**Using a flat 'multiply by 2' rule.** Multiples ignore how fees, shipping and labor scale — a $5 item and a $50 item have very different effective fee rates.",
            "**Forgetting the flat processing fee.** On low-priced items the fixed $0.25–$0.30 can add 5–6% on its own.",
            "**Counting profit before labor.** Revenue minus materials is not profit if you spent an hour making it.",
            "**Ignoring Offsite Ads until the bill arrives.** If your shop is under the threshold, attributed orders carry 15% — build it into the price.",
            "**Never re-pricing.** Postage rates and fees change; re-run your bestsellers through this calculator every few months.",
          ],
        },
        {
          type: "cta",
          text: "Want to see how that price survives real fees and costs? Run it through the full profit calculator.",
          href: "/etsy-profit-calculator",
          label: "Check the profit at this price",
        },
      ]}
      faqs={[
        {
          question: "Should I use fixed profit or margin mode?",
          answer:
            "Fixed profit suits one-off made-to-order items where you know what your time is worth per piece. Margin mode suits product lines: a consistent percentage keeps pricing coherent as costs change, and it scales with price increases.",
        },
        {
          question: "Does the calculator include Etsy's Offsite Ads fee?",
          answer:
            "Only when you switch it on — it adds 15% (or 12% once you've passed US$10,000 in trailing 365-day sales) to the fee rate used in the formula. If you don't price for it and Etsy advertises your item, that fee comes straight out of your profit.",
        },
        {
          question: "Why is my recommended price rounded up?",
          answer:
            "Fees are rounded to the cent per charge. Solving the formula gives a fractional cent, so the calculator rounds up to guarantee the target is met rather than missed by a rounding error.",
        },
        {
          question: "What margin is realistic on Etsy?",
          answer:
            "It varies hugely by category, but once materials, labor, shipping and fees are counted many profitable sellers land in the 15–30% range. The honest approach is to compute your floor price first, then check competitor prices and adjust shipping, bundles or product cost rather than cutting labor.",
        },
        {
          question: "Can I price digital products with this?",
          answer:
            "Yes — set shipping to zero and materials to your amortized design cost. For monthly-volume planning and break-even units, the [digital product profit calculator](/etsy-digital-product-profit-calculator) is purpose-built for downloads.",
        },
      ]}
      related={[
        "etsy-profit-calculator",
        "etsy-fee-calculator",
        "etsy-handmade-product-profit-calculator",
        "etsy-digital-product-profit-calculator",
      ]}
    >
      <PricingCalculator />
    </CalculatorPageShell>
  );
}
