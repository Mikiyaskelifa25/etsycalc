import type { Article } from "@/types/content";

const ETSY_FEES_URL =
  "https://help.etsy.com/hc/en-us/articles/115014483627-What-are-the-Fees-and-Taxes-for-Selling-on-Etsy";

export const adsAndPlanningGuides: Article[] = [
  {
    slug: "how-etsy-offsite-ads-affect-your-profit",
    title: "How Etsy Offsite Ads Affect Your Profit (And Can You Opt Out?)",
    description:
      "Etsy Offsite Ads explained: the 15% and 12% rates, the US$10,000 threshold, the US$100 per-order cap, and what a 15% fee does to a real order's profit — with worked numbers.",
    publishedOn: "2026-11-27",
    updatedOn: "2026-12-01",
    readingMinutes: 7,
    relatedCalculators: ["etsy-offsite-ads-calculator", "etsy-ads-roas-calculator", "etsy-profit-calculator"],
    blocks: [
      {
        type: "p",
        text: "Offsite Ads is the Etsy fee sellers discover backwards: the money is already gone when you spot it in your fee account. Understanding how it works — and pricing for it in advance — turns it from a nasty surprise into a manageable cost.",
      },
      { type: "h2", text: "What Offsite Ads actually is" },
      {
        type: "p",
        text: "Etsy runs its own advertising for listings on search engines and social media. When a shopper clicks one of those ads and buys from you within 30 days, that order carries an Offsite Ads fee — a commission on the entire order total, shipping and gift wrap included. You never set a budget for it; you simply pay when it produces a sale.",
      },
      {
        type: "table",
        head: ["Situation", "Rate", "Cap"],
        rows: [
          ["Under US$10,000 sales in trailing 365 days", "15% of the attributed order total", "US$100 per order"],
          ["US$10,000 or more in trailing 365 days", "12% of the attributed order total", "US$100 per order"],
        ],
      },
      {
        type: "callout",
        tone: "warn",
        title: "Can you opt out?",
        text: "Sellers under the threshold cannot — participation is mandatory and the 15% applies whenever an attributed sale happens. Sellers at or above the threshold pay 12% and may opt out in their account settings.",
      },
      { type: "h2", text: "What it does to a real order" },
      {
        type: "example",
        title: "$45.00 attributed order, seller below the threshold",
        lines: [
          { label: "Offsite Ads fee (15% × $45.00)", value: "−$6.75", tone: "neg" },
          { label: "Cap of US$100 reached?", value: "No (cap kicks in above ≈ $667 orders)", tone: "muted" },
          { label: "Net proceeds after the ad fee", value: "$38.25", tone: "pos" },
          { label: "Same order at the 12% rate", value: "−$5.40 → $39.60 net", tone: "pos" },
        ],
      },
      {
        type: "p",
        text: "Remember this fee stacks on top of the ordinary ones. That $45.00 order also carries the 6.5% transaction fee ($2.93) and processing (~$1.60 + flat fee in the US) — so an attributed order's total fee load can pass 25% before you count a single material.",
      },
      { type: "h2", text: "Making 15% survivable" },
      {
        type: "ul",
        items: [
          "**Price as if it's part of your fee rate.** If a decent share of orders comes from Offsite Ads, build it into list prices — the [pricing calculator](/etsy-pricing-calculator) has a toggle for it.",
          "**Check the economics per product.** A 15% fee on a 60%-margin digital product is survivable; on a 12%-margin physical one it can turn a sale into a loss.",
          "**Watch the threshold.** Crossing US$10,000 in trailing sales saves 3 points on every attributed order.",
          "**Don't confuse it with Etsy Ads.** Etsy Ads is a budget you control with daily caps; Offsite Ads is commission-style. They need different math — see the [ROAS calculator](/etsy-ads-roas-calculator).",
        ],
      },
      {
        type: "cta",
        text: "See the exact fee and cap behavior for any order total.",
        href: "/etsy-offsite-ads-calculator",
        label: "Open the Offsite Ads Calculator",
      },
    ],
    faqs: [
      {
        question: "When does the US$100 cap apply?",
        answer:
          "The fee on a single attributed order never exceeds US$100 regardless of the order total. At 15%, that only matters once an order passes about $667 — rare for handmade, relevant for large baskets or high-ticket items.",
      },
      {
        question: "Do I pay Offsite Ads fees on top of other fees?",
        answer:
          "Yes — transaction, processing, listing and regulatory fees all still apply. Offsite Ads is an additional commission on attributed orders.",
      },
      {
        question: "How long does an ad attribution last?",
        answer:
          "If a buyer clicks an Offsite Ad and purchases from your shop within 30 days, the order is attributed. You can see attributed orders in your fee account, each marked with the Offsite Ads fee.",
      },
      {
        question: "What happens if the buyer returns the item?",
        answer:
          "Etsy's policy is that Offsite Ads fees are refunded proportionally when an attributed order is refunded in full. Check your fee statement for the exact handling of partial refunds.",
      },
    ],
    sources: [{ label: "Etsy Help: What are the Fees and Taxes for Selling on Etsy?", url: ETSY_FEES_URL }],
  },
  {
    slug: "how-to-calculate-break-even-sales-for-your-etsy-shop",
    title: "How to Calculate Break-Even Sales for Your Etsy Shop",
    description:
      "Find your Etsy break-even point: the contribution-per-order method, the exact formulas, a fully worked $500-startup example, and how to turn break-even into a deadline.",
    publishedOn: "2026-11-29",
    updatedOn: "2026-12-01",
    readingMinutes: 7,
    relatedCalculators: ["etsy-break-even-calculator", "etsy-pricing-calculator", "etsy-monthly-profit-calculator"],
    blocks: [
      {
        type: "p",
        text: "Every new shop carries a hole to fill: equipment, initial supplies, packaging stock, maybe a Cricut or a kiln. Break-even analysis answers the question new sellers actually have — **how many orders until this pays for itself?** — using numbers you already have.",
      },
      { type: "h2", text: "Step 1: Compute contribution per order" },
      {
        type: "p",
        text: "Contribution is what one order adds toward your fixed costs after its own variable costs: Etsy's fees, materials, packaging, the postage you pay. It's the only per-order number that matters for break-even.",
      },
      {
        type: "formula",
        text: "contribution = order revenue\n               − (fee rate × revenue)   [6.5% transaction + processing % + regulatory %]\n               − flat fees               [processing flat fee + listing fee]\n               − item costs              [materials + packaging]\n               − shipping you pay − other variable costs",
      },
      {
        type: "example",
        title: "US seller: $25.00 item + $4.50 shipping, $7.00 item costs",
        lines: [
          { label: "Order revenue", value: "$29.50", tone: "muted" },
          { label: "Percentage fees (9.5%)", value: "−$2.80", tone: "neg" },
          { label: "Flat fees (processing + listing)", value: "−$0.45", tone: "neg" },
          { label: "Item costs + postage", value: "−$11.20", tone: "neg" },
          { label: "Contribution per order", value: "$15.05", tone: "pos" },
        ],
      },
      { type: "h2", text: "Step 2: Divide your costs to recover" },
      {
        type: "formula",
        text: "break-even orders  = costs to recover ÷ contribution per order\nbreak-even revenue = break-even orders × order revenue\n\n$500 startup ÷ $15.05 = 34 orders → 34 × $29.50 = $1,003 of revenue",
      },
      {
        type: "p",
        text: "If you also carry fixed monthly costs (Etsy Plus, software, studio rent), divide those by your monthly orders first and subtract from contribution — or just let the calculator handle the two-tier math. In the example with $20/month of fixed costs and 40 orders a month, the honest figure becomes **35 orders** — about **0.9 months** at that pace.",
      },
      {
        type: "callout",
        tone: "warn",
        title: "If contribution is negative, stop selling",
        text: "If an order loses money after fees and costs, no amount of volume reaches break-even — every sale deepens the hole. Fix price or costs first; the [break-even calculator](/etsy-break-even-calculator) tells you when this is happening.",
      },
      { type: "h2", text: "Step 3: Turn the number into a plan" },
      {
        type: "ul",
        items: [
          "**34 orders** becomes \"two orders a day for a month\" — a plan, not a hope.",
          "Compare products: the one with the highest contribution per order pays your startup back fastest.",
          "Re-run after every cost change — postage rises push break-even orders up quietly.",
          "Past break-even, the same contribution becomes profit: feed it into the [monthly profit calculator](/etsy-monthly-profit-calculator) for projections.",
        ],
      },
      {
        type: "cta",
        text: "Enter your startup costs and get orders, revenue and a time estimate.",
        href: "/etsy-break-even-calculator",
        label: "Find your break-even point",
      },
    ],
    faqs: [
      {
        question: "Do I include my own labor in break-even?",
        answer:
          "For an honest answer, yes — either as a cost per order or by treating break-even as paying back the shop, with labor starting once you're past it. Break-even that ignores labor only measures when materials are repaid.",
      },
      {
        question: "What's the difference between break-even orders and revenue?",
        answer:
          "Orders counts sales; revenue is the money that flows through the shop at that point. Revenue matters for cash flow and bookkeeping; orders matter for motivation and capacity planning.",
      },
      {
        question: "How does Offsite Ads change break-even?",
        answer:
          "Attributed orders carry 15% (or 12%) more fees, shrinking contribution per order — model it by enabling the Offsite Ads toggle, or compute a blended contribution if only some orders are attributed.",
      },
      {
        question: "Should I use average order value or per-product numbers?",
        answer:
          "Per-product for decisions (which product pays back fastest), average for shop-level planning. Both come from the same contribution formula.",
      },
    ],
    sources: [{ label: "Etsy Help: What are the Fees and Taxes for Selling on Etsy?", url: ETSY_FEES_URL }],
  },
  {
    slug: "how-to-calculate-etsy-advertising-roas",
    title: "How to Calculate Etsy Advertising ROAS (And Judge It Honestly)",
    description:
      "ROAS on Etsy Ads: the formula, ACOS and cost per sale, a fully worked 5x example that still needs care, and the break-even ROAS method that tells you whether ads really pay.",
    publishedOn: "2026-11-30",
    updatedOn: "2026-12-01",
    readingMinutes: 7,
    relatedCalculators: ["etsy-ads-roas-calculator", "etsy-offsite-ads-calculator", "etsy-monthly-profit-calculator"],
    blocks: [
      {
        type: "p",
        text: "Etsy Ads dashboards celebrate revenue: spend $25, attribute $125, and the summary reads like a victory. But revenue is not profit — those attributed orders still pay Etsy fees, product costs and postage before the ad spend is justified. ROAS is the standard metric; the skill is reading it honestly.",
      },
      { type: "h2", text: "The three metrics on every dashboard" },
      {
        type: "formula",
        text: "ROAS  = attributed revenue ÷ ad spending\nACOS  = ad spending ÷ attributed revenue × 100\ncost per sale = ad spending ÷ attributed orders",
      },
      {
        type: "example",
        title: "$25.00 spend, $125.00 attributed revenue, 5 orders",
        lines: [
          { label: "ROAS", value: "5.00x", tone: "pos" },
          { label: "ACOS", value: "20.0%", tone: "muted" },
          { label: "Cost per sale", value: "$5.00", tone: "muted" },
        ],
      },
      { type: "h2", text: "Now ask the real question: what's left?" },
      {
        type: "p",
        text: "The five attributed orders still owe Etsy's fees and your costs. At a 9.5% fee rate plus $0.45 per order, fees on $125.00 are $14.13. Product and postage costs (at $11.20 per sale) run $56.00. Profit after advertising is therefore **$29.87** — real money, but very different from \"$125 for $25\".",
      },
      {
        type: "example",
        title: "The same campaign, in profit terms",
        lines: [
          { label: "Attributed revenue", value: "$125.00", tone: "muted" },
          { label: "Etsy fees", value: "−$14.13", tone: "neg" },
          { label: "Product + shipping costs", value: "−$56.00", tone: "neg" },
          { label: "Ad spending", value: "−$25.00", tone: "neg" },
          { label: "Profit after advertising", value: "$29.87", tone: "pos" },
          { label: "Break-even ROAS", value: "2.28x", tone: "muted" },
        ],
      },
      { type: "h2", text: "Break-even ROAS: your honest target" },
      {
        type: "formula",
        text: "maximum profitable spend = attributed revenue − fees − product costs\nbreak-even ROAS         = attributed revenue ÷ maximum profitable spend\n\n$125.00 ÷ $54.87 = 2.28x",
      },
      {
        type: "p",
        text: "A campaign above **2.28x** earns real profit; below it, the ads lose money even though the dashboard looks busy. That single line turns ROAS from a vanity metric into a decision tool: scale what's comfortably above your line, cut what's under it.",
      },
      {
        type: "callout",
        tone: "tip",
        title: "Your break-even ROAS is yours alone",
        text: "High-margin digital products can break even at 1.3x; labor-heavy physical items might need 4x. Never compare against a stranger's \"good ROAS\" — compare against your own line.",
      },
      { type: "h2", text: "A weekly routine that works" },
      {
        type: "ol",
        items: [
          "Pull spend, attributed revenue and orders from the Etsy Ads dashboard for the same period.",
          "Compute ROAS and compare with your break-even ROAS.",
          "Check profit after ads per campaign; pause anything below the line for two consecutive weeks.",
          "Re-price or re-shoot listings whose ads convert poorly — ads amplify a listing's true conversion rate, they don't create it.",
          "Re-run the numbers after any fee or postage change; break-even ROAS moves with your costs.",
        ],
      },
      {
        type: "cta",
        text: "Compute ROAS, ACOS, profit after ads and your break-even line in one place.",
        href: "/etsy-ads-roas-calculator",
        label: "Open the ROAS Calculator",
      },
    ],
    faqs: [
      {
        question: "What ROAS is profitable on Etsy?",
        answer:
          "Whatever beats your break-even ROAS — attributed revenue ÷ the maximum spend that still leaves profit after fees and product costs. For many handmade shops that's between 2x and 4x; high-margin digital products can profit well below 2x.",
      },
      {
        question: "Is ROAS or ACOS more useful?",
        answer:
          "They're the same ratio flipped: 5x ROAS = 20% ACOS. Use whichever your dashboard shows, but pair either with the profit-after-ads line before making decisions.",
      },
      {
        question: "Do Offsite Ads count toward ROAS?",
        answer:
          "No — Offsite Ads isn't a budget you set, so there's no spend to divide by. It's a per-order fee, modeled separately in the Offsite Ads calculator.",
      },
      {
        question: "Why did my campaign stop being profitable without changes?",
        answer:
          "Break-even ROAS moves when your costs move: postage increases, material price changes, regulatory fees — the same ROAS can drift below the line. Re-check after any cost change.",
      },
    ],
    sources: [{ label: "Etsy Help: What are the Fees and Taxes for Selling on Etsy?", url: ETSY_FEES_URL }],
  },
];
