import { OffsiteAdsCalculator } from "@/components/calculators/offsite-ads-calculator";
import { CalculatorPageShell } from "@/components/layout/calculator-page-shell";
import { buildMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = buildMetadata({
  title: "Etsy Offsite Ads Calculator — 15% & 12% Fees, Capped",
  description:
    "Free Etsy Offsite Ads calculator: see the 15% (or 12%) advertising fee on an attributed order, the $100 per-order cap, and exactly how much proceeds you keep compared with a normal sale.",
  path: "/etsy-offsite-ads-calculator",
  keywords: [
    "etsy offsite ads calculator",
    "etsy offsite ads fee",
    "etsy 15% ad fee",
    "etsy offsite ads cap",
    "etsy advertising fee calculator",
  ],
});

export default function EtsyOffsiteAdsCalculatorPage() {
  return (
    <CalculatorPageShell
      name="Etsy Offsite Ads Calculator"
      path="/etsy-offsite-ads-calculator"
      webAppDescription="Free Etsy Offsite Ads calculator showing the 15% or 12% advertising fee on an attributed order, Etsy's US$100 per-order cap, and the difference in seller proceeds versus an ordinary sale."
      intro={[
        "When Etsy advertises your listing on Google or social media and it leads to a sale, that order carries an Offsite Ads fee: 15% of the entire order total for most sellers, or 12% once you've passed US$10,000 in sales over the trailing 365 days. Etsy caps the fee at US$100 per attributed order — but on a typical handmade order the cap rarely helps: the fee lands on the full total, shipping included.",
        "This calculator shows the fee for your order, whether the cap comes into play, the proceeds that actually remain, and — side by side — what the same order would have paid without Offsite Ads. It answers the question sellers actually face: is that 15% order still worth fulfilling at my price?",
      ]}
      sections={[
        {
          type: "h2",
          text: "How the Offsite Ads fee works",
        },
        {
          type: "formula",
          text: "Offsite Ads fee = rate × order total (item + shipping + gift wrap)\nrate             = 15% below US$10,000 trailing sales, 12% at or above\nmaximum fee      = US$100 per attributed order",
          caption: "You only pay when an attributed order occurs — there is no budget to set.",
        },
        {
          type: "example",
          title: "Worked example — $45.00 attributed order, below the threshold",
          lines: [
            { label: "Order total", value: "$45.00", tone: "muted" },
            { label: "Offsite Ads fee (15%)", value: "−$6.75", tone: "neg" },
            { label: "Cap of $100.00 reached?", value: "No", tone: "muted" },
            { label: "Net proceeds after the ad fee", value: "$38.25", tone: "pos" },
            { label: "Same order without Offsite Ads", value: "$45.00", tone: "muted" },
          ],
        },
        {
          type: "callout",
          tone: "warn",
          title: "The fee is on top of your other Etsy fees",
          text: "Offsite Ads fees come in addition to the 6.5% transaction fee, payment processing and listing fees. To see the complete cost of an attributed order, run it through the [profit calculator](/etsy-profit-calculator) with Offsite Ads enabled.",
        },
        {
          type: "h2",
          text: "What the 15% means for your pricing",
        },
        {
          type: "ul",
          items: [
            "An attributed order at 15% pays roughly double the transaction fee on top of it — for many shops it's the largest single fee they pay.",
            "The fee applies to shipping too: charging $4.50 for postage adds about $0.68 to the ad fee at 15%.",
            "If Offsite Ads drives a meaningful share of your sales, price as if 15% were part of your fee rate — the [pricing calculator](/etsy-pricing-calculator) has a toggle for exactly that.",
            "The cap only matters on very large orders: at 15%, a fee reaches $100 when the order passes about $667. Most handmade orders stay well below it.",
            "Multi-item orders are charged once on the whole order, so the cap is more likely to help larger baskets.",
          ],
        },
        {
          type: "h2",
          text: "Common mistakes with Offsite Ads",
        },
        {
          type: "ul",
          items: [
            "**Assuming you opted in.** Sellers under the threshold can't turn Offsite Ads off — the fee applies whenever an attributed order happens, so it must be in your math even if you never touch ads.",
            "**Confusing Offsite Ads with Etsy Ads.** Etsy Ads (on-site) is a budget you control; Offsite Ads is a commission-style fee on attributed orders. They are completely different tools.",
            "**Counting the fee on item price only.** It applies to the order total including shipping and gift wrap.",
            "**Ignoring the 12% threshold.** Once your trailing-365-day sales pass US$10,000, every attributed order saves 3 percentage points — worth knowing when you're close.",
            "**Blaming the fee for a loss that's really pricing.** If a 15% order still profits after fees and costs, ads are working; if it doesn't, fix the price with the pricing calculator.",
          ],
        },
      ]}
      faqs={[
        {
          question: "Can I turn Offsite Ads off?",
          answer:
            "Sellers who made less than US$10,000 in the past 365 days cannot opt out — participation is required, and the 15% fee applies whenever an Etsy-advertised listing sells. Sellers at or above the threshold pay 12% and may opt out in their account settings.",
        },
        {
          question: "Does the fee apply to shipping?",
          answer:
            "Yes. The 15% (or 12%) fee is charged on the total attributed order amount, including what the buyer paid for shipping and gift wrap.",
        },
        {
          question: "When does the $100 cap apply?",
          answer:
            "Etsy caps the Offsite Ads fee at US$100 for a single attributed order, regardless of the order total. The calculator applies the cap exactly on USD orders and flags the situation on orders in other currencies.",
        },
        {
          question: "How do I know which rate I pay?",
          answer:
            "Check your shop's sales for the trailing 365 days in Etsy's statistics. Under US$10,000 you pay 15%; at or above it you pay 12%. The calculator has a toggle for the threshold so you can compare both.",
        },
        {
          question: "Do I pay Offsite Ads fees if the order is refunded?",
          answer:
            "Etsy's policy is that Offsite Ads fees are refunded proportionally when an attributed order is refunded in full. Always confirm the exact handling of partial refunds in your fee account statement.",
        },
      ]}
      related={[
        "etsy-ads-roas-calculator",
        "etsy-profit-calculator",
        "etsy-pricing-calculator",
        "etsy-fee-calculator",
      ]}
    >
      <OffsiteAdsCalculator />
    </CalculatorPageShell>
  );
}
