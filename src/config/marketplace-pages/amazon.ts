import type { MarketplaceHubContent, MarketplacePageContent } from "./types";

export const AMAZON_PAGES: MarketplacePageContent[] = [
  {
    slug: "fba-profit-calculator",
    path: "/amazon/fba-profit-calculator",
    name: "Amazon FBA Profit Calculator",
    title: "Amazon FBA Profit Calculator — Fees & Net Profit",
    description:
      "Estimate Amazon FBA profit per unit after referral, fulfilment, storage, inbound shipping, product cost and advertising. Editable fee assumptions, break-even price and a full fee breakdown.",
    keywords: ["amazon fba profit calculator", "fba calculator", "amazon fba fees", "amazon profit calculator"],
    webAppDescription:
      "Free Amazon FBA profit calculator that estimates net profit, margin, ROI, break-even price and recommended price from editable referral, fulfilment, storage, inbound and advertising inputs.",
    calculator: "profit",
    intro: [
      "An FBA sale has more moving parts than a referral percentage. Amazon takes a category referral fee, charges a pick-and-pack fee based on size and weight, bills storage by volume and season, and your inbound shipping and advertising sit on top. The number that matters is the one left after all of them.",
      "This calculator keeps each assumption visible and editable. It starts from example values so you can see the structure immediately, then lets you replace every rate with the figure for your category, size tier and region. Break-even and target-margin prices update as you type.",
    ],
    sections: [
      { type: "h2", text: "How the FBA profit estimate works" },
      {
        type: "formula",
        text: "revenue    = selling price × quantity + shipping charged\nfees       = referral % + FBA fulfilment per unit + storage per unit\n             + other Amazon fees\ncosts      = product cost × quantity + inbound shipping + packaging\n             + advertising + other expenses\nnet profit = revenue − fees − costs",
        caption: "Every marketplace fee is an editable assumption; the default values are examples, not an official quote.",
      },
      {
        type: "example",
        title: "Illustrative example — not a current fee quote",
        lines: [
          { label: "Selling price", value: "$29.99" },
          { label: "Referral fee (15% example)", value: "−$4.50", tone: "neg" },
          { label: "FBA fulfilment (example)", value: "−$5.00", tone: "neg" },
          { label: "Storage allocation (example)", value: "−$0.50", tone: "neg" },
          { label: "Product, inbound & packaging", value: "−$9.50", tone: "neg" },
          { label: "Advertising", value: "−$2.00", tone: "neg" },
          { label: "Estimated net profit", value: "$8.49", tone: "pos" },
        ],
      },
      { type: "h2", text: "Which inputs move FBA profit most" },
      {
        type: "ul",
        items: [
          "**Fulfilment fee:** size tier and shipping weight can shift this more than a small price change. Copy the exact fee from Amazon's fee schedule.",
          "**Referral fee:** category-specific, with minimums in some categories. Use your category's rate, not a generic 15%.",
          "**Inbound shipping:** the cost of getting inventory into Amazon is easy to forget and directly reduces profit per unit.",
          "**Storage:** seasonal rates and long-term storage can turn a small monthly charge into a large one for slow sellers.",
          "**Advertising:** use your actual ad spend per order, not the daily budget. Monthly spend ÷ monthly orders is a usable average.",
        ],
      },
      {
        type: "callout",
        tone: "warn",
        title: "Do not treat example defaults as official fees",
        text: "Amazon fees depend on category, dimensions, weight, region, storage season and seller programme. The calculator labels its defaults as examples and links to Amazon's official pages; confirm the exact charge in Seller Central before you price a product.",
      },
      { type: "cta", text: "Compare the same product across Etsy, Amazon, eBay and Shopify.", href: "/marketplace-profit-comparison", label: "Compare marketplaces" },
    ],
    faqs: [
      {
        question: "How do I calculate FBA profit per unit?",
        answer:
          "Take the selling price plus shipping charged, subtract the referral fee, FBA fulfilment fee, storage allocation and any other Amazon fees, then subtract product cost, inbound shipping, packaging, advertising and other expenses. The result is net profit per unit before tax.",
      },
      {
        question: "Does this calculator include Amazon storage fees?",
        answer:
          "Yes. Enter a per-unit storage allocation if you want storage included in the per-order estimate. The separate FBA storage calculator estimates monthly and total storage from units, cubic feet and the rate you enter.",
      },
      {
        question: "What is a good FBA profit margin?",
        answer:
          "There is no universal target. Many sellers aim for a double-digit net margin after all costs, but the right number depends on capital, returns, seasonality and how much risk the product carries. Use your own required margin in the target-margin field.",
      },
      {
        question: "Why does the recommended price look higher than my current price?",
        answer:
          "The recommended price solves for your target net margin after the fees and costs entered. If it is higher than your current price, either the target margin is not being met or one of the fee assumptions is too low.",
      },
      {
        question: "Are the fee rates official?",
        answer:
          "No. The starting values are editable examples prepared for this calculator. Amazon changes fees by category and programme, so the official fee schedule and your Seller Central statement are the authoritative sources.",
      },
    ],
    relatedPaths: [
      "/amazon/amazon-fee-calculator",
      "/amazon/break-even-calculator",
      "/marketplace-profit-comparison",
    ],
  },
  {
    slug: "fbm-profit-calculator",
    path: "/amazon/fbm-profit-calculator",
    name: "Amazon FBM Profit Calculator",
    title: "Amazon FBM Profit Calculator — Seller-Fulfilled Profit",
    description:
      "Calculate Amazon FBM profit after referral fees, your own shipping and packaging, product cost and advertising. See margin, ROI, break-even price and recommended price.",
    keywords: ["amazon fbm profit calculator", "fbm calculator", "seller fulfilled amazon profit", "amazon fbm fees"],
    webAppDescription:
      "Free Amazon FBM profit calculator for seller-fulfilled orders, including referral fees, shipping cost, packaging, product cost, advertising, margin, ROI and break-even price.",
    calculator: "profit",
    intro: [
      "FBM keeps inventory and shipping in your hands. You avoid FBA fulfilment and storage charges, but you pay the carrier, handle packing and absorb returns yourself. The referral fee still applies, and shipping charged to the buyer is still part of the fee base.",
      "Enter what the buyer pays for shipping and what you actually pay the carrier. The difference is your shipping result, and the profit line shows whether the order is worth fulfilling yourself.",
    ],
    sections: [
      { type: "h2", text: "FBM profit formula" },
      {
        type: "formula",
        text: "revenue    = selling price × quantity + shipping charged\nfees       = referral % + other Amazon fees\ncosts      = product cost × quantity + actual shipping\n             + packaging + advertising + other expenses\nnet profit = revenue − fees − costs",
      },
      {
        type: "example",
        title: "Illustrative FBM example",
        lines: [
          { label: "Selling price + shipping", value: "$29.99" },
          { label: "Referral fee (15% example)", value: "−$4.50", tone: "neg" },
          { label: "Actual postage", value: "−$4.50", tone: "neg" },
          { label: "Product & packaging", value: "−$8.50", tone: "neg" },
          { label: "Advertising", value: "−$2.00", tone: "neg" },
          { label: "Estimated net profit", value: "$10.49", tone: "pos" },
        ],
      },
      { type: "h2", text: "FBM costs sellers underestimate" },
      {
        type: "ul",
        items: [
          "**Dimensional weight:** carriers bill by volume when a light parcel is large. Measure the packed box, not the product.",
          "**Free-shipping offers:** if you advertise free shipping, the postage is a cost with no matching shipping revenue.",
          "**Returns and reshipping:** a returned order can consume the profit from several good orders.",
          "**Packaging and labour:** boxes, tape, labels and packing time are real per-order costs.",
        ],
      },
      {
        type: "callout",
        tone: "tip",
        title: "Compare FBM with FBA before choosing",
        text: "Run the same product through both calculators. FBA shifts fulfilment cost into a predictable per-unit fee; FBM can be cheaper for slow or oversized products, but you carry the operational work.",
      },
      { type: "cta", text: "Compare the same product across marketplaces.", href: "/marketplace-profit-comparison", label: "Compare marketplaces" },
    ],
    faqs: [
      {
        question: "What fees apply to Amazon FBM orders?",
        answer:
          "The main Amazon charge is the category referral fee, plus any optional or category-specific fees you enter. You pay the carrier and packaging costs directly instead of paying an FBA fulfilment fee.",
      },
      {
        question: "Is shipping charged to the buyer taxed by Amazon fees?",
        answer:
          "Referral fees are generally calculated on the item price plus shipping and gift wrap. The calculator includes shipping charged in the fee base, matching that convention.",
      },
      {
        question: "Should I include my own labour in FBM profit?",
        answer:
          "The calculator has a general other-expenses field. If you want to account for packing time, enter an average labour cost per order there. Keeping it separate makes the operational cost visible.",
      },
      {
        question: "How is break-even price calculated for FBM?",
        answer:
          "It solves for the item price where revenue minus the percentage referral fee, flat fees, actual shipping and other seller costs equals zero. The shipping you charge is included on the revenue side.",
      },
    ],
    relatedPaths: [
      "/amazon/amazon-fee-calculator",
      "/amazon/fba-profit-calculator",
      "/marketplace-profit-comparison",
    ],
  },
  {
    slug: "amazon-fee-calculator",
    path: "/amazon/amazon-fee-calculator",
    name: "Amazon Fee Calculator",
    title: "Amazon Fee Calculator — Referral, FBA & Storage Fees",
    description:
      "Estimate the Amazon fees on an order: referral commission, FBA fulfilment, storage, inbound and other charges. See total fees as a percentage of revenue with an itemized breakdown.",
    keywords: ["amazon fee calculator", "amazon referral fee calculator", "amazon seller fees", "fba fee calculator"],
    webAppDescription:
      "Free Amazon fee calculator showing referral, FBA fulfilment, storage and other fees per order, with an effective fee percentage and editable assumptions.",
    calculator: "profit",
    intro: [
      "Amazon fees are layered, and the headline referral percentage is only one layer. Fulfilment, storage and optional charges can make the effective fee rate much higher than the category commission alone.",
      "Use this breakdown view to see every fee line, its formula and its share of revenue. Product costs and advertising are still included so the fee total is not mistaken for profit.",
    ],
    sections: [
      { type: "h2", text: "Fees included" },
      {
        type: "table",
        head: ["Fee", "What it depends on", "What to enter"],
        rows: [
          ["Referral fee", "Category, sale price, minimums", "Your category rate and any minimum"],
          ["FBA fulfilment", "Size tier, shipping weight, region", "Exact pick-and-pack fee per unit"],
          ["Storage", "Volume, season, inventory age", "Allocated storage cost per unit"],
          ["Other fees", "Closing, rental or optional services", "Manual amount per order"],
        ],
      },
      { type: "h2", text: "Effective fee rate" },
      {
        type: "p",
        text: "The effective fee rate is total Amazon fees divided by revenue. It is often more useful than the referral rate because it includes fulfilment and storage. Watch it move as you change price, because per-unit fees do not fall when price falls.",
      },
      {
        type: "callout",
        tone: "warn",
        title: "Fee totals are not profit",
        text: "A fee calculator answers \"what does Amazon take?\" A profit calculator answers \"what do I keep?\" This page includes both so you can see product costs and advertising alongside fees.",
      },
      { type: "cta", text: "Go from fee total to net profit per unit.", href: "/amazon/fba-profit-calculator", label: "Open FBA profit calculator" },
    ],
    faqs: [
      {
        question: "How is the Amazon referral fee calculated?",
        answer:
          "It is a percentage of the item price plus shipping and gift wrap, set by category, with minimums in some categories. The calculator multiplies your entered rate by the fee base and applies your entered minimum.",
      },
      {
        question: "Why is my effective Amazon fee higher than the referral rate?",
        answer:
          "Because FBA fulfilment and storage are added on top. On lower-priced items, fixed fulfilment costs can make the effective percentage much higher than the referral percentage.",
      },
      {
        question: "Does this include taxes?",
        answer:
          "No. Marketplace tax collection and income tax are outside this estimate. The calculator models seller fees and business costs only.",
      },
      {
        question: "Can I use it for FBM?",
        answer:
          "Yes. Switch the fulfilment method to FBM and the FBA fulfilment and storage lines drop out, leaving referral and any other Amazon fees plus your actual shipping cost.",
      },
    ],
    relatedPaths: [
      "/amazon/fba-profit-calculator",
      "/amazon/storage-fee-calculator",
      "/marketplace-profit-comparison",
    ],
  },
  {
    slug: "acos-calculator",
    path: "/amazon/acos-calculator",
    name: "Amazon ACoS Calculator",
    title: "Amazon ACoS Calculator — Break-Even Ad Spend",
    description:
      "Calculate Amazon ACoS, ROAS, break-even ACoS and ad profit from ad spend, attributed sales and profit before ads. See whether a campaign is above or within break-even.",
    keywords: ["amazon acos calculator", "acos formula", "amazon ppc calculator", "break even acos"],
    webAppDescription:
      "Free Amazon ACoS calculator comparing advertising cost of sale with break-even ACoS and ROAS, using ad spend, attributed sales and profit before ads.",
    calculator: "acos",
    intro: [
      "ACoS measures ad spend as a share of attributed sales. It only tells you whether advertising is working when you compare it with the margin the advertised product earns before ads. A 15% ACoS can be healthy on a 40% margin and destructive on a 10% margin.",
      "Enter the ad spend, the sales Amazon attributes to those ads, and the profit before ad spend for the same period. The calculator shows ACoS, break-even ACoS, ROAS and whether the campaign is above or within break-even.",
    ],
    sections: [
      { type: "h2", text: "ACoS and break-even ACoS" },
      {
        type: "formula",
        text: "ACoS           = ad spend ÷ attributed sales × 100\nbreak-even ACoS = profit before ads ÷ attributed sales × 100\nROAS           = attributed sales ÷ ad spend\nad profit      = profit before ads − ad spend",
      },
      {
        type: "example",
        title: "Example — 12.5% ACoS against a 20% break-even",
        lines: [
          { label: "Ad spend", value: "$50.00" },
          { label: "Attributed sales", value: "$400.00" },
          { label: "Profit before ads", value: "$80.00" },
          { label: "ACoS", value: "12.5%", tone: "pos" },
          { label: "Break-even ACoS", value: "20.0%" },
          { label: "ROAS", value: "8.0×", tone: "pos" },
          { label: "Ad profit", value: "$30.00", tone: "pos" },
        ],
      },
      { type: "h2", text: "When a higher ACoS can still be right" },
      {
        type: "ul",
        items: [
          "**Launch:** you may accept a near-break-even ACoS to build reviews and rank, as long as the cash cost is planned.",
          "**Repeat customers:** if the product reliably reorders, first-order ACoS understates lifetime value.",
          "**Inventory clearance:** recovering cash from slow stock can justify a lower margin.",
          "**Brand defence:** protecting organic sales may be worth a campaign that is not the most profitable line.",
        ],
      },
      {
        type: "callout",
        tone: "info",
        title: "Use the same period for every input",
        text: "Mixing monthly ad spend with quarterly sales makes ACoS meaningless. Keep ad spend, attributed sales and profit before ads on the same date range.",
      },
    ],
    faqs: [
      {
        question: "What is the ACoS formula?",
        answer: "ACoS is ad spend divided by attributed sales, multiplied by 100. A $50 spend on $400 of attributed sales is 12.5% ACoS.",
      },
      {
        question: "What is break-even ACoS?",
        answer:
          "Break-even ACoS is the ACoS at which ad profit is zero. It equals profit before ads divided by attributed sales. If your ACoS is above that, the ads are consuming more than the product's pre-ad profit.",
      },
      {
        question: "Is lower ACoS always better?",
        answer:
          "Not necessarily. Very low ACoS can mean limited reach. The right target balances profit per order, total profit and strategic goals such as launch or clearance.",
      },
      {
        question: "Does the calculator include Amazon fees?",
        answer:
          "Indirectly. Enter profit before ads after Amazon fees and product costs. The calculator does not rebuild the fee stack; use the FBA profit calculator for that.",
      },
      {
        question: "What is a good ROAS?",
        answer:
          "ROAS is the inverse of ACoS. A 4× ROAS is 25% ACoS. Whether that is good depends on your margin, so compare it with the break-even shown.",
      },
    ],
    relatedPaths: [
      "/amazon/fba-profit-calculator",
      "/amazon/amazon-fee-calculator",
      "/marketplace-profit-comparison",
    ],
  },
  {
    slug: "storage-fee-calculator",
    path: "/amazon/storage-fee-calculator",
    name: "Amazon FBA Storage Fee Calculator",
    title: "Amazon FBA Storage Fee Calculator — Monthly & Total",
    description:
      "Estimate FBA storage fees from units, cubic feet per unit, rate per cubic foot and months in storage. See monthly, total and per-unit storage cost.",
    keywords: ["amazon storage fee calculator", "fba storage calculator", "amazon storage cost", "cubic feet storage fee"],
    webAppDescription:
      "Free Amazon FBA storage fee calculator estimating monthly and total storage cost from inventory units, cubic feet, monthly rate and time in storage.",
    calculator: "storage",
    intro: [
      "Storage looks small per unit until slow inventory sits through a rate change. The fee depends on the space your inventory occupies, the season, and how long it stays. Measuring volume accurately is the part sellers most often skip.",
      "Enter units, cubic feet per unit, the monthly rate per cubic foot and the number of months. The calculator returns monthly cost, total cost and a per-unit monthly allocation you can carry into the FBA profit calculator.",
    ],
    sections: [
      { type: "h2", text: "Measure the packaged unit, not the product" },
      {
        type: "formula",
        text: "cubic feet per unit = length × width × height (inches) ÷ 1,728\nmonthly fee        = units × cubic feet per unit × rate per cubic foot\ntotal fee          = monthly fee × months",
      },
      {
        type: "example",
        title: "Illustrative storage example",
        lines: [
          { label: "Units", value: "100" },
          { label: "Cubic feet per unit", value: "0.20 ft³" },
          { label: "Rate per cubic foot / month", value: "$0.75" },
          { label: "Monthly storage fee", value: "$15.00" },
          { label: "Three-month total", value: "$45.00" },
          { label: "Per-unit monthly allocation", value: "$0.15" },
        ],
      },
      { type: "h2", text: "Why storage estimates drift" },
      {
        type: "ul",
        items: [
          "**Seasonal rates:** storage can cost more in peak months. Use the rate for the months your inventory will actually sit.",
          "**Dimensions:** Amazon may use its own measurement and apply a minimum size tier. Check the cubiscan dimensions in Seller Central.",
          "**Age surcharges:** long-term storage can add substantial cost to inventory that does not sell.",
          "**Removals and disposal:** getting slow stock out also costs money; this calculator does not include removal fees.",
        ],
      },
      {
        type: "callout",
        tone: "tip",
        title: "Carry the per-unit number into pricing",
        text: "A storage cost of $0.15 per unit per month is easy to ignore on one unit and hard to ignore across a year of inventory. Add it to the FBA profit calculator as a per-unit storage allocation.",
      },
    ],
    faqs: [
      {
        question: "How do I calculate cubic feet for FBA storage?",
        answer:
          "Measure the packaged unit in inches, multiply length × width × height, then divide by 1,728. For example, 10 × 8 × 4 inches is 320 cubic inches, or about 0.185 cubic feet.",
      },
      {
        question: "Does this use Amazon's current storage rates?",
        answer:
          "No. You enter the rate. Amazon storage rates vary by year, season and size tier; the official storage fee page is the source to check.",
      },
      {
        question: "Are long-term storage fees included?",
        answer:
          "Only if you build them into the monthly rate. The calculator models a single rate per cubic foot per month and does not automatically add age-based surcharges.",
      },
      {
        question: "Should I use average inventory or units received?",
        answer:
          "Use the number of units Amazon is likely to hold. Average inventory over the period is usually more realistic than the quantity at one point in time.",
      },
    ],
    relatedPaths: [
      "/amazon/fba-profit-calculator",
      "/amazon/amazon-fee-calculator",
      "/marketplace-profit-comparison",
    ],
  },
  {
    slug: "break-even-calculator",
    path: "/amazon/break-even-calculator",
    name: "Amazon Break-Even Calculator",
    title: "Amazon Break-Even Calculator — Price & Units",
    description:
      "Find the Amazon selling price where net profit is zero and estimate how many orders cover fixed monthly costs. Includes referral, FBA fulfilment, storage and seller costs.",
    keywords: ["amazon break even calculator", "amazon break even price", "fba break even", "amazon seller break even"],
    webAppDescription:
      "Free Amazon break-even calculator showing the zero-profit selling price and the order volume needed to cover fixed monthly costs, with editable fee assumptions.",
    calculator: "profit",
    intro: [
      "Break-even is not one number. There is a break-even price for a single order at your current costs, and a break-even order count for fixed monthly costs such as software, storage or a virtual assistant. Both matter, and they answer different questions.",
      "This page shows the zero-profit price from your entered fee rates and costs, plus the number of orders needed to cover a fixed monthly cost. Use it before a discount, a price change or a new expense commitment.",
    ],
    sections: [
      { type: "h2", text: "Two break-even questions" },
      {
        type: "ul",
        items: [
          "**Price break-even:** at what selling price does a single order make exactly zero profit after fees and variable costs?",
          "**Volume break-even:** how many orders at the current profit per order cover a fixed monthly cost?",
        ],
      },
      {
        type: "formula",
        text: "break-even price = (flat fees + seller costs) ÷ (1 − percentage fee rate)\nbreak-even units = fixed monthly cost ÷ contribution per order",
        caption: "Percentage fees make the price calculation a division, not a simple addition.",
      },
      {
        type: "callout",
        tone: "warn",
        title: "A break-even price is not a target price",
        text: "At break-even you work for free and absorb risk without reward. Treat it as a floor, not a goal. Add your required margin after you find the floor.",
      },
      { type: "h2", text: "Use it for decisions" },
      {
        type: "ul",
        items: [
          "Check whether a discount still clears the floor after referral fees.",
          "Decide how many units a new monthly tool or storage commitment requires.",
          "See how a fee change moves the price you cannot go below.",
          "Compare FBA and FBM break-even prices for the same product.",
        ],
      },
      { type: "cta", text: "Compare the break-even price with the price that hits your target margin.", href: "/amazon/fba-profit-calculator", label: "Open FBA profit calculator" },
    ],
    faqs: [
      {
        question: "How is the Amazon break-even price calculated?",
        answer:
          "It solves for the price where revenue after percentage fees, flat fees and seller costs is exactly zero. The calculator uses your editable referral and fulfilment assumptions, so the result is only as accurate as those inputs.",
      },
      {
        question: "What is break-even units?",
        answer:
          "It is the number of orders needed to cover a fixed monthly cost at the current profit per order. Enter a fixed monthly cost to see it; if it is zero, the calculator reports zero units.",
      },
      {
        question: "Does break-even include advertising?",
        answer:
          "Yes, if you enter advertising as a per-order cost. Higher ad spend raises the break-even price and reduces the contribution per order.",
      },
      {
        question: "Why is my break-even price higher than expected?",
        answer:
          "Common causes are a low entered selling price, a high fulfilment fee, shipping you pay but do not charge, or a referral minimum. Check each fee line in the breakdown.",
      },
    ],
    relatedPaths: [
      "/amazon/fba-profit-calculator",
      "/amazon/amazon-fee-calculator",
      "/marketplace-profit-comparison",
    ],
  },
];

export const AMAZON_HUB: MarketplaceHubContent = {
  path: "/amazon",
  name: "Amazon",
  title: "Amazon Seller Fee & Profit Calculators",
  description:
    "Free Amazon calculators for FBA and FBM profit, referral and fulfilment fees, ACoS, storage costs and break-even pricing. Every fee assumption is editable and sourced.",
  keywords: ["amazon seller calculators", "amazon profit calculator", "fba calculator", "amazon fee calculator"],
  intro: [
    "Amazon selling is a fee stack plus a logistics decision. FBA changes your cost structure; FBM changes your workload. Neither is automatically more profitable, and the answer depends on the product, price and category.",
    "These calculators use the same engine and the same visible assumptions. Start with profit, check the fee breakdown, then test break-even and advertising. Every rate is editable because Amazon's fees depend on details a generic table cannot know.",
  ],
  sections: [
    { type: "h2", text: "Start with the right question" },
    {
      type: "ul",
      items: [
        "**What do I keep?** Use the FBA or FBM profit calculator.",
        "**What does Amazon take?** Use the fee calculator for an itemized breakdown.",
        "**Is advertising working?** Compare ACoS with break-even ACoS.",
        "**What does inventory space cost?** Use the storage calculator.",
        "**What is my floor?** Use the break-even calculator.",
      ],
    },
    {
      type: "callout",
      tone: "warn",
      title: "Example values are not fee quotes",
      text: "The starting rates are examples. Amazon fees vary by category, size, weight, region, season and programme. Replace them with the figures from the official fee pages and your Seller Central statement.",
    },
  ],
  faqs: [
    {
      question: "Are these Amazon calculators free?",
      answer: "Yes. They run in your browser with no account, and your inputs stay on your device.",
    },
    {
      question: "Do the calculators use official Amazon fees?",
      answer:
        "They use editable example defaults, not a live fee feed. Official fee pages and your Seller Central charges are the authoritative source.",
    },
    {
      question: "Can I use them for any Amazon marketplace?",
      answer:
        "Yes. Choose the region for currency and starting assumptions, then replace the rates with your marketplace and category figures.",
    },
  ],
  toolPaths: [
    "/amazon/fba-profit-calculator",
    "/amazon/fbm-profit-calculator",
    "/amazon/amazon-fee-calculator",
    "/amazon/acos-calculator",
    "/amazon/storage-fee-calculator",
    "/amazon/break-even-calculator",
  ],
};
