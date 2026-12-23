import type { MarketplacePageContent } from "./types";

export const COMPARISON_PAGE: MarketplacePageContent = {
  slug: "marketplace-profit-comparison",
  path: "/marketplace-profit-comparison",
  name: "Marketplace Profit Comparison",
  title: "Marketplace Profit Comparison — Etsy vs Amazon vs eBay vs Shopify",
  description:
    "Compare estimated profit for the same product on Etsy, Amazon FBA, eBay and Shopify. One set of product costs, marketplace-specific fees, ranked results and a full breakdown.",
  keywords: [
    "marketplace profit comparison",
    "etsy vs amazon vs ebay vs shopify",
    "marketplace fee comparison",
    "where to sell online profit",
  ],
  webAppDescription:
    "Free marketplace profit comparison calculator ranking Etsy, Amazon FBA, eBay and Shopify for the same product using editable marketplace fee assumptions and seller costs.",
  calculator: "comparison",
  intro: [
    "The same product can be profitable on one marketplace and marginal on another. The difference is not the listing price; it is the fee structure behind it. Etsy, Amazon, eBay and Shopify take their money in different ways, and a percentage that looks low can still cost more than a fixed fee that looks high.",
    "This calculator runs one set of product and cost inputs through all four marketplaces. Each marketplace keeps its own editable fee assumptions, and the result ranks net profit so you can see where the order contributes most after fees and costs.",
  ],
  sections: [
    { type: "h2", text: "What is compared" },
    {
      type: "table",
      head: ["Marketplace", "Primary fees", "What changes the result"],
      rows: [
        ["Etsy", "Transaction, payment processing, listing", "Offsite Ads, currency conversion, regulatory fees"],
        ["Amazon FBA", "Referral, FBA fulfilment, storage", "Size tier, category, inbound shipping, storage season"],
        ["eBay", "Final value, per-order, promoted", "Category, seller level, ad rate, store subscription"],
        ["Shopify", "Payment processing, subscription", "Plan, gateway, order volume, apps"],
      ],
    },
    { type: "h2", text: "How the comparison is built" },
    {
      type: "formula",
      text: "revenue        = item price × quantity + shipping charged\nmarketplace net = revenue − marketplace fees − product cost\n                  − shipping paid − packaging − advertising − other costs\nranking         = marketplaces sorted by net profit, highest first",
      caption: "Each marketplace uses its own fee rules; the product and seller costs stay the same so the comparison is like for like.",
    },
    {
      type: "example",
      title: "Illustrative ranking — not a recommendation",
      lines: [
        { label: "Etsy estimated net profit", value: "$14.10", tone: "pos" },
        { label: "Amazon FBA estimated net profit", value: "$12.80", tone: "pos" },
        { label: "eBay estimated net profit", value: "$11.95", tone: "pos" },
        { label: "Shopify estimated net profit", value: "$10.40", tone: "pos" },
        { label: "Difference between best and worst", value: "$3.70" },
      ],
    },
    { type: "h2", text: "What the ranking does not tell you" },
    {
      type: "ul",
      items: [
        "**Demand is not included.** A marketplace with the best margin is useless if the product does not sell there.",
        "**Fulfilment effort differs.** FBM, FBA and self-managed Shopify orders carry different operational loads.",
        "**Returns and chargebacks are not modelled.** They can erase a margin advantage quickly.",
        "**Fixed costs are estimates.** Subscription and storage assumptions depend on the volume you enter.",
        "**Fees change.** Category rates, plans and programmes are editable examples, not permanent quotes.",
      ],
    },
    {
      type: "callout",
      tone: "warn",
      title: "Use the comparison as a starting point",
      text: "A profit comparison narrows the field; it does not pick the marketplace for you. Check demand, competition, fulfilment capacity and total business costs before changing where you sell.",
    },
    {
      type: "cta",
      text: "Open the full profit calculator for the marketplace that ranks first.",
      href: "/amazon/fba-profit-calculator",
      label: "Open Amazon FBA profit calculator",
    },
  ],
  faqs: [
    {
      question: "How does the marketplace comparison work?",
      answer:
        "It applies the same product price, quantity, shipping, product cost, packaging and advertising to Etsy, Amazon FBA, eBay and Shopify, using each marketplace's own editable fee assumptions. It then ranks the estimated net profit.",
    },
    {
      question: "Are the marketplace fees official?",
      answer:
        "No. The marketplace defaults are example starting points. Etsy rates come from the verified Etsy dataset, while Amazon, eBay and Shopify defaults are editable examples. Confirm current rates with each marketplace before acting.",
    },
    {
      question: "Why is profit different if the selling price is the same?",
      answer:
        "Because each marketplace charges differently. Percentage fees, fixed per-order fees, fulfilment costs, subscriptions and advertising all change the amount left after the sale.",
    },
    {
      question: "Should I choose the marketplace with the highest profit?",
      answer:
        "Not automatically. Demand, competition, fulfilment workload, returns and customer acquisition matter too. Use the ranking as one input, not the whole decision.",
    },
    {
      question: "Can I compare a different product on each marketplace?",
      answer:
        "Not in this calculator. It deliberately holds the product and seller costs constant so the comparison isolates marketplace economics. Use the individual calculators for product-specific scenarios.",
    },
  ],
  relatedPaths: [
    "/amazon/fba-profit-calculator",
    "/ebay/profit-calculator",
    "/shopify/profit-calculator",
  ],
};
