import { HandmadeCalculator } from "@/components/calculators/handmade-calculator";
import { CalculatorPageShell } from "@/components/layout/calculator-page-shell";
import { buildMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = buildMetadata({
  title: "Handmade Product Profit Calculator — Does Your Price Pay You?",
  description:
    "Free handmade product profit calculator for Etsy: enter materials, your real labor time and hourly rate, shipping and overhead, and see whether your price covers your work — plus profit, margin and fee breakdown.",
  path: "/etsy-handmade-product-profit-calculator",
  keywords: [
    "handmade product calculator",
    "etsy handmade pricing calculator",
    "craft pricing calculator",
    "handmade item cost calculator",
    "labor cost calculator handmade",
  ],
});

export default function EtsyHandmadePage() {
  return (
    <CalculatorPageShell
      name="Handmade Product Profit Calculator"
      path="/etsy-handmade-product-profit-calculator"
      webAppDescription="Free handmade product profit calculator checking whether an Etsy price covers materials, the maker's labor at a fair hourly rate, shipping and overhead — with full profit, margin and fee breakdown."
      intro={[
        "Handmade sellers pay themselves last — and often, accidentally, never. The usual failure isn't materials running over; it's labor quietly vanishing: an hour of skilled work priced in at zero because \"I'd be making it anyway.\" This calculator makes your time a real cost line, alongside materials, packaging, shipping, Etsy's fees and a fair share of monthly overhead, then asks the blunt questions: does the price cover your materials and labor? And after every other expense, does the remaining profit actually repay your hours at the rate you entered?",
        "The two verdicts at the top of the results give you a straight answer, and the breakdown shows exactly where the selling price goes. If the second check fails, the profit isn't really profit — it's your own unpaid time leaving the building.",
      ]}
      sections={[
        {
          type: "h2",
          text: "How the labor coverage check works",
        },
        {
          type: "formula",
          text: "labor cost        = hourly rate × (minutes ÷ 60) × quantity\noverhead per order = monthly overhead ÷ monthly orders\nprofit             = revenue − Etsy fees − materials − packaging\n                     − shipping you pay − labor − overhead\n\ncheck 1: price covers materials + labor\ncheck 2: profit after all costs ≥ labor value",
          caption: "Both checks use the verified fee rates for your bank-account country.",
        },
        {
          type: "example",
          title: "Worked example — $42.00 handmade piece, 1 hour at $20.00/h",
          lines: [
            { label: "Revenue ($42.00 + $4.50 shipping)", value: "$46.50", tone: "muted" },
            { label: "Etsy fees (6.5% + 3% + $0.25 + listing)", value: "−$4.87", tone: "neg" },
            { label: "Materials + packaging", value: "−$5.50", tone: "neg" },
            { label: "Shipping you pay", value: "−$4.20", tone: "neg" },
            { label: "Overhead allocated ($150 ÷ 30 orders)", value: "−$5.00", tone: "neg" },
            { label: "Your labor (1 hour @ $20.00)", value: "−$20.00", tone: "neg" },
            { label: "Net profit", value: "$6.93", tone: "pos" },
            { label: "Verdict", value: "Labor not fully repaid by profit", tone: "neg" },
          ],
        },
        {
          type: "callout",
          tone: "warn",
          title: "Profit smaller than labor = underpricing",
          text: "In the example above the shop books a $6.93 \"profit\" — but $20 of labor went in. The real hourly outcome is $6.93 for an hour of skilled work. Raise the price, cut making time, or accept it knowingly; the calculator's job is to make the choice visible.",
        },
        {
          type: "h2",
          text: "Pricing advice for handmade sellers",
        },
        {
          type: "ul",
          items: [
            "**Pay your hours a real rate.** Pick a number you'd pay someone else — local living wage as a floor, specialist rate for skilled craft — and enter it honestly.",
            "**Count all the minutes.** Design, sourcing, finishing, photography, packing and messages are labor; only batch-friendly steps can be amortized across items.",
            "**Allocate overhead or lose it.** Tools, studio costs and software are real. Spreading $150 over 30 orders adds $5 per order — ignoring it quietly erases your margin.",
            "**Compare against the pricing calculator.** When the verdict is red, use the [pricing calculator](/etsy-pricing-calculator) to solve for the price that pays you properly.",
            "**Re-check when materials move.** A 10% materials increase is invisible in revenue but very visible in an hourly-rate verdict.",
          ],
        },
        {
          type: "h2",
          text: "Common handmade pricing mistakes",
        },
        {
          type: "ul",
          items: [
            "**Pricing at materials × 2.** The classic formula ignores labor entirely — the biggest cost in most handmade items.",
            "**Zeroing out your own time \"for now\".** 'Now' becomes permanent, and scaling the shop scales the unpaid work.",
            "**Charging cost shipping.** Etsy's percentage fees apply to shipping too; charging exactly postage means fees come out of the item price.",
            "**Forgetting rework and waste.** Failed batches, remakes and offcuts belong in material cost per sellable item.",
            "**Underpricing custom work.** One-off items carry design and communication time — model them as their own product with higher labor minutes.",
          ],
        },
        {
          type: "cta",
          text: "Once your price pays you properly, check how discounts would affect it.",
          href: "/etsy-discount-calculator",
          label: "Stress-test your sale price",
        },
      ]}
      faqs={[
        {
          question: "What hourly rate should I pay myself?",
          answer:
            "A common approach: start at your local living wage as the floor, then raise it toward what your skill level commands — hobby-hourly for simple assembly, professional rates for skilled craft. The key is entering a number and letting the calculator tell you whether the price supports it.",
        },
        {
          question: "How much overhead should each order carry?",
          answer:
            "Divide your true monthly overhead (studio, tools, software, utilities) by your realistic monthly order count. If you're unsure, 10–20% of the item price is a common allocation for small handmade shops.",
        },
        {
          question: "Why does my profit look smaller than Etsy's deposit?",
          answer:
            "Etsy's deposit (seller proceeds) is revenue minus fees only. Profit additionally removes materials, packaging, shipping you pay, your labor and overhead — that's why a healthy-looking deposit can still be a loss once your own costs are counted.",
        },
        {
          question: "Should shipping profit be counted in margin?",
          answer:
            "Order revenue includes what you charge for shipping, and fees apply to it. If you charge more than postage costs, that difference supports the item's margin; if you charge less, it subtracts. The calculator models exactly what you entered.",
        },
        {
          question: "How do I price one-of-a-kind pieces?",
          answer:
            "Model them with their true labor minutes (including design and communication time) and consider a higher hourly rate for bespoke work. Then verify the resulting price against your market — the calculator gives you the floor, not the ceiling.",
        },
      ]}
      related={[
        "etsy-pricing-calculator",
        "etsy-profit-calculator",
        "etsy-break-even-calculator",
        "etsy-fee-calculator",
      ]}
    >
      <HandmadeCalculator />
    </CalculatorPageShell>
  );
}
