import { BreakEvenCalculator } from "@/components/calculators/break-even-calculator";
import { CalculatorPageShell } from "@/components/layout/calculator-page-shell";
import { buildMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = buildMetadata({
  title: "Etsy Break-Even Calculator — Orders & Revenue to Recover Costs",
  description:
    "Free Etsy break-even calculator: how many orders and how much revenue you need to recover startup costs and monthly fixed costs, including Etsy fees, shipping and materials — with a time estimate based on your sales pace.",
  path: "/etsy-break-even-calculator",
  keywords: [
    "etsy break even calculator",
    "break even point etsy shop",
    "how many sales to break even etsy",
    "etsy startup cost calculator",
    "break even revenue calculator",
  ],
});

export default function EtsyBreakEvenPage() {
  return (
    <CalculatorPageShell
      name="Etsy Break-Even Calculator"
      path="/etsy-break-even-calculator"
      webAppDescription="Free Etsy break-even calculator computing the number of orders and revenue required to recover startup and fixed monthly costs, including Etsy fees, shipping and per-order costs, with a time estimate."
      intro={[
        "Every Etsy shop starts in the red: equipment, initial supplies, packaging stock, software — and it stays there until each order's contribution has paid all of it back. The break-even point is where cumulative contribution equals your investment, and knowing that number turns \"I hope this works\" into a concrete target: 34 orders, roughly $1,000 of revenue, about a month at your current pace.",
        "The calculator computes contribution per order — what an order really adds after the 6.5% transaction fee, your country's payment processing rate, listing fees, materials, packaging and the shipping gap — then divides your startup costs and monthly fixed costs by it. An optional sales-pace estimate converts orders into months.",
      ]}
      sections={[
        {
          type: "h2",
          text: "The break-even formula",
        },
        {
          type: "formula",
          text: "contribution per order = order revenue − (percentage fees × revenue)\n                         − flat fees − item costs − shipping you pay − other variable costs\n\nbreak-even orders = startup costs ÷ contribution per order\nbreak-even revenue = break-even orders × order revenue",
          caption: "Percentage fees = 6.5% transaction + processing % + regulatory fee % (+ Offsite Ads % if enabled).",
        },
        {
          type: "example",
          title: "Worked example — US seller, $500 startup",
          lines: [
            { label: "Order revenue ($25.00 + $4.50 shipping)", value: "$29.50", tone: "muted" },
            { label: "Percentage fees (9.5%)", value: "−$2.80", tone: "neg" },
            { label: "Flat fees (processing + listing)", value: "−$0.45", tone: "neg" },
            { label: "Item costs + shipping you pay", value: "−$11.20", tone: "neg" },
            { label: "Contribution per order", value: "$15.05", tone: "pos" },
            { label: "Break-even orders", value: "34", tone: "muted" },
            { label: "Break-even revenue", value: "$1,003.00", tone: "muted" },
            { label: "Time to break even at 40 orders/month", value: "≈ 0.9 months", tone: "pos" },
          ],
        },
        {
          type: "callout",
          tone: "tip",
          title: "Two break-even numbers matter",
          text: "The startup-only figure shows what pays back your investment. The second one — including monthly fixed costs — is what actually keeps a shop alive: if monthly fixed costs eat your contribution at your sales pace, the calculator warns you that break-even is unreachable at the current price.",
        },
        {
          type: "h2",
          text: "How to use your break-even number",
        },
        {
          type: "ul",
          items: [
            "**Turn it into a deadline.** 34 orders at 40 per month is under a month; at 5 per month it's 7 months. The time estimate makes goals real.",
            "**Watch the contribution, not just the price.** Raising price by $2 raises contribution by more than $2 (fees take a slice of the rest) — small price moves shorten break-even dramatically.",
            "**Include realistic shipping.** Postage you undercharge comes straight out of contribution, adding orders to your break-even count.",
            "**Re-run after every cost change.** New postage rates, a supplier change or an Etsy fee update shifts the target — keep it current.",
            "**Use it for product launches too.** A new product line with $200 of development cost has its own break-even — model it per product, not just per shop.",
          ],
        },
        {
          type: "h2",
          text: "Common break-even mistakes",
        },
        {
          type: "ul",
          items: [
            "**Ignoring Etsy fees in contribution.** Using revenue minus materials alone can understate your costs by 10–15% and hide the real break-even.",
            "**Leaving labor out.** If your own time isn't paid back by break-even, you're volunteering — price it in with the [handmade calculator](/etsy-handmade-product-profit-calculator).",
            "**Forgetting monthly fixed costs.** Etsy Plus, tools and software keep accruing while you sell toward the startup figure.",
            "**Assuming constant sales.** Shops ramp up; if month one is 10 orders and month four is 40, your real time-to-break-even is longer than the flat estimate.",
            "**Treating break-even as a finish line.** Past break-even, contribution becomes profit — the same math powers the [monthly profit calculator](/etsy-monthly-profit-calculator).",
          ],
        },
      ]}
      faqs={[
        {
          question: "What's the difference between break-even orders and break-even revenue?",
          answer:
            "Orders counts how many sales it takes; revenue is the total money flowing through the shop at that point (orders × average order revenue). Revenue matters for tax, bookkeeping and knowing when your cash position recovers.",
        },
        {
          question: "Do I include my own labor in the costs?",
          answer:
            "Yes, if you want an honest break-even. Add your making time as an hourly cost in the item costs or other variable field. Break-even that ignores labor only tells you when the shop repays materials — not when it pays you.",
        },
        {
          question: "Why are there two break-even order numbers?",
          answer:
            "The first recovers your one-time startup costs. The second also covers fixed monthly costs while you sell, using your assumed monthly order pace — it's always equal or higher, and it's the one that matches reality for most shops.",
        },
        {
          question: "What if my contribution per order is negative?",
          answer:
            "Then every order deepens the hole and break-even is mathematically impossible at this price — the calculator says so explicitly. Raise the price, cut item or shipping costs, or change the product before spending on anything else.",
        },
        {
          question: "Does Offsite Ads change my break-even?",
          answer:
            "It can significantly. An attributed order pays an extra 15% (or 12%), which shrinks contribution per order — switch the toggle on to see a conservative break-even that assumes a share of orders arrive through Offsite Ads.",
        },
      ]}
      related={[
        "etsy-pricing-calculator",
        "etsy-profit-calculator",
        "etsy-monthly-profit-calculator",
        "etsy-fee-calculator",
      ]}
    >
      <BreakEvenCalculator />
    </CalculatorPageShell>
  );
}
