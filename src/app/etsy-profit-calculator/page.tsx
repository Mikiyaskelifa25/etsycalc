import { ProfitCalculator } from "@/components/calculators/profit-calculator";
import { CalculatorPageShell } from "@/components/layout/calculator-page-shell";
import { buildMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = buildMetadata({
  title: "Etsy Profit Calculator — Real Profit Per Order",
  description:
    "Free Etsy profit calculator: see your real profit per order after transaction fees, country-specific payment processing, listing fees, materials, labor, shipping and ads — with a full fee breakdown and margin.",
  path: "/etsy-profit-calculator",
  keywords: [
    "etsy profit calculator",
    "etsy seller profit calculator",
    "etsy profit margin calculator",
    "etsy net profit calculator",
    "how much profit etsy",
  ],
});

export default function EtsyProfitCalculatorPage() {
  return (
    <CalculatorPageShell
      name="Etsy Profit Calculator"
      path="/etsy-profit-calculator"
      webAppDescription="Free Etsy profit calculator showing net profit, profit per item, margin and seller proceeds per order after all Etsy fees, product costs, labor, shipping and advertising."
      intro={[
        "Revenue feels like success; profit is what pays you. A $25 order can lose money once Etsy's 6.5% transaction fee, payment processing, listing fees, postage and your materials are counted — or it can earn a healthy 20% margin. The difference is invisible on a sales dashboard and obvious here.",
        "This is the most complete calculator in the suite: it itemizes every Etsy fee for your bank-account country, then subtracts product costs, materials, packaging, labor time at your hourly rate, the shipping you pay, and advertising. You get net profit, profit per item, margin, total expense share and the seller proceeds Etsy will actually deposit — with every fee line's formula shown, and everything saved privately in your browser.",
      ]}
      sections={[
        {
          type: "h2",
          text: "How profit is calculated",
        },
        {
          type: "formula",
          text: "revenue    = price × quantity + shipping charged\nfees       = transaction 6.5% + processing % + flat fee + listing fees\n             (+ Offsite Ads, currency conversion, regulatory fee, VAT)\ncosts      = product/materials × qty + packaging + shipping paid\n             + labor (minutes × hourly rate) + other + ads\nnet profit = revenue − fees − costs",
          caption: "Every fee is rounded half-up to your currency's minor unit, like a real charge.",
        },
        {
          type: "example",
          title: "Worked example — US seller, $25.00 item + $4.50 shipping",
          lines: [
            { label: "Revenue", value: "$29.50", tone: "muted" },
            { label: "Etsy fees (transaction, processing, listing)", value: "−$3.26", tone: "neg" },
            { label: "Seller proceeds", value: "$26.24", tone: "pos" },
            { label: "Product, packaging & shipping costs", value: "−$11.20", tone: "neg" },
            { label: "Labor (30 min @ $18.00/h)", value: "−$9.00", tone: "neg" },
            { label: "Estimated net profit", value: "$6.04", tone: "pos" },
            { label: "Profit margin", value: "20.5%", tone: "pos" },
            { label: "Kept per $100 of sales", value: "$20.47", tone: "pos" },
          ],
        },
        {
          type: "callout",
          tone: "info",
          title: "Proceeds vs profit — know the difference",
          text: "Seller proceeds ($26.24 above) is what lands in your Etsy Payments account. Net profit ($6.04) is what you actually earned after your own costs. Shops that only watch proceeds routinely overestimate their income.",
        },
        {
          type: "h2",
          text: "How to get the most out of this calculator",
        },
        {
          type: "ul",
          items: [
            "**Start with your bestseller.** Enter its exact price, costs and shipping — one honest order beats ten guesses.",
            "**Price your labor even if you're solo.** 30 minutes at $18/h is $9 of cost that otherwise hides inside \"profit\".",
            "**Turn on Offsite Ads if your shop is under the US$10k threshold.** You can't opt out, so the 15% belongs in your baseline.",
            "**Use the manual override when your statements disagree.** If your actual processing fee differs from the published rate, exact beats estimated.",
            "**Save scenarios with Copy results.** Paste into a spreadsheet and compare products, prices and countries side by side.",
          ],
        },
        {
          type: "h2",
          text: "Common profit-calculation mistakes",
        },
        {
          type: "ul",
          items: [
            "**Counting revenue minus materials as profit.** Fees, shipping and labor come out before profit exists.",
            "**Forgetting shipping on both sides.** You're paid shipping and you pay postage — and fees apply to the charged amount.",
            "**Leaving Offsite Ads out.** At 15% it's often the largest single fee after transaction fees.",
            "**Ignoring small costs.** Packaging, thank-you cards and labels add up to real money across 100 orders.",
            "**Not re-checking after Etsy changes.** Rates are verified regularly here, but your own account statement is the final word.",
          ],
        },
        {
          type: "cta",
          text: "Now that one order makes sense, scale it to a month.",
          href: "/etsy-monthly-profit-calculator",
          label: "Project monthly profit",
        },
        {
          type: "p",
          text: "Launching a new shop? Once you know your profit per order, use the contribution-per-order method to work out how many sales it takes to recover your startup costs — see [How to Calculate Break-Even Sales for Your Etsy Shop](/blog/how-to-calculate-break-even-sales-for-your-etsy-shop).",
        },
      ]}
      faqs={[
        {
          question: "How do I calculate my Etsy profit per order?",
          answer:
            "Take the order revenue (item price × quantity plus shipping you charge), subtract every Etsy fee (6.5% transaction fee, payment processing for your country, listing fees, and any Offsite Ads or conversion fees), then subtract your own costs: materials, packaging, shipping you pay, labor and advertising. This calculator does all of it instantly and shows each line's formula.",
        },
        {
          question: "What profit margin is good on Etsy?",
          answer:
            "After all costs, many profitable handmade shops land between 15% and 30% net margin. Very low margins (under 10%) are fragile — one fee change or postage increase can erase them. Digital products often sustain much higher margins because there's no per-unit cost.",
        },
        {
          question: "Why is my profit lower than my Etsy deposit?",
          answer:
            "The deposit (seller proceeds) only subtracts Etsy's fees. Your product costs, postage, labor and advertising come out afterwards — that's the gap this calculator makes visible.",
        },
        {
          question: "Does the calculator work for multi-item orders?",
          answer:
            "Yes — set quantity and the item-level costs scale automatically, while flat fees (processing flat fee and listing fee) stay per order, exactly like Etsy charges them.",
        },
        {
          question: "Are my numbers stored or sent anywhere?",
          answer:
            "No. All calculations run in your browser, and inputs are saved only in your device's localStorage. There's no account, and analytics never receives your prices, costs or results.",
        },
      ]}
      related={[
        "etsy-fee-calculator",
        "etsy-pricing-calculator",
        "etsy-monthly-profit-calculator",
        "etsy-handmade-product-profit-calculator",
      ]}
    >
      <ProfitCalculator />
    </CalculatorPageShell>
  );
}
