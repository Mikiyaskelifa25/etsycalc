import type { Article } from "@/types/content";

const ETSY_FEES_URL =
  "https://help.etsy.com/hc/en-us/articles/115014483627-What-are-the-Fees-and-Taxes-for-Selling-on-Etsy";
const PROCESSING_URL =
  "https://help.etsy.com/hc/en-us/articles/115015628847-What-are-Payment-Processing-Fees-for-Selling-on-Etsy";

export const pricingGuides: Article[] = [
  {
    slug: "how-to-price-digital-products-on-etsy",
    title: "How to Price Digital Products on Etsy",
    description:
      "A pricing method for Etsy printables, planners, templates and ebooks: real per-download economics, the flat-fee trap on cheap items, bundle strategy, and discount math — with worked numbers.",
    publishedOn: "2026-11-23",
    updatedOn: "2026-12-01",
    readingMinutes: 7,
    relatedCalculators: ["etsy-digital-product-profit-calculator", "etsy-pricing-calculator", "etsy-discount-calculator"],
    blocks: [
      {
        type: "p",
        text: "Digital products have the best economics on Etsy — no materials, no postage, unlimited inventory — and the easiest way to ruin them: pricing on vibes. Because your only real cost is the design time you already spent, every pricing decision is really a decision about how much that product should earn per download and per month. Here's a method that treats fees and design costs honestly.",
      },
      { type: "h2", text: "Step 1: Know the fees on a download" },
      {
        type: "p",
        text: "Digital orders pay the same fee types as physical ones: the 6.5% transaction fee, your country's payment processing rate, and a listing fee that auto-renews **per sale** (each sale renews the listing at US$0.20-equivalent). For a US seller, a $6.00 download carries $0.39 of percentage fees plus $0.45 of flat fees (processing flat fee + listing fee) — $1.02 in total, or 17% of the price.",
      },
      {
        type: "formula",
        text: "Fees per sale = (6.5% + processing %) × sale price + processing flat fee + listing fee",
      },
      {
        type: "callout",
        tone: "warn",
        title: "The flat-fee trap",
        text: "On a $3.00 download, the fixed $0.45 alone is 15% of the price. Percentage-wise, cheap downloads are the most fee-heavy products on Etsy — which is why $5–6 is a common floor for solo files.",
      },
      { type: "h2", text: "Step 2: Price from value and bundles, not just cost" },
      {
        type: "p",
        text: "Per-download profit at $6.00 for a US seller is **$4.98 — an 83% margin**. The way to grow that number isn't raising the price of a single file; it's changing what a \"unit\" is. A bundle of five templates at $14 pays the same flat fees once and earns roughly $12.20 per sale. Bundles also differentiate you in crowded niches where identical singles compete on price alone.",
      },
      {
        type: "example",
        title: "US seller — what price earns what per download",
        lines: [
          { label: "$3.00 single → profit", value: "$2.26 (75%)", tone: "muted" },
          { label: "$6.00 single → profit", value: "$4.98 (83%)", tone: "pos" },
          { label: "$14.00 bundle of 5 → profit", value: "$12.22 (87%)", tone: "pos" },
        ],
      },
      { type: "h2", text: "Step 3: Amortize your design cost" },
      {
        type: "p",
        text: "Your one-time cost — software, fonts, stock graphics, and your design hours at a real rate — needs recovering. Divide it by expected lifetime sales: a $120 product that sells 40 a month recovers its cost in **25 sales, about three weeks**. If recovery would take more than a few months, the product needs a higher price, a bigger niche, or a cheaper build.",
      },
      { type: "h2", text: "Step 4: Model your discounts before you schedule them" },
      {
        type: "p",
        text: "A 30%-off sale on the $6.00 planner drops the price to $4.20 and the per-sale profit to $3.35 — a 33% profit cut for a 30% price cut. Permanent-sale shops effectively reprice their whole catalog to the sale level, so run the sale math first.",
      },
      {
        type: "cta",
        text: "Compute per-download profit, monthly profit and design break-even in one place.",
        href: "/etsy-digital-product-profit-calculator",
        label: "Open the Digital Product Calculator",
      },
    ],
    faqs: [
      {
        question: "What's a good price for Etsy printables?",
        answer:
          "Most successful solo printables sit between $3 and $10, with bundles at $10–25. Below ~$3, the flat fees (about $0.45 per sale for US sellers) eat an outsized share of the price.",
      },
      {
        question: "Do digital downloads pay transaction fees?",
        answer:
          "Yes — 6.5% plus processing, same as physical orders. There's no shipping component, but the listing fee renews on every sale.",
      },
      {
        question: "How much should I spend on design before listing?",
        answer:
          "Whatever your hours are honestly worth, tracked as a one-time cost. The calculator's break-even figure tells you how many sales recover it — if that number feels out of reach for the niche, simplify the build.",
      },
      {
        question: "Should I run permanent sales on digital products?",
        answer:
          "If you do, price the everyday listing so the sale price still hits your per-download target — effectively pricing the sale price as the real one and letting the list price anchor.",
      },
    ],
    sources: [
      { label: "Etsy Help: What are the Fees and Taxes for Selling on Etsy?", url: ETSY_FEES_URL },
      { label: "Etsy Help: Payment Processing Fees", url: PROCESSING_URL },
    ],
  },
  {
    slug: "how-to-price-handmade-products-on-etsy",
    title: "How to Price Handmade Products on Etsy (Without Underselling Yourself)",
    description:
      "A labor-first pricing method for handmade goods: pay your hours a real rate, add materials and overhead, then verify the price covers everything after Etsy fees — with a worked example.",
    publishedOn: "2026-11-25",
    updatedOn: "2026-12-01",
    readingMinutes: 8,
    relatedCalculators: ["etsy-handmade-product-profit-calculator", "etsy-pricing-calculator", "etsy-break-even-calculator"],
    blocks: [
      {
        type: "p",
        text: "The old craft-fair formula — materials × 2 — still circulates, and it's the main reason talented makers burn out: it prices materials twice and labor zero. Handmade pricing works better in the other direction: start with your hours, because your time is the thing the shop exists to pay for.",
      },
      { type: "h2", text: "Step 1: Set an honest hourly rate" },
      {
        type: "p",
        text: "Pick a number you would pay a skilled employee to do your work — a local living wage as the absolute floor, more for specialized skills. If you can't justify the resulting prices to the market, the honest conclusion is a faster-to-make product line or a different market, not zeroing out your own hours.",
      },
      { type: "h2", text: "Step 2: Build the floor price" },
      {
        type: "formula",
        text: "labor          = hourly rate × (minutes ÷ 60)\nfloor costs    = materials + packaging + labor + overhead share + shipping gap\nfloor price    ≈ floor costs ÷ (1 − fee rate)  — then verify with the calculator",
      },
      {
        type: "p",
        text: "The fee rate matters because fees scale with price: for a US seller it's about 9.5% (6.5% transaction + 3% processing) plus $0.45 of flat fees. Dividing by (1 − 0.095) builds the fee buffer into the price instead of discovering it afterwards.",
      },
      { type: "h2", text: "Step 3: Test a real example" },
      {
        type: "example",
        title: "Handmade piece: 1 hour @ $20/h, $4.50 materials, US fees",
        lines: [
          { label: "Floor costs (materials, packaging, labor, overhead, shipping gap)", value: "$34.70", tone: "muted" },
          { label: "Price at $42.00 → profit after fees, shipping & overhead", value: "$6.93", tone: "neg" },
          { label: "Verdict at $42.00", value: "Labor not repaid", tone: "neg" },
          { label: "Price that fully repays the $20 of labor", value: "$56.50", tone: "pos" },
          { label: "Profit at $56.50", value: "$20.05", tone: "pos" },
        ],
      },
      {
        type: "p",
        text: "The $42 price looks reasonable next to competitors — and books a $6.93 \"profit\" on an hour of skilled work. The math says the honest price is about $56.50. That gap, hidden by the materials-×2 habit, is exactly what this method exposes.",
      },
      {
        type: "callout",
        tone: "tip",
        title: "If $56.50 scares the market",
        text: "Don't cut your rate first. Cut making time (batch work), cheaper packaging, or a higher shipping charge — then re-price. Your rate is the last thing that should move.",
      },
      { type: "h2", text: "Step 4: Handle custom and one-off work" },
      {
        type: "ul",
        items: [
          "Count design and communication minutes as labor — they're real work only custom work generates.",
          "Price custom pieces individually using the same floor method with their true minutes.",
          "Add a rework buffer for complex pieces: failed attempts belong in material cost per sellable item.",
        ],
      },
      {
        type: "cta",
        text: "Run your price through the labor-coverage check — two verdicts, straight answers.",
        href: "/etsy-handmade-product-profit-calculator",
        label: "Check your handmade price",
      },
    ],
    faqs: [
      {
        question: "Is materials × 2 or × 4 ever right?",
        answer:
          "Only accidentally. Multipliers ignore labor and fees; two items with identical materials can need wildly different prices depending on making time.",
      },
      {
        question: "How do I price when competitors charge less?",
        answer:
          "Differentiate rather than discount: quality, personalization, bundles, or story. If the market genuinely won't pay your floor, the fix is a product the market values more — not free labor.",
      },
      {
        question: "Should overhead really go into every price?",
        answer:
          "Yes — studio costs, tools and software exist whether you sell or not. Spreading monthly overhead across expected orders gives each item a fair share.",
      },
      {
        question: "What if my labor time varies a lot between pieces?",
        answer:
          "Price each piece on its own minutes, or create price tiers by complexity. The calculator takes minutes per item, so re-run it per tier.",
      },
    ],
    sources: [{ label: "Etsy Help: What are the Fees and Taxes for Selling on Etsy?", url: ETSY_FEES_URL }],
  },
  {
    slug: "how-much-should-you-charge-for-shipping-on-etsy",
    title: "How Much Should You Charge for Shipping on Etsy?",
    description:
      "A practical method for setting Etsy shipping charges: cover postage, absorb the fees Etsy takes on shipping, avoid undercharging — with the exact formula and a worked example.",
    publishedOn: "2026-11-28",
    updatedOn: "2026-12-01",
    readingMinutes: 6,
    relatedCalculators: ["etsy-profit-calculator", "etsy-pricing-calculator", "etsy-fee-calculator"],
    blocks: [
      {
        type: "p",
        text: "Shipping is where Etsy shops quietly bleed: buyers prefer free shipping, so sellers undercharge postage — and then Etsy takes percentage fees on whatever they do charge, including shipping. Undercharge by a dollar and you lose a dollar, every order, forever.",
      },
      { type: "h2", text: "The fee you pay on shipping" },
      {
        type: "p",
        text: "Etsy's 6.5% transaction fee and your payment processing percentage both apply to the shipping you charge. For a US seller that's 9.5% of the shipping amount; UK sellers pay 10.5%; EU sellers about 10.5% too. A $4.50 shipping charge carries roughly $0.43 of fees in the US — money you never see.",
      },
      { type: "h2", text: "The break-even shipping charge" },
      {
        type: "formula",
        text: "break-even shipping charge = your postage cost ÷ (1 − fee rate)\n\nUS example: $4.20 ÷ (1 − 0.095) = $4.64",
      },
      {
        type: "p",
        text: "Charging exactly $4.20 covers the postage *before* fees; charging $4.64 covers postage **after** fees. Anything below the break-even figure subsidizes every order out of your item margin.",
      },
      {
        type: "example",
        title: "US seller, $4.20 actual postage",
        lines: [
          { label: "Charge $4.20 → net after 9.5% fees", value: "$3.80 (−$0.40 per order)", tone: "neg" },
          { label: "Charge $4.64 → net after fees", value: "$4.20 (break-even)", tone: "muted" },
          { label: "Charge $4.95 → net after fees", value: "$4.48 (+$0.28 buffer)", tone: "pos" },
        ],
      },
      { type: "h2", text: "Four shipping strategies that work on Etsy" },
      {
        type: "ol",
        items: [
          "**Charged shipping at break-even + buffer.** Honest, transparent, and it survives postage increases for a while.",
          "**Free shipping built into the price.** Raise the item price by the break-even figure — note the fee math is the same: postage ÷ (1 − fee rate). Etsy's US free-shipping guarantee searches also favor listings over $35.",
          "**Bundled shipping tiers.** 'Free shipping over $35' raises average order value, which spreads flat fees thinner.",
          "**Calculated by location.** Etsy can compute label costs per destination — accurate but sticker-shock-prone for far buyers; many sellers cap the pain with a shipping maximum.",
        ],
      },
      {
        type: "callout",
        tone: "warn",
        title: "Re-verify postage every January and July",
        text: "Carrier rates move regularly. If postage rose from $4.20 to $4.80, your old $4.64 break-even is now $5.31 — last year's honest shipping is this year's leak. Update the [profit calculator](/etsy-profit-calculator) inputs when rates change.",
      },
      {
        type: "p",
        text: "One more subtlety: on Offsite Ads orders, the 15% fee applies to shipping too. If a meaningful share of your orders arrive through Offsite Ads, use the 24.5% combined rate (9.5% + 15%) in the formula for a conservative break-even.",
      },
      {
        type: "cta",
        text: "Test any shipping charge against real fees and postage in seconds.",
        href: "/etsy-profit-calculator",
        label: "Model your shipping economics",
      },
    ],
    faqs: [
      {
        question: "Does Etsy charge fees on shipping?",
        answer:
          "Yes. The 6.5% transaction fee and your payment processing percentage apply to shipping and gift wrap charges, not just the item price.",
      },
      {
        question: "Should I offer free shipping on Etsy?",
        answer:
          "If you do, build the break-even amount into your item price (postage ÷ (1 − fee rate)). Free shipping genuinely helps conversion and US search placement over $35 — but only when the math is baked in.",
      },
      {
        question: "How do I handle international shipping without losing money?",
        answer:
          "Use Etsy's calculated shipping for international destinations, set a shipping maximum to keep domestic rates fair, and check that your country's processing rate doesn't change the fee math on international payments (Australia, Canada and New Zealand have separate rates for foreign-currency payments).",
      },
      {
        question: "What about packaging materials?",
        answer:
          "Boxes, mailers and tape are product costs — enter them as packaging in the profit calculator rather than inflating the shipping charge, so your shipping stays competitive.",
      },
    ],
    sources: [
      { label: "Etsy Help: What are the Fees and Taxes for Selling on Etsy?", url: ETSY_FEES_URL },
      { label: "Etsy Help: Payment Processing Fees", url: PROCESSING_URL },
    ],
  },
];
