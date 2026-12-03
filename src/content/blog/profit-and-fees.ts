import type { Article } from "@/types/content";

const ETSY_FEES_URL =
  "https://help.etsy.com/hc/en-us/articles/115014483627-What-are-the-Fees-and-Taxes-for-Selling-on-Etsy";
const PROCESSING_URL =
  "https://help.etsy.com/hc/en-us/articles/115015628847-What-are-Payment-Processing-Fees-for-Selling-on-Etsy";

export const profitGuides: Article[] = [
  {
    slug: "how-to-calculate-your-real-profit-on-etsy",
    title: "How to Calculate Your Real Profit on Etsy",
    description:
      "A step-by-step walkthrough of calculating real Etsy profit: every fee, your costs, labor and shipping — with a fully worked $25 order and the exact numbers.",
    publishedOn: "2026-11-20",
    updatedOn: "2026-12-01",
    readingMinutes: 7,
    relatedCalculators: ["etsy-profit-calculator", "etsy-fee-calculator", "etsy-monthly-profit-calculator"],
    blocks: [
      {
        type: "p",
        text: "Most Etsy sellers know their revenue to the cent and their profit not at all. The dashboard shows sales; the bank shows deposits; neither shows what you actually earned after Etsy's fees, your materials, postage and your own hours. This guide walks through the complete calculation once, slowly, with real numbers — so you can repeat it for every product you sell.",
      },
      { type: "h2", text: "Step 1: Start with true order revenue" },
      {
        type: "p",
        text: "Revenue is what the buyer pays you: the item price times quantity, plus shipping and any gift wrap. A $25.00 item with $4.50 shipping is $29.50 of revenue — and that matters, because Etsy's percentage fees apply to the whole total, shipping included.",
      },
      {
        type: "formula",
        text: "Revenue = (item price × quantity) + shipping charged + gift wrap",
      },
      { type: "h2", text: "Step 2: Subtract every Etsy fee" },
      {
        type: "p",
        text: "Etsy charges several separate fees. The **transaction fee is 6.5%** of the order total. The **payment processing fee** depends on where your bank account is: 3% + $0.25 in the US, 4% + £0.20 in the UK, 4% + €0.30 across much of the EU. The **listing fee is US$0.20** per listing per four months — for per-order math, spread it across the orders a listing brings in. On top of those, sellers below US$10,000 in trailing 365-day sales pay **15% on any Offsite Ads order**, and some countries add a small Regulatory Operating Fee.",
      },
      {
        type: "example",
        title: "US seller, $25.00 item + $4.50 shipping",
        lines: [
          { label: "Transaction fee (6.5% × $29.50)", value: "−$1.92", tone: "neg" },
          { label: "Processing (3% × $29.50 + $0.25)", value: "−$1.14", tone: "neg" },
          { label: "Listing fee", value: "−$0.20", tone: "neg" },
          { label: "Total fees", value: "−$3.26", tone: "neg" },
          { label: "Seller proceeds (revenue − fees)", value: "$26.24", tone: "pos" },
        ],
      },
      {
        type: "callout",
        tone: "info",
        title: "Proceeds are not profit",
        text: "$26.24 is what Etsy deposits — not what you earned. Your own costs are still waiting.",
      },
      { type: "h2", text: "Step 3: Subtract your costs — including your time" },
      {
        type: "p",
        text: "Your costs are everything it took to fulfill that order: materials, the wholesale cost of a finished item, packaging, the postage you actually pay, and your labor. Labor is the line most sellers skip. If making the item took 30 minutes and your time is worth $18 an hour, that order carried $9.00 of labor cost — whether or not you wrote yourself a paycheck.",
      },
      {
        type: "example",
        title: "Costs for the same order",
        lines: [
          { label: "Materials or product cost", value: "−$6.00", tone: "neg" },
          { label: "Packaging", value: "−$1.00", tone: "neg" },
          { label: "Shipping you pay", value: "−$4.20", tone: "neg" },
          { label: "Labor (30 min @ $18/h)", value: "−$9.00", tone: "neg" },
          { label: "Total costs", value: "−$20.20", tone: "neg" },
        ],
      },
      { type: "h2", text: "Step 4: The profit line" },
      {
        type: "formula",
        text: "Net profit = revenue − Etsy fees − your costs\n           = $29.50 − $3.26 − $20.20\n           = $6.04\n\nProfit margin = profit ÷ revenue × 100 = 20.5%\nKept per $100 of sales ≈ $20.47",
      },
      {
        type: "p",
        text: "That's the honest picture: a $29.50 order that \"made $29.50\" actually earned **$6.04**. If your shop's bestsellers are all like this, the shop is fine — but if any product carries more materials, more making time or subsidized shipping, its real number can go negative fast.",
      },
      { type: "h2", text: "What usually breaks the calculation" },
      {
        type: "ul",
        items: [
          "**Forgetting fees apply to shipping.** The 6.5% and your processing percentage both hit the $4.50 too.",
          "**Leaving labor out.** Unpaid hours make unprofitable products look viable.",
          "**Assuming the deposit is the income.** Proceeds ($26.24) minus costs ($20.20) is the real number ($6.04).",
          "**Ignoring Offsite Ads.** If this order had arrived through Offsite Ads, a 15% fee ($4.43 on $29.50) would have cut straight into profit.",
          "**Using the buyer's country for processing rates.** Etsy charges based on your bank account's country.",
        ],
      },
      {
        type: "cta",
        text: "Do this for one of your real orders right now — the calculator itemizes every fee automatically for your country.",
        href: "/etsy-profit-calculator",
        label: "Open the Etsy Profit Calculator",
      },
    ],
    faqs: [
      {
        question: "How do I calculate profit per item when one order has multiple items?",
        answer:
          "Scale item-level costs (materials, making time) by quantity, and keep order-level costs (the flat processing fee, listing fee allocation, packaging) on the whole order. Then divide the order's net profit by quantity for profit per item.",
      },
      {
        question: "Should I include Etsy Plus or Pattern costs?",
        answer:
          "Yes, in monthly bookkeeping — add them as fixed monthly costs in the monthly profit calculator rather than per order, unless you want to allocate them per sale for a truer per-item view.",
      },
      {
        question: "What about sales tax my buyers pay?",
        answer:
          "Buyer-paid taxes are collected by Etsy and passed through to you — they are not your revenue and shouldn't appear in profit calculations. Your own sales tax obligations are a separate bookkeeping topic.",
      },
      {
        question: "How often should I recalculate?",
        answer:
          "Whenever a cost moves: postage rate changes, supplier price updates, fee changes, or a price edit. For most shops, re-checking your top five products quarterly is enough.",
      },
    ],
    sources: [
      { label: "Etsy Help: What are the Fees and Taxes for Selling on Etsy?", url: ETSY_FEES_URL },
      { label: "Etsy Help: Payment Processing Fees", url: PROCESSING_URL },
    ],
  },
  {
    slug: "how-much-does-etsy-take-from-a-10-sale",
    title: "How Much Does Etsy Take From a $10 Sale?",
    description:
      "Exact numbers for what Etsy takes from a $10 order in the US, UK and EU — with shipping, without shipping, and with Offsite Ads. The honest answer surprises most sellers.",
    publishedOn: "2026-11-22",
    updatedOn: "2026-12-01",
    readingMinutes: 6,
    relatedCalculators: ["etsy-fee-calculator", "etsy-profit-calculator", "etsy-offsite-ads-calculator"],
    blocks: [
      {
        type: "p",
        text: "\"Etsy takes 6.5%\" is the most misleading sentence in seller forums — true, and wildly incomplete. On a $10 sale the transaction fee is only one of three to five charges, and the flat fees take a much bigger relative bite on small orders. Here are the exact numbers, country by country.",
      },
      { type: "h2", text: "The basic case: $10.00, no shipping" },
      {
        type: "p",
        text: "Assume a US seller with a $10.00 item and nothing else charged. The transaction fee is 6.5% × $10.00 = $0.65. Processing is 3% + $0.25 = $0.55. The listing fee adds $0.20 (if you spread the listing across ten orders it's $0.02 per order — we'll count the full $0.20 to show the worst case for a single sale).",
      },
      {
        type: "example",
        title: "US seller — $10.00 order, full listing fee counted",
        lines: [
          { label: "Transaction fee (6.5%)", value: "−$0.65", tone: "neg" },
          { label: "Processing (3% + $0.25)", value: "−$0.55", tone: "neg" },
          { label: "Listing fee", value: "−$0.20", tone: "neg" },
          { label: "Total fees", value: "−$1.40", tone: "neg" },
          { label: "You keep", value: "$8.60", tone: "pos" },
        ],
      },
      {
        type: "p",
        text: "That's **14% of the sale** — more than double the headline 6.5%. The flat $0.25 processing fee alone is 2.5% of a $10 order; on a $5 order it would be 5%.",
      },
      { type: "h2", text: "With $4.00 shipping charged" },
      {
        type: "p",
        text: "Shipping is fee-bearing: both the transaction fee and processing apply to the $14.00 total.",
      },
      {
        type: "table",
        caption: "Same $10.00 item + $4.00 shipping ($14.00 total), by seller country.",
        head: ["Seller country", "Transaction", "Processing", "Listing", "Total fees", "Proceeds"],
        rows: [
          ["United States", "$0.91", "$0.67 (3% + $0.25)", "$0.20", "$1.78 (12.7%)", "$12.22"],
          ["United Kingdom", "$0.91", "$0.76 (4% + £0.20)", "$0.20", "$1.87 (13.4%)", "$12.13"],
          ["Germany / EU", "$0.91", "$0.86 (4% + €0.30)", "$0.20", "$1.97 (14.1%)", "$12.03"],
        ],
      },
      {
        type: "p",
        text: "UK and EU sellers also pay a Regulatory Operating Fee (0.48% in the UK, 1.14% in France, and similar elsewhere) — about $0.07–$0.16 more on this order. And sellers outside Etsy Payments' domestic-rate markets should remember Australia, Canada and New Zealand charge higher rates when the buyer pays in a different currency.",
      },
      { type: "h2", text: "The big one: if the sale came from Offsite Ads" },
      {
        type: "p",
        text: "If Etsy's own advertising drove the sale, an Offsite Ads fee applies: **15% of the order total** for sellers under US$10,000 in trailing-365-day sales, capped at US$100 per order. On the $14.00 order that's $2.10 — on top of everything above.",
      },
      {
        type: "example",
        title: "US seller — $14.00 order attributed to Offsite Ads",
        lines: [
          { label: "Fees without Offsite Ads", value: "$1.78", tone: "muted" },
          { label: "Offsite Ads fee (15%)", value: "−$2.10", tone: "neg" },
          { label: "Total fees", value: "−$3.88", tone: "neg" },
          { label: "You keep", value: "$10.12", tone: "pos" },
          { label: "Fees as a share of the order", value: "27.7%", tone: "neg" },
        ],
      },
      {
        type: "callout",
        tone: "warn",
        title: "Now subtract your own costs",
        text: "If that $10 item carried $4 of materials and 15 minutes of labor ($4.50 at $18/h), the US seller's $8.60 proceeds become a small loss. Fees are only half the story — run the full order through the [profit calculator](/etsy-profit-calculator).",
      },
      { type: "h2", text: "Why small orders hurt disproportionately" },
      {
        type: "ul",
        items: [
          "**Flat fees don't scale.** $0.25 + $0.20 of fixed fees is 4.5% at $10 but 0.9% at $50.",
          "**Shipping multiplies the fee base.** Charging $4 more for shipping adds ~$0.57 of fees in the US.",
          "**Offsite Ads doesn't care about price.** 15% of a $10 order is proportionally identical to 15% of $100 — but small orders have less margin to absorb it.",
          "**Bundles fix all of it.** A $25 order with three items pays one flat fee and one listing allocation — the cheapest way to sell on Etsy per dollar of revenue.",
        ],
      },
      {
        type: "cta",
        text: "Check your own bestseller's fee load in your currency and country.",
        href: "/etsy-fee-calculator",
        label: "Open the Etsy Fee Calculator",
      },
    ],
    faqs: [
      {
        question: "Does Etsy take a percentage of shipping?",
        answer:
          "Yes. The 6.5% transaction fee and your payment processing percentage both apply to what you charge for shipping and gift wrap, not just the item price.",
      },
      {
        question: "Is the listing fee charged per sale?",
        answer:
          "No — it's US$0.20 per listing per four months, plus US$0.20 per additional quantity sold (which triggers an auto-renewal). For per-order planning, spread it across the orders a listing typically brings.",
      },
      {
        question: "Why do UK and EU sellers keep slightly less?",
        answer:
          "Their processing rates are higher (4% vs 3% in the US, with a larger flat fee), and some also pay the Regulatory Operating Fee (0.48% UK, 1.14% France, etc.).",
      },
      {
        question: "What percentage does Etsy take in total?",
        answer:
          "For a typical physical order with shipping, expect roughly 12–15% in fees as a US seller, slightly more in the UK/EU — and around 27–30% on orders that arrive through Offsite Ads. Your own product costs come out of the remainder.",
      },
    ],
    sources: [
      { label: "Etsy Help: What are the Fees and Taxes for Selling on Etsy?", url: ETSY_FEES_URL },
      { label: "Etsy Help: Payment Processing Fees", url: PROCESSING_URL },
    ],
  },
  {
    slug: "how-to-calculate-etsy-profit-margins",
    title: "How to Calculate Etsy Profit Margins (Gross, Net & Real)",
    description:
      "What profit margin really means on Etsy: the formulas for net margin and markup, a fully worked example, and the margin benchmarks that matter for pricing decisions.",
    publishedOn: "2026-11-24",
    updatedOn: "2026-12-01",
    readingMinutes: 6,
    relatedCalculators: ["etsy-profit-calculator", "etsy-pricing-calculator", "etsy-handmade-product-profit-calculator"],
    blocks: [
      {
        type: "p",
        text: "Margin is the single most useful number in pricing — and the most misused. Sellers quote \"margins\" that are actually markups, measure before fees instead of after, and compare against benchmarks that don't fit handmade economics. Here's the clean version.",
      },
      { type: "h2", text: "Margin vs markup — the classic mix-up" },
      {
        type: "formula",
        text: "Profit margin = profit ÷ revenue × 100        (a share of what the buyer paid)\nMarkup        = profit ÷ total cost × 100     (a raise on what it cost you)",
      },
      {
        type: "p",
        text: "A product costing $23.46 all-in that sells for $29.50 makes $6.04 of profit. That's a **20.5% margin** and a **25.7% markup**. Same facts, different numbers — and quoting one when you mean the other makes prices look healthier than they are.",
      },
      { type: "h2", text: "The three margins worth tracking on Etsy" },
      {
        type: "ol",
        items: [
          "**Proceeds margin** (revenue − Etsy fees) ÷ revenue — shows how much Etsy's structure takes. On our $29.50 example: (29.50 − 3.26) ÷ 29.50 = **88.9%**.",
          "**Net margin** (revenue − fees − all your costs) ÷ revenue — the real one. On the example: (29.50 − 3.26 − 20.20) ÷ 29.50 = **20.5%**.",
          "**Contribution margin** per order after variable costs only — what each order adds toward fixed costs. Used for break-even planning.",
        ],
      },
      {
        type: "callout",
        tone: "tip",
        title: "Watch margin, not just profit dollars",
        text: "A $50 order with $45 of costs is worse than a $25 order with $16 of costs, even though its profit looks similar. Margin exposes that; profit alone hides it.",
      },
      { type: "h2", text: "Worked example, line by line" },
      {
        type: "example",
        title: "US seller — $25.00 item + $4.50 shipping",
        lines: [
          { label: "Revenue", value: "$29.50", tone: "muted" },
          { label: "Etsy fees", value: "−$3.26", tone: "neg" },
          { label: "Product, packaging & shipping", value: "−$11.20", tone: "neg" },
          { label: "Labor (30 min @ $18/h)", value: "−$9.00", tone: "neg" },
          { label: "Net profit", value: "$6.04", tone: "pos" },
          { label: "Net margin", value: "20.5%", tone: "pos" },
        ],
      },
      { type: "h2", text: "Using margins to make decisions" },
      {
        type: "ul",
        items: [
          "**Price changes:** each extra $1 of price adds roughly 90 cents of margin (fees take ~9.5 cents at a 9.5% fee rate). A $2 price increase on this example lifts margin from 20.5% to about 26%.",
          "**Discounts:** a 20% sale on a 20%-margin product nearly erases the margin — check with the [discount calculator](/etsy-discount-calculator) before scheduling promotions.",
          "**Product mix:** compute net margin per product; retire or re-price anything under ~10% unless it's a deliberate traffic driver.",
          "**Benchmarks:** for handmade goods with honest labor counted, 15–30% net margin is a common healthy band; digital products run far higher because there's no per-unit cost.",
        ],
      },
      {
        type: "cta",
        text: "Margin is one output — the calculator also shows profit per item and seller proceeds.",
        href: "/etsy-profit-calculator",
        label: "Calculate your margin now",
      },
    ],
    faqs: [
      {
        question: "Should fees count in the margin calculation?",
        answer:
          "Yes — for decision-making. Net margin after Etsy fees and all costs is the number that reflects reality. Keeping a separate 'proceeds margin' is useful for seeing Etsy's structural take.",
      },
      {
        question: "What's a good profit margin for handmade items?",
        answer:
          "With labor priced honestly, 15–30% net margin is a common healthy range for physical handmade goods. Below ~10% there's no cushion for fee changes, postage increases or a sale.",
      },
      {
        question: "How is margin different from markup?",
        answer:
          "Margin divides profit by revenue; markup divides profit by cost. A 25.7% markup on our example equals a 20.5% margin. Pricing by 'cost plus 50%' without converting to margin often underprices low-cost, labor-heavy items.",
      },
      {
        question: "How do I raise my margin without raising prices?",
        answer:
          "Cut the fee base (bundle instead of single-item sales), fix the shipping gap, buy materials in bulk, batch your making time, and make sure Offsite Ads orders are priced to carry the 15%.",
      },
    ],
    sources: [{ label: "Etsy Help: What are the Fees and Taxes for Selling on Etsy?", url: ETSY_FEES_URL }],
  },
  {
    slug: "etsy-fees-explained-for-beginners",
    title: "Etsy Fees Explained for Beginners (Every Fee, Plain English)",
    description:
      "Every Etsy fee explained simply: listing, transaction, payment processing, Offsite Ads, currency conversion, regulatory fees and VAT — what each one is, when it hits, and what it costs.",
    publishedOn: "2026-11-26",
    updatedOn: "2026-12-01",
    readingMinutes: 8,
    relatedCalculators: ["etsy-fee-calculator", "etsy-profit-calculator", "etsy-offsite-ads-calculator"],
    blocks: [
      {
        type: "p",
        text: "Etsy's fee pages are thorough but dense. Here is every fee a normal seller encounters, in plain English, with the current numbers and when each one appears.",
      },
      { type: "h2", text: "The fees you always pay" },
      {
        type: "table",
        head: ["Fee", "How much", "When you pay it"],
        rows: [
          ["Listing fee", "US$0.20 per listing", "When you list, and every 4 months (auto-renewal) — plus per extra quantity sold"],
          ["Transaction fee", "6.5% of order total", "On every sale — includes shipping and gift wrap"],
          ["Payment processing", "Country rate + flat fee", "On every Etsy Payments order — e.g. US 3% + $0.25, UK 4% + £0.20, EU 4% + €0.30"],
        ],
      },
      {
        type: "p",
        text: "The processing rate follows **your bank account's country**, not the buyer's. Australia, Canada and New Zealand have two rates: a lower domestic one when the buyer pays in your account currency, and a higher one (4%) when they don't.",
      },
      { type: "h2", text: "The fees that depend on your situation" },
      {
        type: "ul",
        items: [
          "**Offsite Ads — 15% (or 12%).** If Etsy advertises your listing elsewhere and it sells, that order pays 15% of the total if you're under US$10,000 in trailing 365-day sales, 12% at or above. Capped at US$100 per order. Sellers under the threshold cannot opt out.",
          "**Currency conversion — 2.5%.** When an order must be converted to your payment account currency (for example a USD listing paid into a GBP account).",
          "**Regulatory Operating Fee.** A small percentage in certain countries: UK 0.48%, France 1.14%, Italy 0.80%, Spain 0.88%, Hungary 1.97%, India 0.05%, Türkiye 1.67%, Vietnam 1.24%, Canada 0.50%. Charged on item price plus shipping.",
          "**VAT on seller fees.** Some jurisdictions add VAT to the fees themselves — a tax on the fees, not on your sales.",
        ],
      },
      {
        type: "callout",
        tone: "info",
        title: "What you DON'T pay",
        text: "There's no monthly fee for a standard Etsy shop, no percentage of your profit, and buyer-paid sales tax passes through to you without being deducted from your earnings.",
      },
      { type: "h2", text: "A worked month: what fees look like in practice" },
      {
        type: "example",
        title: "US seller, one $25.00 + $4.50 shipping order",
        lines: [
          { label: "Listing fee", value: "−$0.20", tone: "neg" },
          { label: "Transaction fee (6.5%)", value: "−$1.92", tone: "neg" },
          { label: "Payment processing (3% + $0.25)", value: "−$1.14", tone: "neg" },
          { label: "Total", value: "−$3.26", tone: "neg" },
          { label: "Effective fee rate", value: "11.1%", tone: "muted" },
        ],
      },
      { type: "h2", text: "Five habits that keep fees under control" },
      {
        type: "ol",
        items: [
          "Price shipping at or above cost — fees take a slice of it either way, so undercharging loses money twice.",
          "Encourage multi-item orders: flat fees are charged once per order.",
          "Know your Offsite Ads status and price with the 15% in mind if you're under the threshold.",
          "Reconcile your Etsy Payments statement monthly against your estimates.",
          "Use a fee calculator for any new product before you list it, not after.",
        ],
      },
      {
        type: "cta",
        text: "See every fee for your country on any order you like.",
        href: "/etsy-fee-calculator",
        label: "Itemize your Etsy fees",
      },
    ],
    faqs: [
      {
        question: "Does Etsy charge a monthly fee?",
        answer:
          "Not for a standard shop. Optional subscriptions like Etsy Plus cost extra, and Pattern has its own pricing — but listing, transaction and processing fees exist regardless.",
      },
      {
        question: "When exactly does Etsy withdraw fees?",
        answer:
          "Fees are charged to your Etsy Payments account as orders occur (and listing fees when listings publish or renew). Your deposit is what remains after fees.",
      },
      {
        question: "Why is my processing fee different from another seller's?",
        answer:
          "It depends on your bank-account country — and on the payment currency in countries with domestic/international splits like Australia, Canada and New Zealand.",
      },
      {
        question: "Are fees different for digital products?",
        answer:
          "The same fee types apply: transaction, processing and listing (which auto-renews per sale for digital items). There's no shipping component since there's no physical delivery.",
      },
    ],
    sources: [
      { label: "Etsy Help: What are the Fees and Taxes for Selling on Etsy?", url: ETSY_FEES_URL },
      { label: "Etsy Help: Payment Processing Fees", url: PROCESSING_URL },
    ],
  },
];
