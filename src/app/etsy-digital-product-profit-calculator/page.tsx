import { DigitalProductCalculator } from "@/components/calculators/digital-calculator";
import { CalculatorPageShell } from "@/components/layout/calculator-page-shell";
import { buildMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = buildMetadata({
  title: "Etsy Digital Product Profit Calculator — Per-Download Profit",
  description:
    "Free Etsy digital product profit calculator: profit per download, monthly and yearly earnings, margins after Etsy fees, and how many sales it takes to recover your design costs. Built for printables, planners, templates and ebooks.",
  path: "/etsy-digital-product-profit-calculator",
  keywords: [
    "etsy digital product calculator",
    "etsy digital downloads profit",
    "printable pricing calculator",
    "etsy digital product fees",
    "digital product pricing calculator",
  ],
});

export default function EtsyDigitalProductPage() {
  return (
    <CalculatorPageShell
      name="Digital Product Profit Calculator"
      path="/etsy-digital-product-profit-calculator"
      webAppDescription="Free Etsy digital product profit calculator computing profit per download, monthly and yearly profit, margin after Etsy fees, and break-even sales to recover one-time design costs."
      intro={[
        "Digital downloads — printable worksheets, planners, templates, ebooks, clip art — have almost no per-unit cost, but Etsy's fees still take the same slice as they do from physical orders: the 6.5% transaction fee, your country's payment processing fee, and a listing fee that auto-renews every time a digital item sells. What changes is the leverage: your design cost is paid once, and every sale after break-even is close to pure margin.",
        "This calculator works out profit per download at your list price and any running discount, scales it into monthly and yearly profit at your sales volume, and tells you how many sales it takes to recover what you spent building the product — software, fonts, stock graphics or your own design hours.",
      ]}
      sections={[
        {
          type: "h2",
          text: "How the per-download calculation works",
        },
        {
          type: "formula",
          text: "Sale price      = list price × (1 − discount)\nFees per sale   = (6.5% + processing %) × sale price + flat fee + listing fee\nProfit per sale = sale price − fees per sale\nMonthly profit  = profit per sale × sales − monthly advertising\nDesign break-even = design cost ÷ profit per sale",
          caption: "Digital orders have no shipping, so the fee base is the item price only.",
        },
        {
          type: "example",
          title: "Worked example — $6.00 printable, US seller, 40 sales/month",
          lines: [
            { label: "Sale price (no discount)", value: "$6.00", tone: "muted" },
            { label: "Fees per sale (9.5% + $0.45 flat)", value: "−$1.02", tone: "neg" },
            { label: "Profit per download", value: "$4.98", tone: "pos" },
            { label: "Profit margin", value: "83.0%", tone: "pos" },
            { label: "Monthly profit (40 sales)", value: "$199.20", tone: "pos" },
            { label: "Sales to recover $120 design cost", value: "25", tone: "muted" },
          ],
        },
        {
          type: "callout",
          tone: "info",
          title: "Watch the flat fee on cheap products",
          text: "On a $3.00 download, the fixed fees (processing flat fee + listing fee ≈ $0.45) are 15% of the price by themselves. At low price points the percentage matters less than the flat fees — price downloads at $5+ where possible, or bundle them.",
        },
        {
          type: "h2",
          text: "Pricing advice for digital sellers",
        },
        {
          type: "ul",
          items: [
            "**Price bundles, not single files.** A $12 bundle of five templates pays the flat fees once and triples the per-download profit of a $4 listing.",
            "**Treat discounts as a fee multiplier problem.** A 30%-off sale cuts your profit faster than it cuts your fees — run the sale price through the calculator (or the [discount calculator](/etsy-discount-calculator)) before you schedule it.",
            "**Amortize design honestly.** Divide the true cost of building the product by expected lifetime sales; if that exceeds 10–20% of the price, the product needs a higher price or a bigger market.",
            "**Track conversion, not just profit.** Digital shops live on volume; the monthly profit figure is only as good as your sales estimate — re-check it against real Etsy stats each month.",
            "**Remember the auto-renew.** Every sale of a digital listing triggers another US$0.20-equivalent listing fee — it's small, but it's per-sale, not per-listing.",
          ],
        },
        {
          type: "h2",
          text: "Common mistakes with digital products",
        },
        {
          type: "ul",
          items: [
            "**Assuming downloads are fee-free.** Transaction, processing and listing fees all apply to digital orders.",
            "**Forgetting design time.** 6 hours at $20/h is a $120 cost — leaving it out makes every download look artificially profitable.",
            "**Underpricing to compete.** Digital markets race to the bottom; differentiate with quality, breadth (bundles) or personalization instead of racing to $2.",
            "**Ignoring VAT/GST collected by Etsy.** In some jurisdictions Etsy collects buyer tax on digital goods — it's passed through, but check your statements so you don't mistake it for revenue.",
            "**Running permanent sales.** A shop that's always 40% off has trained buyers to never pay list price — model your *everyday* price, not the promo price.",
          ],
        },
        {
          type: "cta",
          text: "Ready to plan your whole download shop month by month?",
          href: "/etsy-monthly-profit-calculator",
          label: "Project monthly earnings",
        },
      ]}
      faqs={[
        {
          question: "Does Etsy charge transaction fees on digital downloads?",
          answer:
            "Yes — the 6.5% transaction fee applies to digital orders just like physical ones, calculated on the item price. There's no shipping component, but payment processing and the listing fee also apply.",
        },
        {
          question: "Why is there a listing fee on every sale?",
          answer:
            "When a digital item sells, Etsy automatically renews the listing so it stays available for the next buyer, and each renewal costs US$0.20-equivalent. That's why this calculator treats the listing fee as a per-sale cost.",
        },
        {
          question: "How do I calculate break-even for a digital product?",
          answer:
            "Divide your one-time design cost by the profit per download. At $4.98 profit per sale, a $120 product breaks even after 25 sales. The calculator computes this automatically and flags when per-download profit is negative.",
        },
        {
          question: "Should I price digital products higher to allow for sales?",
          answer:
            "Many sellers list at a price that leaves healthy margin *after* a typical 20–40% discount. Model both: enter your list price with the discount field set to your most common promotion and make sure the per-download profit still works.",
        },
        {
          question: "Are VAT and sales tax included in these results?",
          answer:
            "No. Buyer-paid taxes collected by Etsy are passed through to you and are not revenue; this calculator estimates fees and profit on your item price only. Your actual payout statements will show tax lines separately.",
        },
      ]}
      related={[
        "etsy-profit-calculator",
        "etsy-monthly-profit-calculator",
        "etsy-discount-calculator",
        "etsy-pricing-calculator",
      ]}
    >
      <DigitalProductCalculator />
    </CalculatorPageShell>
  );
}
