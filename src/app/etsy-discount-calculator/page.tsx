import { DiscountCalculator } from "@/components/calculators/discount-calculator";
import { CalculatorPageShell } from "@/components/layout/calculator-page-shell";
import { buildMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = buildMetadata({
  title: "Etsy Discount Calculator — Sale Price vs Real Profit",
  description:
    "Free Etsy discount calculator: what a 10%, 20% or 30%-off sale really does to your profit once Etsy fees are recomputed on the discounted order total. Compare full price and sale price side by side.",
  path: "/etsy-discount-calculator",
  keywords: [
    "etsy discount calculator",
    "etsy sale price calculator",
    "etsy coupon profit calculator",
    "etsy discount profit",
    "sale pricing etsy",
  ],
});

export default function EtsyDiscountPage() {
  return (
    <CalculatorPageShell
      name="Etsy Discount Calculator"
      path="/etsy-discount-calculator"
      webAppDescription="Free Etsy discount calculator comparing profit at the full price and at the discounted price, with Etsy fees recomputed on the sale order total."
      intro={[
        "A 20%-off sale doesn't cost you 20% of profit — it usually costs far more, because your costs stay the same while Etsy's percentage fees shrink with the price but your flat fees and postage don't. On a typical $25 handmade order with $16 of costs, 20% off cuts profit by about 75%, and on tighter-margin products it can wipe it out entirely.",
        "This calculator compares the two orders side by side: fees recomputed on the discounted total, profit and margin at each price, and the exact amount the discount takes out of your pocket. It also tells you plainly when the sale price no longer makes money at all.",
      ]}
      sections={[
        {
          type: "h2",
          text: "How the discounted-profit calculation works",
        },
        {
          type: "formula",
          text: "sale price      = original price × (1 − discount)\nfees            = fee rate × (sale price × qty + shipping) + flat fees\nprofit at sale  = revenue at sale − fees − your costs\nprofit lost     = profit at full price − profit at sale price",
          caption: "Fee rate = 6.5% transaction + processing % + regulatory % (+ Offsite Ads % if enabled).",
        },
        {
          type: "example",
          title: "Worked example — $25.00 item, 20% off, US seller",
          lines: [
            { label: "Profit at $25.00 (20.5% margin)", value: "$6.05", tone: "pos" },
            { label: "Discounted price", value: "$20.00", tone: "muted" },
            { label: "Fees at full price", value: "−$3.25", tone: "muted" },
            { label: "Fees at sale price", value: "−$2.78", tone: "muted" },
            { label: "Profit at $20.00 (6.2% margin)", value: "$1.52", tone: "neg" },
            { label: "Profit lost to the discount", value: "$4.53", tone: "neg" },
          ],
        },
        {
          type: "callout",
          tone: "warn",
          title: "Your costs don't discount",
          text: "Materials, labor and postage are identical whether the listing is full price or on sale. That's why percentage discounts bite hardest on low-margin products — the same 20% barely dents a 60%-margin item.",
        },
        {
          type: "h2",
          text: "Smarter ways to run Etsy sales",
        },
        {
          type: "ul",
          items: [
            "**Discount to your real floor, not from your wish price.** Compute the lowest profitable price with the [pricing calculator](/etsy-pricing-calculator), then discount from a raised list price if you must.",
            "**Prefer bundles over percentages.** 'Buy 2, save $3' keeps per-item economics intact and raises order value — which also spreads the flat fees thinner.",
            "**Watch shipping-inclusive coupons.** Free shipping on top of a percentage cut can push an order below zero; check the shipping gap in the inputs.",
            "**Cap the depth on cheap items.** Under ~$15, flat fees are a large share of the price; 30% off an $8 item often erases the profit entirely.",
            "**Test the math before scheduling.** Run every planned promotion through this calculator — ten minutes here protects a month of margin.",
          ],
        },
        {
          type: "h2",
          text: "Common discount mistakes",
        },
        {
          type: "ul",
          items: [
            "**Thinking of discounts as 'Etsy takes less'.** Fees do shrink with price, but by only about a tenth of the discount — costs do the damage.",
            "**Stacking discounts.** A shop-wide sale on top of a coupon code and free shipping compounds faster than any one of them alone.",
            "**Forgetting Offsite Ads on promo orders.** Attributed sale orders pay 15% on the *discounted* total — still a large fee.",
            "**Permanently-low 'sale' prices.** Buyers notice, and your full-price margin history disappears from your own accounting.",
            "**Not modeling quantity discounts.** Multi-quantity orders pay the flat fee once — a volume deal can be more profitable than a blanket sale.",
          ],
        },
      ]}
      faqs={[
        {
          question: "Does Etsy charge fees on the discounted price or the original?",
          answer:
            "On the discounted price. Transaction, processing and Offsite Ads fees are all calculated on what the buyer actually paid — including discounted shipping. Only your own costs stay the same.",
        },
        {
          question: "How big a discount can I afford?",
          answer:
            "Work backwards from profit: find the lowest profitable sale price, subtract it from your list price, and that difference — as a percentage of the list price — is your maximum sustainable discount. This calculator shows both prices' profits so you can pick the exact number.",
        },
        {
          question: "Do Etsy coupons work with sale prices?",
          answer:
            "They stack by default: Etsy applies the sale price and then the coupon discount. Model the combined percentage in the discount field to see the true profit.",
        },
        {
          question: "Is a discounted order still worth it for marketing?",
          answer:
            "Sometimes — a sale that breaks even can justify itself by building reviews and repeat buyers. The calculator gives you the honest cost per order of that marketing, so it's a decision, not an accident.",
        },
        {
          question: "What about 'free shipping' as a discount?",
          answer:
            "Free shipping lowers revenue by your full shipping charge while your postage cost stays — often more damaging than a 20% price cut. Enter your shipping figures and set the discount to the shipping amount to compare.",
        },
      ]}
      related={[
        "etsy-pricing-calculator",
        "etsy-profit-calculator",
        "etsy-digital-product-profit-calculator",
        "etsy-fee-calculator",
      ]}
    >
      <DiscountCalculator />
    </CalculatorPageShell>
  );
}
