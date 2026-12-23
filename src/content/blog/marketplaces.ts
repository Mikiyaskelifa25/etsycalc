import type { Article } from "@/types/content";

const AMAZON_REFERRAL = "https://sell.amazon.com/pricing#referral-fees";
const AMAZON_FULFILLMENT = "https://sell.amazon.com/pricing#fulfillment-fees";
const AMAZON_STORAGE = "https://sell.amazon.com/pricing#storage-fees";
const AMAZON_REVCAL = "https://sellercentral.amazon.com/revcal";
const SHOPIFY_PRICING = "https://www.shopify.com/pricing";
const SHOPIFY_PAYMENTS = "https://help.shopify.com/en/manual/payments/shopify-payments";
const SHOPIFY_TRANSACTION = "https://help.shopify.com/en/manual/payments/transaction-fees";

export const marketplaceGuides: Article[] = [
  {
    slug: "how-to-calculate-amazon-fba-profit",
    title: "How to Calculate Amazon FBA Profit (With a Worked $30 Order)",
    description:
      "A complete Amazon FBA profit calculation: referral, fulfilment, storage, inbound shipping and ads — with a fully worked $30 order and the break-even ACoS it implies.",
    publishedOn: "2026-12-23",
    updatedOn: "2026-12-23",
    readingMinutes: 7,
    marketplace: "amazon",
    relatedCalculators: [
      "amazon/fba-profit-calculator",
      "amazon/amazon-fee-calculator",
      "amazon/storage-fee-calculator",
    ],
    blocks: [
      {
        type: "p",
        text: "Amazon pays out your order proceeds after deducting its own fees, but a payout is not profit. Referral, FBA fulfilment, storage and advertising all come off the top, and your product cost, inbound shipping and labels still have to be paid. This guide works through one $30.00 FBA order from revenue to net profit so you can repeat the math for your own ASINs.",
      },
      {
        type: "callout",
        tone: "warn",
        title: "The rates below are editable assumptions",
        text: "Amazon's referral and FBA fees vary by category, size tier, weight and marketplace. The example uses our example starting assumptions (15% referral, $5.00 fulfilment, $0.50 storage per unit) — replace them with your exact figures from [Amazon's pricing pages](https://sell.amazon.com/pricing) before pricing a product.",
      },
      { type: "h2", text: "Step 1: Revenue" },
      {
        type: "p",
        text: "For an FBA order, revenue is what the customer pays for the item plus any shipping or gift-wrap charges you collect. If you set a $30.00 price with free delivery included, your order revenue is **$30.00**.",
      },
      { type: "h2", text: "Step 2: Subtract Amazon's fees" },
      {
        type: "p",
        text: "The **referral fee** is a percentage of the order total (often around 15%, but category-dependent). **FBA fulfilment** covers pick, pack and ship and depends on size and weight. **Monthly inventory storage** is charged per unit or cubic foot, so spread it across the units you expect to sell each month.",
      },
      {
        type: "example",
        title: "Amazon fees on a $30.00 FBA order (example assumptions)",
        lines: [
          { label: "Referral fee (15% × $30.00)", value: "−$4.50", tone: "neg" },
          { label: "FBA fulfilment fee", value: "−$5.00", tone: "neg" },
          { label: "Storage allowance per unit", value: "−$0.50", tone: "neg" },
          { label: "Total Amazon fees", value: "−$10.00", tone: "neg" },
          { label: "Proceeds before your costs", value: "$20.00", tone: "pos" },
        ],
      },
      { type: "h2", text: "Step 3: Subtract your own costs" },
      {
        type: "p",
        text: "Your landed product cost, inbound shipping to Amazon, FNSKU labels or prep, and advertising all belong in the calculation. Ad spend is easiest to express as **ACoS** (ad spend ÷ ad-attributed sales): a 10% ACoS on a $30 sale is $3.00 of ad cost.",
      },
      {
        type: "example",
        title: "Your costs on the same order",
        lines: [
          { label: "Product / landed cost", value: "−$8.00", tone: "neg" },
          { label: "Inbound shipping + prep allowance", value: "−$0.60", tone: "neg" },
          { label: "Sponsored Products ads (10% ACoS)", value: "−$3.00", tone: "neg" },
          { label: "Total your costs", value: "−$11.60", tone: "neg" },
        ],
      },
      { type: "h2", text: "Step 4: Net profit and margin" },
      {
        type: "formula",
        text: "Net profit = revenue − Amazon fees − your costs\n           = $30.00 − $10.00 − $11.60\n           = $8.40\n\nNet margin = $8.40 ÷ $30.00 = 28.0%",
        caption: "Before returns, storage overages, long-term storage fees and sales tax.",
      },
      {
        type: "p",
        text: "That $30.00 sale earns **$8.40**. Notice what happens to advertising: before ads, the order made **$11.40**, so your **break-even ACoS** is $11.40 ÷ $30.00 = **38.0%**. Anything above 38% ACoS on this product loses money.",
      },
      { type: "h2", text: "Common mistakes" },
      {
        type: "ul",
        items: [
          "**Using payout as profit.** Amazon's deposit is already net of its fees, not net of your product and ad costs.",
          "**Forgetting inbound freight and prep.** Even $0.60 per unit changes the margin and the break-even ACoS.",
          "**Treating storage as free.** Slow movers can accumulate monthly and long-term storage charges that erase thin margins.",
          "**Checking one category's referral rate for another.** Always look up the exact category on Amazon's fee schedule.",
        ],
      },
      {
        type: "cta",
        text: "Enter your own category fees, size tier and ad spend to see the exact FBA profit line.",
        href: "/amazon/fba-profit-calculator",
        label: "Open the Amazon FBA Profit Calculator",
      },
    ],
    faqs: [
      {
        question: "Does Amazon charge referral fees on shipping?",
        answer:
          "Referral fees are calculated on the total order amount the customer pays, including shipping and gift-wrap charges. Check the current category rule in Amazon's fee documentation when you set up a product.",
      },
      {
        question: "How do I account for returns and storage overages?",
        answer:
          "Treat them as a per-unit allowance in your cost stack: estimate a return rate (e.g. 3% of revenue) and add expected storage or removal fees per unit. The calculator lets you include an allowance so your margin is not overstated.",
      },
      {
        question: "What is a healthy FBA net margin?",
        answer:
          "There is no universal number — it depends on your capital turnover, ad dependence and return rate. Many sellers use a 15–25% net margin after ads as a working target, then compare it against their own cost of capital and time.",
      },
      {
        question: "How often do FBA fees change?",
        answer:
          "Amazon reviews fee schedules regularly, and changes often take effect at the start of a calendar year or with new size-tier rules. Re-check your top ASINs whenever Amazon announces a fee update.",
      },
    ],
    sources: [
      { label: "Amazon — Referral fees", url: AMAZON_REFERRAL },
      { label: "Amazon — Fulfilment by Amazon fees", url: AMAZON_FULFILLMENT },
      { label: "Amazon — Storage fees", url: AMAZON_STORAGE },
      { label: "Amazon Seller Central — Revenue Calculator", url: AMAZON_REVCAL },
    ],
  },
  {
    slug: "amazon-acos-explained-with-break-even-math",
    title: "Amazon ACoS Explained: Break-Even ACoS, TACoS and Ad Profit",
    description:
      "What ACoS actually measures, how to calculate break-even ACoS from your unit economics, and why TACoS tells a different story — with worked numbers.",
    publishedOn: "2026-12-23",
    updatedOn: "2026-12-23",
    readingMinutes: 6,
    marketplace: "amazon",
    relatedCalculators: ["amazon/acos-calculator", "amazon/fba-profit-calculator", "amazon/break-even-calculator"],
    blocks: [
      {
        type: "p",
        text: "ACoS — Advertising Cost of Sales — is the share of ad-attributed revenue you spend on ads. A low ACoS is not automatically good, and a high ACoS is not automatically bad: the number that matters is whether the order still makes money after every fee and cost. Here is the math that turns ACoS into a real decision.",
      },
      { type: "h2", text: "The two formulas" },
      {
        type: "formula",
        text: "ACoS = ad spend ÷ ad-attributed sales × 100\nBreak-even ACoS = pre-ad profit ÷ sale price × 100\nTACoS = ad spend ÷ total sales × 100",
        caption: "Pre-ad profit means revenue minus every fee and cost except advertising.",
      },
      {
        type: "p",
        text: "Break-even ACoS is the ceiling. If your product earns **$11.40 before ads on a $30.00 sale** (as in our [FBA profit walkthrough](/blog/how-to-calculate-amazon-fba-profit)), your break-even ACoS is **38.0%**. At exactly 38% you earn $0; below it you keep money; above it you lose money on every ad-attributed order.",
      },
      {
        type: "example",
        title: "The same $30.00 order at three ACoS levels",
        lines: [
          { label: "10% ACoS → $3.00 ad spend", value: "+$8.40 profit", tone: "pos" },
          { label: "30% ACoS → $9.00 ad spend", value: "+$2.40 profit", tone: "pos" },
          { label: "38% ACoS → $11.40 ad spend", value: "$0.00 (break-even)", tone: "muted" },
          { label: "45% ACoS → $13.50 ad spend", value: "−$2.10 loss", tone: "neg" },
        ],
      },
      { type: "h2", text: "Why TACoS matters more over time" },
      {
        type: "p",
        text: "ACoS only looks at sales attributed to ads. **TACoS** divides ad spend by *all* sales, including organic ones. If ACoS stays flat while TACoS climbs, you are spending more to generate the same total volume — often a sign that ads are propping up a listing whose organic rank is slipping. If TACoS falls while total sales rise, ads are doing their job as a launch lever.",
      },
      {
        type: "table",
        head: ["Metric", "Formula", "Best used for"],
        rows: [
          ["ACoS", "Ad spend ÷ ad sales", "Checking whether a campaign is profitable on its own"],
          ["Break-even ACoS", "Pre-ad profit ÷ price", "Setting a ceiling for bids before you launch"],
          ["TACoS", "Ad spend ÷ total sales", "Watching overall business health and organic growth"],
        ],
      },
      {
        type: "callout",
        tone: "tip",
        title: "Calculate the ceiling before you bid",
        text: "Work out break-even ACoS for each product before turning on Sponsored Products. If your margin only supports 22% ACoS, a campaign target of 30% is a guaranteed loss even if the dashboard calls it 'optimising'.",
      },
      {
        type: "cta",
        text: "Compare your campaign ACoS with your own break-even margin in one view.",
        href: "/amazon/acos-calculator",
        label: "Open the Amazon ACoS Calculator",
      },
    ],
    faqs: [
      {
        question: "Is a lower ACoS always better?",
        answer:
          "No. A very low ACoS can mean you are under-bidding and leaving profitable visibility on the table. The goal is profit at a sustainable volume, not the smallest possible percentage.",
      },
      {
        question: "Why does my break-even ACoS change when my product cost changes?",
        answer:
          "Any change to product cost, referral fee, fulfilment fee or inbound shipping changes pre-ad profit. A $1 cost increase on a $30 sale lowers break-even ACoS by about 3.3 percentage points.",
      },
      {
        question: "Should advertising cost be included in break-even price calculations?",
        answer:
          "If you plan to run ads to launch or defend the listing, yes — include an expected ACoS in your target price. Otherwise you may set a price that only works with zero ad spend.",
      },
      {
        question: "Does ACoS include organic sales?",
        answer:
          "No. ACoS divides spend by ad-attributed sales only. TACoS is the metric that includes organic sales in the denominator.",
      },
    ],
    sources: [
      { label: "Amazon — Seller pricing and referral fees", url: AMAZON_REFERRAL },
      { label: "Amazon Seller Central — Revenue Calculator", url: AMAZON_REVCAL },
      { label: "Amazon — Fulfilment fees", url: AMAZON_FULFILLMENT },
    ],
  },
  {
    slug: "amazon-fba-vs-fbm-how-to-choose",
    title: "Amazon FBA vs FBM: How to Decide With Real Numbers",
    description:
      "Compare Amazon FBA and merchant-fulfilled orders on the same product, with a side-by-side worked example and the hidden costs each model carries.",
    publishedOn: "2026-12-23",
    updatedOn: "2026-12-23",
    readingMinutes: 6,
    marketplace: "amazon",
    relatedCalculators: [
      "amazon/fba-profit-calculator",
      "amazon/fbm-profit-calculator",
      "marketplace-profit-comparison",
    ],
    blocks: [
      {
        type: "p",
        text: "FBA (Fulfilment by Amazon) and FBM (Fulfilled by Merchant) both pay the same referral fee, but everything after that differs. FBA trades a variable fulfilment fee and storage for Amazon handling shipping and customer service; FBM gives you control of packaging and postage while adding work and fixed capacity. The only reliable way to choose is to run both models on the same order.",
      },
      { type: "h2", text: "The same $30.00 product, two fulfilment models" },
      {
        type: "p",
        text: "Assume a $30.00 sale, a 15% referral fee ($4.50), an $8.00 landed product cost and a 10% ad spend ($3.00). The example uses our editable starting assumptions for FBA fees and an illustrative postage quote for FBM — replace both with your real numbers.",
      },
      {
        type: "example",
        title: "FBA on the $30.00 order",
        lines: [
          { label: "Revenue", value: "$30.00", tone: "pos" },
          { label: "Referral fee (15%)", value: "−$4.50", tone: "neg" },
          { label: "FBA fulfilment + storage allowance", value: "−$5.50", tone: "neg" },
          { label: "Inbound shipping + prep", value: "−$0.60", tone: "neg" },
          { label: "Product cost + ads", value: "−$11.00", tone: "neg" },
          { label: "Net profit", value: "$8.40", tone: "pos" },
        ],
      },
      {
        type: "example",
        title: "FBM on the same $30.00 order",
        lines: [
          { label: "Revenue", value: "$30.00", tone: "pos" },
          { label: "Referral fee (15%)", value: "−$4.50", tone: "neg" },
          { label: "Postage you pay", value: "−$6.20", tone: "neg" },
          { label: "Packaging + pick/pack labour", value: "−$2.10", tone: "neg" },
          { label: "Product cost + ads", value: "−$11.00", tone: "neg" },
          { label: "Net profit", value: "$6.20", tone: "pos" },
        ],
      },
      {
        type: "p",
        text: "On these assumptions FBA wins by **$2.20 per order**, mostly because Amazon's fulfilment rate beats a small seller's retail postage. That result flips if you ship in-house at volume, sell bulky items or already pay staff to pack orders — which is why you should model your own postage and time.",
      },
      { type: "h2", text: "What the spreadsheet misses" },
      {
        type: "table",
        head: ["Factor", "FBA", "FBM"],
        rows: [
          ["Variable cost", "Referral + fulfilment + storage", "Referral + your postage, packaging and labour"],
          ["Fixed commitment", "Inbound freight and inventory sitting in FC", "Packing space, supplies and fulfilment time"],
          ["Delivery speed", "Amazon's delivery promise", "Your carrier's service level"],
          ["Slow-moving stock", "Monthly and long-term storage fees", "Your own shelf space, no Amazon storage fee"],
          ["Admin", "Amazon handles returns and buyer messages", "You handle shipping, tracking and support"],
        ],
      },
      {
        type: "callout",
        tone: "info",
        title: "Consider a hybrid",
        text: "Many sellers use FBA for fast-moving, small and light SKUs and FBM for oversized, slow or customised products. Run each SKU through both calculators rather than committing the whole catalogue to one model.",
      },
      {
        type: "cta",
        text: "Model both fulfilment methods for your own product side by side.",
        href: "/amazon/fbm-profit-calculator",
        label: "Open the Amazon FBM Profit Calculator",
      },
    ],
    faqs: [
      {
        question: "Do FBA and FBM pay the same referral fee?",
        answer:
          "Yes. The referral fee depends on the product category, not on who packs the order. Check your exact category on Amazon's pricing page.",
      },
      {
        question: "Is FBA always cheaper per order?",
        answer:
          "No. For lightweight products where your own postage is low, or for bulky items with high FBA fulfilment and storage fees, FBM can be cheaper. The only way to know is to enter your real postage and fulfilment rates in both tools.",
      },
      {
        question: "How should I price my time in FBM?",
        answer:
          "Include the minutes it takes to pick, pack, print a label and handle an exception, multiplied by what your hour is worth. Unpaid fulfilment time makes FBM look artificially profitable.",
      },
      {
        question: "Can I sell the same ASIN with both FBA and FBM?",
        answer:
          "Yes — many sellers offer both offers on one listing. Amazon's Buy Box rules and eligibility can change, so review current Seller Central guidance before relying on either route.",
      },
    ],
    sources: [
      { label: "Amazon — Fulfilment fees", url: AMAZON_FULFILLMENT },
      { label: "Amazon — Referral fees", url: AMAZON_REFERRAL },
      { label: "Amazon — Storage fees", url: AMAZON_STORAGE },
    ],
  },
  {
    slug: "how-to-calculate-shopify-profit-per-order",
    title: "How to Calculate Shopify Profit Per Order (With a Worked $50 Order)",
    description:
      "Calculate real Shopify profit per order: payment processing, plan subscription, apps, product cost and postage — with a fully worked $50 order.",
    publishedOn: "2026-12-23",
    updatedOn: "2026-12-23",
    readingMinutes: 7,
    marketplace: "shopify",
    relatedCalculators: [
      "shopify/profit-calculator",
      "shopify/payment-fee-calculator",
      "shopify/monthly-cost-calculator",
    ],
    blocks: [
      {
        type: "p",
        text: "Shopify does not take a marketplace referral cut, which makes it tempting to treat the full order as profit. But you pay for card processing, your monthly plan, apps and all of your own traffic and fulfilment. This walkthrough turns a $50.00 order into an honest per-order profit number.",
      },
      {
        type: "callout",
        tone: "warn",
        title: "Example rates, not a fee quote",
        text: "The example below uses editable starting assumptions (US Basic plan at $39/month, Shopify Payments at 2.9% + $0.30) prepared on 2026-12-12. Plans and processing rates differ by country and plan — confirm your figures on [Shopify's pricing page](https://www.shopify.com/pricing) and in your own contract.",
      },
      { type: "h2", text: "Step 1: Order revenue" },
      {
        type: "p",
        text: "Revenue is the item price plus shipping charged to the customer: **$50.00 + $6.00 = $56.00**. Payment processing percentages apply to the full $56.00, including the shipping line.",
      },
      { type: "h2", text: "Step 2: Payment and platform fees" },
      {
        type: "p",
        text: "With Shopify Payments you pay the processing percentage plus a fixed fee per transaction, and **no additional Shopify transaction fee**. If you use a third-party gateway, Shopify may add a transaction fee on top — see our [transaction vs payment fee guide](/blog/shopify-transaction-fees-vs-payment-fees). The monthly subscription is a fixed cost, so for per-order math divide it by the orders you expect in a month.",
      },
      {
        type: "example",
        title: "Shopify fees on a $56.00 order (example assumptions)",
        lines: [
          { label: "Shopify Payments (2.9% × $56.00 + $0.30)", value: "−$1.92", tone: "neg" },
          { label: "Plan share ($39.00 ÷ 100 orders/mo)", value: "−$0.39", tone: "neg" },
          { label: "Allocated app cost", value: "−$0.80", tone: "neg" },
          { label: "Total platform + payment fees", value: "−$3.11", tone: "neg" },
          { label: "Proceeds before product costs", value: "$52.89", tone: "pos" },
        ],
      },
      { type: "h2", text: "Step 3: Product, postage and traffic" },
      {
        type: "p",
        text: "Unlike a marketplace, a Shopify store usually has to buy its own visitors. Include ad cost or an allocation for content/SEO work, plus the product's landed cost, packaging, and the postage you actually pay. Hiring, store design and email tools belong in fixed monthly costs rather than this single order.",
      },
      {
        type: "example",
        title: "Your costs on the same order",
        lines: [
          { label: "Product / landed cost", value: "−$18.00", tone: "neg" },
          { label: "Packaging", value: "−$1.20", tone: "neg" },
          { label: "Postage you pay", value: "−$5.40", tone: "neg" },
          { label: "Total product + fulfilment costs", value: "−$24.60", tone: "neg" },
        ],
      },
      { type: "h2", text: "Step 4: Net profit and margin" },
      {
        type: "formula",
        text: "Net profit = revenue − payment/platform fees − product and fulfilment costs\n           = $56.00 − $3.11 − $24.60\n           = $28.29\n\nNet margin = $28.29 ÷ $56.00 = 50.5%",
        caption: "Excludes paid traffic; add your per-order ad cost before using this margin to bid.",
      },
      {
        type: "p",
        text: "A $56.00 order keeps **$28.29** before traffic spend. If you spend $10.00 to acquire that customer, net profit drops to **$18.29** (32.7%). Always include acquisition cost when you decide whether a channel is working.",
      },
      {
        type: "cta",
        text: "Switch plan, payment provider and cost inputs to see your own Shopify profit line.",
        href: "/shopify/profit-calculator",
        label: "Open the Shopify Profit Calculator",
      },
    ],
    faqs: [
      {
        question: "Does Shopify charge a referral fee like Etsy or Amazon?",
        answer:
          "No. Shopify charges a subscription and payment-related fees rather than a percentage of every sale as a marketplace commission. You take on the cost of driving traffic yourself.",
      },
      {
        question: "Do payment fees apply to shipping?",
        answer:
          "Yes — Shopify Payments calculates its percentage on the order total, including shipping and taxes collected in the subtotal. Model the full amount the customer pays.",
      },
      {
        question: "How do I allocate my monthly Shopify plan per order?",
        answer:
          "Divide the plan cost by the number of orders you expect in a month. At 100 orders/month a $39 plan is $0.39 per order; at 10 orders/month it is $3.90 per order, which changes pricing decisions a lot.",
      },
      {
        question: "Should I include sales tax in revenue?",
        answer:
          "No. Sales tax you collect for a tax authority is a pass-through, not your income. Exclude it from revenue and profit calculations; track your tax obligations separately.",
      },
    ],
    sources: [
      { label: "Shopify — Pricing", url: SHOPIFY_PRICING },
      { label: "Shopify Help — Shopify Payments", url: SHOPIFY_PAYMENTS },
      { label: "Shopify Help — Transaction fees", url: SHOPIFY_TRANSACTION },
    ],
  },
  {
    slug: "shopify-transaction-fees-vs-payment-fees",
    title: "Shopify Transaction Fees vs Payment Fees: What's the Difference?",
    description:
      "Shopify Payments processing, third-party transaction fees and currency costs explained — with a side-by-side worked example so you know what each provider really costs.",
    publishedOn: "2026-12-23",
    updatedOn: "2026-12-23",
    readingMinutes: 5,
    marketplace: "shopify",
    relatedCalculators: [
      "shopify/transaction-fee-calculator",
      "shopify/payment-fee-calculator",
      "shopify/profit-calculator",
    ],
    blocks: [
      {
        type: "p",
        text: "Sellers often use 'transaction fee' and 'payment fee' as if they were the same thing. On Shopify they are separate lines, and confusing them is an easy way to mis-price a product. Here is what each one is and when you actually pay both.",
      },
      { type: "h2", text: "The three costs" },
      {
        type: "ul",
        items: [
          "**Payment processing fee:** the card/network cost of accepting a payment, charged by Shopify Payments or by your third-party gateway (percentage + fixed amount per transaction).",
          "**Shopify transaction fee:** an extra fee Shopify charges when you use a payment provider other than Shopify Payments. The rate depends on your Shopify plan; using Shopify Payments removes this line entirely.",
          "**Currency conversion / cross-border fees:** applied when the customer pays in a different currency or with an international card. These sit on top of the standard processing fee.",
        ],
      },
      {
        type: "callout",
        tone: "info",
        title: "Editable example rates",
        text: "Our example defaults for the US Basic plan are 2.9% + $0.30 for Shopify Payments and 2.0% for the additional third-party transaction fee. Treat them as starting inputs — check current plan rates on [Shopify's pricing page](https://www.shopify.com/pricing) and [transaction fee help doc](https://help.shopify.com/en/manual/payments/transaction-fees).",
      },
      { type: "h2", text: "Worked comparison on a $56.00 order" },
      {
        type: "p",
        text: "Compare using Shopify Payments against a third-party gateway that happens to charge the same 2.9% + $0.30 processing rate:",
      },
      {
        type: "table",
        head: ["Line", "Shopify Payments", "Third-party gateway (same processing rate)"],
        rows: [
          ["Processing (2.9% × $56 + $0.30)", "$1.92", "$1.92"],
          ["Shopify additional transaction fee (2.0%)", "$0.00", "$1.12"],
          ["Total cost", "$1.92", "$3.04"],
          ["Difference per order", "—", "+$1.12"],
        ],
        caption: "Example inputs for US Basic; replace with your plan's current rates.",
      },
      {
        type: "p",
        text: "That extra **$1.12 per order** becomes **$112 per month at 100 orders** — often more than the difference between two Shopify plans. A third-party provider can still win if its processing rate is meaningfully lower, so always compare the *combined* total, not just the headline percentage.",
      },
      { type: "h2", text: "How to choose" },
      {
        type: "ol",
        items: [
          "Get the full processing rate (percentage + fixed fee) for Shopify Payments and for any gateway you are considering, in the currency your customers actually pay.",
          "Add Shopify's plan-specific transaction fee to the third-party option.",
          "Add any currency conversion or cross-border surcharges you expect.",
          "Multiply the difference per order by your monthly order count and compare it with the plan upgrade cost.",
        ],
      },
      {
        type: "cta",
        text: "Compare both payment setups at your own order volume in one click.",
        href: "/shopify/transaction-fee-calculator",
        label: "Open the Shopify Transaction Fee Calculator",
      },
    ],
    faqs: [
      {
        question: "Do I pay Shopify transaction fees if I use Shopify Payments?",
        answer:
          "No. Shopify Payments does not incur Shopify's additional third-party transaction fee. You still pay the payment processing rate.",
      },
      {
        question: "Do transaction fees apply to taxes and shipping?",
        answer:
          "Payment fees are generally calculated on the order total charged to the card, which includes shipping and any collected taxes. Confirm the exact treatment in Shopify's official documentation for your region.",
      },
      {
        question: "Can I avoid processing fees altogether?",
        answer:
          "Card and alternative payment methods always carry a processing cost. Some offline or bank-transfer methods have different fee structures, but they come with their own checkout and conversion trade-offs.",
      },
      {
        question: "Is the transaction fee the same on every Shopify plan?",
        answer:
          "No. The additional fee for third-party gateways varies by plan, and availability depends on your country. Check the current plan comparison before deciding.",
      },
    ],
    sources: [
      { label: "Shopify Help — Transaction fees", url: SHOPIFY_TRANSACTION },
      { label: "Shopify Help — Shopify Payments", url: SHOPIFY_PAYMENTS },
      { label: "Shopify — Pricing", url: SHOPIFY_PRICING },
    ],
  },
  {
    slug: "shopify-break-even-orders-and-monthly-costs",
    title: "Shopify Break-Even: How Many Orders Cover Your Monthly Costs?",
    description:
      "Work out your Shopify break-even order count from contribution per order and fixed monthly costs — including what changes when you add ad spend or a target profit.",
    publishedOn: "2026-12-23",
    updatedOn: "2026-12-23",
    readingMinutes: 6,
    marketplace: "shopify",
    relatedCalculators: [
      "shopify/break-even-calculator",
      "shopify/monthly-cost-calculator",
      "shopify/product-pricing-calculator",
    ],
    blocks: [
      {
        type: "p",
        text: "A store can be profitable on every order and still lose money every month if it does not sell enough orders to cover the subscription, apps and ad budget. Break-even order count turns that risk into a single, checkable number.",
      },
      { type: "h2", text: "Contribution per order first" },
      {
        type: "formula",
        text: "Contribution per order = order revenue − all variable costs\nBreak-even orders = fixed monthly costs ÷ contribution per order\nOrders for target profit = (fixed costs + target profit) ÷ contribution per order",
        caption: "Variable costs include product, packaging, postage and payment fees. Fixed costs include the plan, apps, staff and ad retainers.",
      },
      {
        type: "p",
        text: "In our [Shopify profit walkthrough](/blog/how-to-calculate-shopify-profit-per-order), the $56.00 order kept **$28.29** after payment fees, the plan share, apps, product and postage. Adding back the $0.39 plan allocation gives a **contribution per order of $28.68** before fixed costs.",
      },
      { type: "h2", text: "Two monthly scenarios" },
      {
        type: "example",
        title: "Scenario A — no paid ads",
        lines: [
          { label: "Shopify plan + apps", value: "$118.00 / mo", tone: "muted" },
          { label: "Contribution per order", value: "$28.68", tone: "muted" },
          { label: "Break-even orders", value: "118 ÷ 28.68 = 4.12 → 5 orders", tone: "pos" },
        ],
      },
      {
        type: "example",
        title: "Scenario B — $300/month ad budget",
        lines: [
          { label: "Plan + apps + ads", value: "$418.00 / mo", tone: "muted" },
          { label: "Contribution per order", value: "$28.68", tone: "muted" },
          { label: "Break-even orders", value: "418 ÷ 28.68 = 14.58 → 15 orders", tone: "pos" },
        ],
      },
      {
        type: "p",
        text: "Always round **up** to a whole order. Notice how a $300 ad budget raises the hurdle from 5 to 15 orders per month — before you have paid yourself anything. To clear a $1,000 monthly profit target in Scenario B, you would need (418 + 1000) ÷ 28.68 = **50 orders**.",
      },
      { type: "h2", text: "What to do if the number feels too high" },
      {
        type: "ul",
        items: [
          "**Raise contribution per order:** increase price, reduce landed cost or negotiate postage.",
          "**Cut fixed costs:** drop unused apps, move to a lower plan or pause ad spend that is not converting.",
          "**Watch order variability:** if most months land below break-even, the store is not yet covering its own overhead.",
        ],
      },
      {
        type: "callout",
        tone: "tip",
        title: "Check break-even against real traffic",
        text: "Break-even orders are only useful when compared with the orders your traffic actually produces. If your conversion rate and visit count imply fewer orders, fix demand before adding more fixed costs.",
      },
      {
        type: "cta",
        text: "Plug in your real monthly plan, apps, ad spend and contribution margin.",
        href: "/shopify/break-even-calculator",
        label: "Open the Shopify Break-Even Calculator",
      },
    ],
    faqs: [
      {
        question: "What is the difference between contribution margin and net profit?",
        answer:
          "Contribution per order is revenue minus variable costs, before fixed monthly overhead. Net profit is contribution minus fixed costs and ad spend. Break-even is where net profit equals zero.",
      },
      {
        question: "Should Shopify subscription fees be variable or fixed?",
        answer:
          "For break-even math, treat the subscription as fixed monthly cost. You can still divide it per order when comparing single orders, as in the profit-per-order guide.",
      },
      {
        question: "Does paid advertising belong in fixed or variable costs?",
        answer:
          "It depends on how you buy it. A monthly retainer or budget is fixed; a cost-per-sale campaign fee is variable. Splitting them is safest if your ad spend behaves like a monthly commitment.",
      },
      {
        question: "What if I sell multiple products at different margins?",
        answer:
          "Calculate contribution per order for each product or use a weighted average based on your sales mix. A single blended number can hide a low-margin bestseller that drags the whole store down.",
      },
    ],
    sources: [
      { label: "Shopify — Pricing", url: SHOPIFY_PRICING },
      { label: "Shopify Help — Shopify Payments", url: SHOPIFY_PAYMENTS },
      { label: "Shopify Help — Transaction fees", url: SHOPIFY_TRANSACTION },
    ],
  },
];
