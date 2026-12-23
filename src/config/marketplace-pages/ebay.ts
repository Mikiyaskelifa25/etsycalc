import type { MarketplaceHubContent, MarketplacePageContent } from "./types";

export const EBAY_PAGES: MarketplacePageContent[] = [
  {
    slug: "fee-calculator",
    path: "/ebay/fee-calculator",
    name: "eBay Fee Calculator",
    title: "eBay Fee Calculator — Final Value, Per-Order & Promoted Fees",
    description:
      "Estimate eBay seller fees on an order: final value fee, per-order fee, Promoted Listings ad fee and allocated store subscription. See total fees and effective fee rate.",
    keywords: ["ebay fee calculator", "ebay final value fee calculator", "ebay seller fees", "ebay promoted listings fee"],
    webAppDescription:
      "Free eBay fee calculator showing final value, per-order, Promoted Listings and store subscription fees with an effective fee percentage and editable assumptions.",
    calculator: "profit",
    intro: [
      "eBay's final value fee is the headline, but it is not the whole bill. Many categories add a fixed per-order fee, Promoted Listings adds an ad rate on attributed sales, and a store subscription is a fixed monthly cost that has to be earned back.",
      "This calculator itemizes each fee, shows the formula behind it and reports the effective fee rate. Product costs and shipping are included so the fee total is not confused with profit.",
    ],
    sections: [
      { type: "h2", text: "Fees in the estimate" },
      {
        type: "table",
        head: ["Fee", "Basis", "What to enter"],
        rows: [
          ["Final value fee", "Percentage of total sale amount", "Your category and seller-level rate"],
          ["Per-order fee", "Fixed amount per order", "Current fixed fee for your marketplace"],
          ["Promoted Listings", "Ad rate × attributed sale", "Your chosen ad rate, or turn it off"],
          ["Store subscription", "Fixed monthly plan fee", "Monthly fee and assumed orders per month"],
        ],
      },
      {
        type: "formula",
        text: "revenue      = item price × quantity + shipping charged\nfinal value  = final value rate × revenue\npromoted     = ad rate × revenue (if enabled)\nstore share  = monthly subscription ÷ orders per month\ntotal fees   = final value + per-order + promoted + store share + other",
      },
      {
        type: "callout",
        tone: "warn",
        title: "Category rates differ",
        text: "The calculator starts with example rates. eBay final value fees vary by category, seller level and marketplace. Replace the rate with the one in your seller fee page before relying on the total.",
      },
      { type: "cta", text: "Turn the fee total into net profit after your costs.", href: "/ebay/profit-calculator", label: "Open eBay profit calculator" },
    ],
    faqs: [
      {
        question: "How is the eBay final value fee calculated?",
        answer:
          "It is a percentage of the total sale amount, which generally includes the item price plus shipping and handling charged to the buyer. The rate depends on category, seller level and marketplace, and some categories include a fixed per-order component.",
      },
      {
        question: "Are Promoted Listings fees included by default?",
        answer:
          "No. Promoted Listings is off by default because not every sale is attributed to an ad. Enable it and enter your ad rate to include the fee.",
      },
      {
        question: "How is a store subscription handled?",
        answer:
          "It is a fixed monthly cost, so the calculator spreads it across your assumed monthly orders. Leave it at zero if you do not have a store subscription.",
      },
      {
        question: "Does this include eBay international fees?",
        answer:
          "Only if you enter them in the other-fees field. Currency conversion, international selling and optional listing upgrades are not modelled separately.",
      },
    ],
    relatedPaths: [
      "/ebay/profit-calculator",
      "/ebay/promoted-listings-calculator",
      "/marketplace-profit-comparison",
    ],
  },
  {
    slug: "profit-calculator",
    path: "/ebay/profit-calculator",
    name: "eBay Profit Calculator",
    title: "eBay Profit Calculator — Net Profit Per Order",
    description:
      "Calculate eBay profit after final value fees, per-order fees, promoted listings, store subscription, item cost, shipping and advertising. See margin, ROI and break-even price.",
    keywords: ["ebay profit calculator", "ebay seller profit", "ebay net profit", "ebay profit margin"],
    webAppDescription:
      "Free eBay profit calculator showing net profit, margin, ROI, fee breakdown and break-even price after final value, promoted, per-order and store fees plus seller costs.",
    calculator: "profit",
    intro: [
      "A sale price is not a profit. eBay takes its fees from the total sale amount, shipping charged is part of that base, and the postage you pay is a separate cost. Add item cost, packaging and advertising and the margin can look very different from the list price.",
      "Enter the real numbers for one order. The calculator returns net profit, profit per unit, margin, ROI and the price where profit reaches zero, with every fee line explained.",
    ],
    sections: [
      { type: "h2", text: "Profit calculation" },
      {
        type: "formula",
        text: "revenue    = item price × quantity + shipping charged\nfees       = final value fee + per-order fee + promoted ad fee\n             + allocated store subscription + other eBay fees\ncosts      = item cost × quantity + shipping cost + packaging\n             + advertising + other expenses\nnet profit = revenue − fees − costs",
      },
      {
        type: "example",
        title: "Illustrative example — not a current fee quote",
        lines: [
          { label: "Item price + shipping", value: "$55.00" },
          { label: "Final value fee (13.25% example)", value: "−$7.29", tone: "neg" },
          { label: "Per-order fee (example)", value: "−$0.30", tone: "neg" },
          { label: "Promoted ad fee (5% example)", value: "−$2.75", tone: "neg" },
          { label: "Store share (example)", value: "−$1.00", tone: "neg" },
          { label: "Item, shipping & packaging", value: "−$27.00", tone: "neg" },
          { label: "Advertising", value: "−$2.00", tone: "neg" },
          { label: "Estimated net profit", value: "$14.66", tone: "pos" },
        ],
      },
      { type: "h2", text: "Why eBay profit is easy to overestimate" },
      {
        type: "ul",
        items: [
          "**Shipping is in the fee base.** Charging more for shipping raises the final value fee too.",
          "**Promoted Listings applies to attributed sales.** It is not a fixed monthly budget; it scales with the sale.",
          "**Store fees are fixed.** A slow month still carries the subscription.",
          "**Returns and labels cost money.** A return can wipe out the margin on several orders.",
        ],
      },
      { type: "cta", text: "Check the fee-only view or compare with other marketplaces.", href: "/ebay/fee-calculator", label: "Open eBay fee calculator" },
    ],
    faqs: [
      {
        question: "How do I calculate profit on eBay?",
        answer:
          "Start with item price plus shipping charged, subtract final value, per-order, promoted and store fees, then subtract item cost, actual shipping, packaging, advertising and other expenses. The result is net profit before income tax.",
      },
      {
        question: "Does eBay charge fees on shipping?",
        answer:
          "Final value fees are generally calculated on the total sale amount, which can include shipping and handling. The calculator includes shipping charged in the fee base.",
      },
      {
        question: "What is a healthy eBay profit margin?",
        answer:
          "There is no universal number. Many resellers target double-digit margins after all costs, but the right target depends on turnover, returns, capital and the category.",
      },
      {
        question: "Can I compare promoted and non-promoted profit?",
        answer:
          "Yes. Toggle Promoted Listings off and on. The difference in net profit and break-even price shows what the ad rate costs on an attributed sale.",
      },
    ],
    relatedPaths: [
      "/ebay/fee-calculator",
      "/ebay/promoted-listings-calculator",
      "/marketplace-profit-comparison",
    ],
  },
  {
    slug: "promoted-listings-calculator",
    path: "/ebay/promoted-listings-calculator",
    name: "eBay Promoted Listings Calculator",
    title: "eBay Promoted Listings Calculator — Ad Fee & Profit",
    description:
      "See what an eBay Promoted Listings ad rate costs on an attributed sale, how it changes net profit, and the highest ad rate the order can support.",
    keywords: ["ebay promoted listings calculator", "ebay ad fee calculator", "promoted listings profit", "ebay ad rate"],
    webAppDescription:
      "Free eBay Promoted Listings calculator showing ad fee, net profit and break-even ad rate on an attributed sale, with editable fee assumptions.",
    calculator: "profit",
    intro: [
      "Promoted Listings is a percentage of the sale, not a fixed cost per click. That makes it simple to model and easy to underestimate: the ad rate comes out of the same revenue that already pays final value fees, shipping and product cost.",
      "This calculator starts with promotion enabled. Change the ad rate and watch the promoted fee, net profit and effective fee rate move. The break-even price tells you how much room the order has.",
    ],
    sections: [
      { type: "h2", text: "The ad fee is proportional" },
      {
        type: "formula",
        text: "promoted ad fee = ad rate × total sale amount\nnet profit      = revenue − final value fee − per-order fee\n                  − promoted ad fee − store share − seller costs",
        caption: "The ad rate applies to attributed sales, so it scales with price and shipping charged.",
      },
      {
        type: "example",
        title: "Illustrative 5% ad rate on a $55 sale",
        lines: [
          { label: "Total sale amount", value: "$55.00" },
          { label: "Promoted ad fee", value: "−$2.75", tone: "neg" },
          { label: "Final value fee (example)", value: "−$7.29", tone: "neg" },
          { label: "Other fees & costs", value: "−$30.30", tone: "neg" },
          { label: "Net profit", value: "$14.66", tone: "pos" },
        ],
      },
      { type: "h2", text: "Choosing an ad rate" },
      {
        type: "ul",
        items: [
          "**Start from contribution margin.** If the order contributes $15 before ads on a $55 sale, an ad rate above roughly 27% consumes all of it.",
          "**Use actual attributed sales.** Ad rates that look affordable per click can be expensive when attribution is broad.",
          "**Review by category.** Some categories are more competitive; a rate that works for one product may not work for another.",
          "**Do not ignore organic cannibalisation.** If the sale would have happened anyway, the ad fee is pure margin loss.",
        ],
      },
      {
        type: "callout",
        tone: "warn",
        title: "Break-even ad rate",
        text: "The highest sustainable ad rate is the profit before ads divided by the sale amount. The calculator's break-even price helps you see the floor, but the ad-rate ceiling is a separate calculation.",
      },
    ],
    faqs: [
      {
        question: "How is the Promoted Listings fee calculated?",
        answer:
          "eBay applies your chosen ad rate to the sale amount for attributed sales. The calculator multiplies the ad rate by item price × quantity plus shipping charged.",
      },
      {
        question: "Does Promoted Listings charge per click?",
        answer:
          "Promoted Listings is generally an ad-rate percentage charged when a sale is attributed to the promotion, not a pay-per-click model. Confirm the current programme terms in eBay's seller centre.",
      },
      {
        question: "What is the maximum ad rate I should use?",
        answer:
          "The ceiling is the profit before ads divided by the sale amount. Above that, an attributed sale loses money even before other fixed costs.",
      },
      {
        question: "Can I include a store subscription too?",
        answer:
          "Yes. Enter the monthly subscription and the assumed orders per month; the calculator spreads the fixed cost across orders.",
      },
    ],
    relatedPaths: [
      "/ebay/profit-calculator",
      "/ebay/fee-calculator",
      "/marketplace-profit-comparison",
    ],
  },
  {
    slug: "shipping-calculator",
    path: "/ebay/shipping-calculator",
    name: "eBay Shipping Calculator",
    title: "eBay Shipping Calculator — Charged vs Actual Cost",
    description:
      "Compare the shipping you charge on eBay with the postage you actually pay, and see how the difference changes net profit and fees.",
    keywords: ["ebay shipping calculator", "ebay shipping profit", "ebay postage cost", "ebay shipping fees"],
    webAppDescription:
      "Free eBay shipping calculator comparing shipping charged with actual postage, including final value fees and the effect on net profit per order.",
    calculator: "profit",
    intro: [
      "Shipping can be a profit centre or a hidden loss. The buyer's shipping payment increases revenue and the final value fee base; the postage you buy is a separate cost. If you charge less than you pay, every order starts in a hole.",
      "Enter both numbers. The calculator shows the shipping result, the final value fee on the full sale amount and the net profit after all other costs.",
    ],
    sections: [
      { type: "h2", text: "Shipping result vs shipping revenue" },
      {
        type: "formula",
        text: "shipping result = shipping charged − actual postage\nfee base        = item price × quantity + shipping charged\nnet profit      = fee base − eBay fees − item cost − postage\n                  − packaging − advertising − other expenses",
      },
      {
        type: "callout",
        tone: "info",
        title: "Free shipping is not free",
        text: "If you offer free shipping, set shipping charged to zero and enter the real postage as your shipping cost. The profit line will show the true cost instead of hiding it in the item price.",
      },
      { type: "h2", text: "What to include in actual postage" },
      {
        type: "ul",
        items: [
          "**Label cost:** the amount you actually pay the carrier, including any platform discount or surcharge.",
          "**Dimensional weight:** large light parcels can be billed above their physical weight.",
          "**Packaging:** boxes, mailers, tape and filler are separate from postage but part of shipping cost.",
          "**Insurance and signature:** optional services still cost money and are rarely reimbursed.",
          "**Returns:** prepaid return labels can erase the shipping profit on several orders.",
        ],
      },
      { type: "cta", text: "See the full profit picture after all fees and costs.", href: "/ebay/profit-calculator", label: "Open eBay profit calculator" },
    ],
    faqs: [
      {
        question: "Does eBay charge a final value fee on shipping?",
        answer:
          "Final value fees are generally based on the total sale amount, which can include shipping and handling. That is why charging more for shipping also raises the fee.",
      },
      {
        question: "How do I know if I am losing money on shipping?",
        answer:
          "Compare the shipping charged with the actual label cost. If the charged amount is lower, the difference is a loss before any other costs. The calculator reports shipping profit directly in the eBay profit result.",
      },
      {
        question: "Should I offer free shipping?",
        answer:
          "Free shipping can improve conversion, but the postage still has to be covered by the item price. Model both the price and the postage; do not assume the buyer pays for it when the listing says free.",
      },
      {
        question: "Are eBay shipping labels cheaper?",
        answer:
          "eBay labels can include discounts, but the exact cost depends on service, weight, dimensions and destination. Use the amount you actually pay, not a retail counter rate.",
      },
    ],
    relatedPaths: [
      "/ebay/profit-calculator",
      "/ebay/fee-calculator",
      "/marketplace-profit-comparison",
    ],
  },
  {
    slug: "break-even-calculator",
    path: "/ebay/break-even-calculator",
    name: "eBay Break-Even Calculator",
    title: "eBay Break-Even Calculator — Price & Order Volume",
    description:
      "Find the eBay selling price where profit is zero after final value, per-order, promoted and store fees, and estimate orders needed to cover a store subscription.",
    keywords: ["ebay break even calculator", "ebay break even price", "ebay seller break even", "ebay store break even"],
    webAppDescription:
      "Free eBay break-even calculator showing the zero-profit sale price and the order volume needed to cover a store subscription, with editable fee assumptions.",
    calculator: "profit",
    intro: [
      "There are two break-even numbers on eBay: the sale price where one order stops losing money, and the order volume needed to cover a fixed store subscription. The first protects every sale; the second protects the monthly commitment.",
      "The calculator solves the price from your entered fee rates and costs, then estimates break-even orders for the store subscription. Use it before accepting an offer or changing a promoted ad rate.",
    ],
    sections: [
      { type: "h2", text: "Break-even formulas" },
      {
        type: "formula",
        text: "break-even price = (flat fees + seller costs) ÷ (1 − percentage fee rate)\nbreak-even units = store subscription ÷ contribution per order",
        caption: "The percentage rate includes final value fees and any Promoted Listings ad rate.",
      },
      {
        type: "callout",
        tone: "warn",
        title: "Break-even is a floor, not a strategy",
        text: "At break-even, the order contributes nothing for your time or risk. Use the floor to reject bad offers, then price above it for the margin you actually need.",
      },
      { type: "h2", text: "Decisions this supports" },
      {
        type: "ul",
        items: [
          "Whether a best-offer price still clears fees and postage.",
          "How many sales a store subscription needs each month.",
          "Whether a promoted ad rate pushes the sale below the floor.",
          "How a shipping charge change moves the price you cannot go below.",
        ],
      },
      { type: "cta", text: "Find the price that reaches your target margin.", href: "/ebay/pricing-calculator", label: "Open eBay pricing calculator" },
    ],
    faqs: [
      {
        question: "How is eBay break-even price calculated?",
        answer:
          "It solves for the sale price where revenue after percentage fees, flat fees, shipping cost and other seller costs is zero. The store subscription is treated as a fixed cost for the units calculation.",
      },
      {
        question: "Does the break-even price include Promoted Listings?",
        answer:
          "Yes, if promotion is enabled. The percentage fee rate then includes the ad rate, which raises the break-even price.",
      },
      {
        question: "What does break-even units mean?",
        answer:
          "It is the number of orders needed to cover the store subscription at the current contribution per order. If the contribution is zero or negative, no number of orders covers it.",
      },
      {
        question: "Why does a store subscription change the result?",
        answer:
          "The subscription is fixed per month, so a higher subscription raises the number of orders needed to break even. The sale price calculation also includes an allocated share when orders per month are entered.",
      },
    ],
    relatedPaths: [
      "/ebay/profit-calculator",
      "/ebay/pricing-calculator",
      "/marketplace-profit-comparison",
    ],
  },
  {
    slug: "pricing-calculator",
    path: "/ebay/pricing-calculator",
    name: "eBay Pricing Calculator",
    title: "eBay Pricing Calculator — Hit Your Target Margin",
    description:
      "Find the eBay price that reaches your target net margin after final value fees, per-order fees, promoted listings, store subscription, shipping and costs.",
    keywords: ["ebay pricing calculator", "ebay price calculator", "ebay profit margin pricing", "ebay target margin"],
    webAppDescription:
      "Free eBay pricing calculator that solves for the sale price needed to hit a target net margin after eBay fees, shipping, product cost and advertising.",
    calculator: "profit",
    intro: [
      "Cost-plus pricing ignores the fee stack. On eBay, the final value fee and any promoted ad rate are percentages of the sale, so raising the price also raises the fee. Target-margin pricing solves that relationship instead of guessing.",
      "Enter your costs, the fee rates and the margin you want. The calculator returns the item price that reaches it, alongside the current profit and the break-even floor.",
    ],
    sections: [
      { type: "h2", text: "Target-margin formula" },
      {
        type: "formula",
        text: "required revenue = (flat fees + seller costs) ÷ (1 − percentage fee rate − target margin)\nitem price       = (required revenue − shipping charged) ÷ quantity",
        caption: "The denominator must stay positive; very high fee rates plus a high target margin can make the goal impossible.",
      },
      { type: "h2", text: "Why target margin beats markup" },
      {
        type: "ul",
        items: [
          "**Fees scale with price.** A 10% markup does not produce a 10% net margin.",
          "**Fixed costs do not scale.** Packaging and per-order fees stay flat as price rises.",
          "**Shipping complicates the base.** Charged shipping is feeable revenue.",
          "**Promoted rates change the answer.** Include the ad rate if the sale is attributed.",
        ],
      },
      {
        type: "callout",
        tone: "tip",
        title: "Check the recommended price against the market",
        text: "A target-margin price is a business floor, not proof buyers will pay it. Compare with sold listings and consider whether the product still competes at that price.",
      },
    ],
    faqs: [
      {
        question: "How does the eBay pricing calculator work?",
        answer:
          "It solves for the item price where net profit equals your target percentage of revenue, after percentage fees, flat fees, shipping charged and seller costs.",
      },
      {
        question: "Should I include Promoted Listings in the price?",
        answer:
          "If the sale depends on promotion, yes. Enable promotion and enter the ad rate so the solved price accounts for the extra percentage fee.",
      },
      {
        question: "What if no realistic price reaches my target margin?",
        answer:
          "The calculator returns no recommended price when the fee rate plus target margin is at or above 100%, or when costs exceed what the market can support. In that case, reduce costs or reconsider the product.",
      },
      {
        question: "Does the recommended price include shipping?",
        answer:
          "It solves for the item price, with shipping charged treated separately on the revenue side. If you offer free shipping, set shipping charged to zero and include the postage in your costs.",
      },
    ],
    relatedPaths: [
      "/ebay/profit-calculator",
      "/ebay/break-even-calculator",
      "/marketplace-profit-comparison",
    ],
  },
];

export const EBAY_HUB: MarketplaceHubContent = {
  path: "/ebay",
  name: "eBay",
  title: "eBay Seller Fee & Profit Calculators",
  description:
    "Free eBay calculators for final value fees, profit, Promoted Listings, shipping, break-even pricing and target-margin pricing. Editable assumptions and full breakdowns.",
  keywords: ["ebay seller calculators", "ebay fee calculator", "ebay profit calculator", "promoted listings calculator"],
  intro: [
    "eBay pricing is a balance between final value fees, promotion, shipping and the price buyers will pay. The fee rates vary by category and seller level, so a generic percentage can be misleading.",
    "These calculators keep the rates editable and show the fee formulas. Start with profit or fees, then test promotion, shipping and the price needed for your target margin.",
  ],
  sections: [
    { type: "h2", text: "Choose a calculator" },
    {
      type: "ul",
      items: [
        "**Fee calculator:** itemized final value, per-order, promoted and store fees.",
        "**Profit calculator:** net profit after fees, postage, item cost and ads.",
        "**Promoted Listings:** what an ad rate costs on an attributed sale.",
        "**Shipping:** charged versus actual postage and the profit effect.",
        "**Break-even:** the price floor and store-subscription order volume.",
        "**Pricing:** the price that reaches a target margin.",
      ],
    },
    {
      type: "callout",
      tone: "warn",
      title: "Confirm your category rate",
      text: "eBay final value fees and per-order fees depend on category, seller level and marketplace. The defaults are examples; use your seller fee page for the exact figures.",
    },
  ],
  faqs: [
    {
      question: "Are the eBay calculators free?",
      answer: "Yes. They run locally in your browser and save inputs only on your device.",
    },
    {
      question: "Do they include shipping in the fee base?",
      answer:
        "Yes. Shipping charged is included in revenue and in the percentage fee base, matching the usual eBay final value fee convention.",
    },
    {
      question: "Can I model Promoted Listings?",
      answer:
        "Yes. Enable promotion and enter an ad rate. The promoted fee is calculated on the total sale amount.",
    },
  ],
  toolPaths: [
    "/ebay/fee-calculator",
    "/ebay/profit-calculator",
    "/ebay/promoted-listings-calculator",
    "/ebay/shipping-calculator",
    "/ebay/break-even-calculator",
    "/ebay/pricing-calculator",
  ],
};
