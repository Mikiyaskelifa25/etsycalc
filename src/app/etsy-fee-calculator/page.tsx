import { FeeCalculator } from "@/components/calculators/fee-calculator";
import { CalculatorPageShell } from "@/components/layout/calculator-page-shell";
import { buildMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = buildMetadata({
  title: "Etsy Fee Calculator — Every Seller Fee, Itemized",
  description:
    "Free Etsy fee calculator: listing fees, the 6.5% transaction fee, payment processing by bank country, Offsite Ads, currency conversion and regulatory fees — itemized with formulas for any order.",
  path: "/etsy-fee-calculator",
  keywords: [
    "etsy fee calculator",
    "etsy selling fees calculator",
    "etsy transaction fee calculator",
    "etsy payment processing fee",
    "etsy fees uk",
    "etsy fees europe",
  ],
});

export default function EtsyFeeCalculatorPage() {
  return (
    <CalculatorPageShell
      name="Etsy Fee Calculator"
      path="/etsy-fee-calculator"
      webAppDescription="Free Etsy fee calculator that itemizes listing fees, transaction fees, payment processing fees by seller country, Offsite Ads, currency conversion and regulatory operating fees for any order."
      intro={[
        "Etsy charges several separate fees on every order, and most of them scale with your price — including the shipping you charge. This calculator itemizes each one for your order in your currency: the US$0.20 listing fee, the 6.5% transaction fee, the payment processing fee for your bank-account country, and the optional Offsite Ads, currency-conversion, regulatory and VAT charges that many sellers forget to count.",
        "Fee rates follow your bank-account country, not your buyer's location — a UK seller pays UK processing rates even on orders from the US. Pick your country and the calculator applies the verified rate automatically, including the domestic/international splits Etsy uses in Australia, Canada and New Zealand. Every rate can be overridden manually if your actual charges differ.",
      ]}
      sections={[
        {
          type: "h2",
          text: "The fees Etsy charges, one by one",
        },
        {
          type: "table",
          caption: "Current rates — see the verified dataset version under the calculator.",
          head: ["Fee", "Rate", "Applies to"],
          rows: [
            ["Listing fee", "US$0.20 per listing", "Each listing, renewed every 4 months (and per extra quantity sold)"],
            ["Transaction fee", "6.5%", "Order total: item price + shipping + gift wrap"],
            ["Payment processing", "Varies by bank country", "Order total incl. shipping and sales tax — e.g. 3% + $0.25 (US), 4% + £0.20 (UK), 4% + €0.30 (most EU)"],
            ["Offsite Ads (optional)", "15% (12% above US$10k sales)", "Attributed order total — capped at US$100 per order"],
            ["Currency conversion", "2.5%", "Orders converted to your payment account currency"],
            ["Regulatory Operating Fee", "Varies by country", "Item + shipping + gift wrap in the UK, France, Italy, Spain, Hungary, India, Türkiye, Vietnam and Canada"],
          ],
        },
        {
          type: "h2",
          text: "How the calculation works",
        },
        {
          type: "p",
          text: "The order total is the item price times quantity, plus shipping and gift wrap. Percentage fees apply to that total; the flat processing fee is added once per order; listing fees are allocated per order across the orders that share the listing. Each fee is rounded half-up to your currency's minor unit, exactly like a real charge would be.",
        },
        {
          type: "formula",
          text: "Order total   = price × quantity + shipping + gift wrap\nTransaction   = 6.5% × order total\nProcessing    = country rate % × order total + flat fee\nListing fees  = (listing fee × (1 + renewals)) ÷ orders sharing it\nTotal fees    = transaction + processing + listing + optional fees",
          caption: "Optional lines: Offsite Ads (15%/12%), currency conversion (2.5%), Regulatory Operating Fee, VAT on seller fees.",
        },
        {
          type: "example",
          title: "Worked example — US seller, $25.00 item + $4.50 shipping",
          lines: [
            { label: "Order total", value: "$29.50", tone: "muted" },
            { label: "Transaction fee (6.5%)", value: "−$1.92", tone: "muted" },
            { label: "Processing (3% + $0.25)", value: "−$1.14", tone: "muted" },
            { label: "Listing fee", value: "−$0.20", tone: "muted" },
            { label: "Total fees", value: "−$3.26", tone: "neg" },
            { label: "Effective fee rate", value: "11.1%", tone: "muted" },
            { label: "Seller proceeds", value: "$26.24", tone: "pos" },
          ],
        },
        {
          type: "callout",
          tone: "info",
          title: "Fees are separate from your costs",
          text: "This calculator shows what Etsy takes. What you actually earn also subtracts materials, labor, shipping you pay for and advertising — use the [Etsy profit calculator](/etsy-profit-calculator) for the full picture.",
        },
        {
          type: "h2",
          text: "Practical tips for lower Etsy fees",
        },
        {
          type: "ul",
          items: [
            "Set shipping so it covers your actual postage — fees apply to it either way, but undercharging loses money twice.",
            "If you sell higher volumes, remember the Offsite Ads rate drops from 15% to 12% once your trailing 365-day sales pass US$10,000.",
            "Sellers in the UK, EU, Canada and other regulatory-fee countries should keep the Regulatory Operating Fee switched on in their mental math — it applies to shipping too.",
            "Multi-item orders pay the flat processing fee once, so encouraging bundles improves your effective fee rate.",
            "Check your actual fees in your Etsy Payments account monthly; if they differ from these published rates, use the manual override for exact numbers.",
          ],
        },
        {
          type: "h2",
          text: "Common mistakes when estimating Etsy fees",
        },
        {
          type: "ul",
          items: [
            "**Using the buyer's country for processing rates.** Etsy charges based on your bank account's country.",
            "**Forgetting shipping is fee-bearing.** The 6.5% transaction fee and your processing percentage both include shipping and gift wrap.",
            "**Ignoring the flat fee.** The fixed part of the processing fee matters a lot on low-priced items: $0.25 on a $5 order is 5% by itself.",
            "**Skipping listing renewals.** Multi-quantity listings renew the sold listing per extra item — each renewal costs another US$0.20.",
            "**Counting VAT on fees as Etsy fee ' increases'.** VAT is a tax on the fees in some countries; it's shown separately so your bookkeeping stays clean.",
          ],
        },
      ]}
      faqs={[
        {
          question: "Does the 6.5% transaction fee apply to shipping?",
          answer:
            "Yes. Etsy's transaction fee applies to the total order amount, including what you charge for shipping and gift wrap. On a $25.00 item with $4.50 shipping, the fee is calculated on $29.50.",
        },
        {
          question: "Why is my payment processing fee different from my friend's?",
          answer:
            "Processing rates depend on the country where your bank account is located. A US seller pays 3% + $0.25, a UK seller 4% + £0.20, and most EU sellers 4% + €0.30. Australia, Canada and New Zealand have lower domestic rates that apply when the buyer pays in your account currency.",
        },
        {
          question: "Is the listing fee charged per order?",
          answer:
            "No — it's charged per listing per 4-month period, plus US$0.20 for each additional quantity sold. For per-order profit planning, the calculator lets you spread the listing fee across the number of orders a listing typically brings in.",
        },
        {
          question: "What is the Regulatory Operating Fee?",
          answer:
            "An extra percentage Etsy charges sellers in certain countries to cover local regulatory and tax-compliance costs. As of the current dataset it applies in the UK (0.48%), France (1.14%), Italy (0.80%), Spain (0.88%), Hungary (1.97%), India (0.05%), Türkiye (1.67%), Vietnam (1.24%) and Canada (0.50%).",
        },
        {
          question: "Does Etsy charge fees on sales tax?",
          answer:
            "Etsy's payment processing fee can apply to sales tax you collect on a listing, while buyer-paid taxes are passed through to you without being deducted from your earnings. Tax rules vary by jurisdiction — check your Etsy Payments account for the exact amounts on a real order.",
        },
      ]}
      related={[
        "etsy-profit-calculator",
        "etsy-pricing-calculator",
        "etsy-offsite-ads-calculator",
        "etsy-break-even-calculator",
      ]}
    >
      <FeeCalculator />
    </CalculatorPageShell>
  );
}
