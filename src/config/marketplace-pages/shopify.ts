import type { MarketplaceHubContent, MarketplacePageContent } from "./types";

export const SHOPIFY_PAGES: MarketplacePageContent[] = [
  {
    slug: "profit-calculator",
    path: "/shopify/profit-calculator",
    name: "Shopify Profit Calculator",
    title: "Shopify Profit Calculator — Fees, Costs & Net Profit",
    description:
      "Calculate Shopify profit per order after payment processing, subscription allocation, apps, product cost, shipping and advertising. See margin, ROI and break-even price.",
    keywords: ["shopify profit calculator", "shopify profit margin", "shopify seller profit", "shopify fees and profit"],
    webAppDescription:
      "Free Shopify profit calculator showing net profit, margin, ROI, fee breakdown and break-even price after payment processing, subscription, product and shipping costs.",
    calculator: "profit",
    intro: [
      "Shopify profit is not just revenue minus the product. Payment processing takes a percentage and a fixed fee, the subscription is a fixed monthly cost, and apps, shipping and advertising sit on top. The store can look busy while the bank account stays flat.",
      "This calculator allocates the subscription and fixed monthly costs across your assumed order volume, then subtracts processing, product, shipping and ad costs. Every rate is editable for your plan and country.",
    ],
    sections: [
      { type: "h2", text: "How the estimate is built" },
      {
        type: "formula",
        text: "revenue         = selling price × quantity + shipping charged\nprocessing fee  = payment rate × revenue + fixed processing fee\nfixed per order = (subscription + other fixed monthly costs) ÷ monthly orders\nnet profit      = revenue − processing − fixed share − product cost\n                  − shipping − packaging − advertising − other expenses",
        caption: "The subscription is a monthly cost, so the per-order share depends on the order volume you enter.",
      },
      {
        type: "example",
        title: "Illustrative example — not a current fee quote",
        lines: [
          { label: "Order revenue", value: "$40.00" },
          { label: "Payment processing (2.9% + $0.30 example)", value: "−$1.46", tone: "neg" },
          { label: "Subscription share ($39 ÷ 50)", value: "−$0.78", tone: "neg" },
          { label: "Other fixed share ($10 ÷ 50)", value: "−$0.20", tone: "neg" },
          { label: "Product, shipping & packaging", value: "−$20.00", tone: "neg" },
          { label: "Advertising", value: "−$3.00", tone: "neg" },
          { label: "Estimated net profit", value: "$14.56", tone: "pos" },
        ],
      },
      { type: "h2", text: "What changes Shopify profit most" },
      {
        type: "ul",
        items: [
          "**Payment rate:** the percentage dominates at higher order values; the fixed fee dominates on small orders.",
          "**Order volume:** fixed monthly costs hurt more when orders are few.",
          "**Third-party gateways:** using one can add Shopify's transaction fee on top of the gateway's own processing charge.",
          "**Shipping:** free shipping is a cost, not a discount. Include the postage you pay.",
          "**Apps:** recurring app fees are fixed costs that belong in the monthly allocation.",
        ],
      },
      {
        type: "callout",
        tone: "warn",
        title: "Plan and country matter",
        text: "Shopify Payments rates depend on plan and country, and third-party transaction fees differ by plan. The defaults are examples; replace them with your current plan's figures.",
      },
      { type: "cta", text: "Compare the same product across marketplaces.", href: "/marketplace-profit-comparison", label: "Compare marketplaces" },
    ],
    faqs: [
      {
        question: "How do I calculate Shopify profit per order?",
        answer:
          "Add the subscription and other fixed monthly costs, divide by the number of orders you expect, then subtract that share plus payment processing, product cost, shipping, packaging and advertising from order revenue.",
      },
      {
        question: "Does this include the Shopify subscription?",
        answer:
          "Yes, as a per-order allocation. Enter the monthly subscription and the number of orders per month; the calculator spreads the fixed cost across them.",
      },
      {
        question: "What is the difference between Shopify Payments and a third-party gateway?",
        answer:
          "Shopify Payments charges its processing rate. A third-party gateway charges its own rate, and Shopify may also charge an additional transaction fee on the plan. Select the provider and enter both rates.",
      },
      {
        question: "Are the payment rates official?",
        answer:
          "They are editable examples. Shopify's plan pricing and payment help pages are the authoritative source for your country and plan.",
      },
    ],
    relatedPaths: [
      "/shopify/payment-fee-calculator",
      "/shopify/monthly-cost-calculator",
      "/marketplace-profit-comparison",
    ],
  },
  {
    slug: "transaction-fee-calculator",
    path: "/shopify/transaction-fee-calculator",
    name: "Shopify Transaction Fee Calculator",
    title: "Shopify Transaction Fee Calculator — Third-Party Gateway",
    description:
      "Estimate Shopify's third-party transaction fee plus gateway processing on an order. See total payment-related fees and their share of revenue.",
    keywords: ["shopify transaction fee calculator", "shopify third party fee", "shopify gateway fees", "shopify transaction fees"],
    webAppDescription:
      "Free Shopify transaction fee calculator for third-party payment gateways, showing Shopify's additional fee, gateway processing and total payment cost per order.",
    calculator: "profit",
    intro: [
      "Using a payment provider other than Shopify Payments can mean two payment-related charges: what the gateway charges you, and an additional Shopify transaction fee. Both scale with the order, and both are easy to miss when comparing gateways.",
      "Select the third-party gateway option, enter the gateway rate and the Shopify rate for your plan, and the calculator shows both fees plus the effect on net profit.",
    ],
    sections: [
      { type: "h2", text: "Two fees, one order" },
      {
        type: "formula",
        text: "gateway fee   = gateway rate × order revenue + gateway flat fee\nshopify fee   = Shopify third-party rate × order revenue\ntotal payment = gateway fee + Shopify fee",
      },
      {
        type: "callout",
        tone: "info",
        title: "Shopify Payments avoids the extra fee",
        text: "When you use Shopify Payments, the additional third-party transaction fee does not apply. Compare the all-in rate, not just the headline gateway percentage.",
      },
      { type: "h2", text: "When a third-party gateway may still make sense" },
      {
        type: "ul",
        items: [
          "The gateway supports a payment method Shopify Payments does not offer in your country.",
          "The gateway's total rate, including the Shopify fee, is still lower for your volume.",
          "You need a specific subscription, invoicing or multi-currency feature.",
          "Your business already has negotiated processing rates.",
        ],
      },
      { type: "cta", text: "Model the full profit after all costs.", href: "/shopify/profit-calculator", label: "Open Shopify profit calculator" },
    ],
    faqs: [
      {
        question: "What is Shopify's third-party transaction fee?",
        answer:
          "It is an additional percentage Shopify charges when you use a payment provider other than Shopify Payments. The rate depends on your plan and region. Enter the current rate for your account.",
      },
      {
        question: "Does the fee apply to shipping and tax?",
        answer:
          "The exact base can depend on the gateway and Shopify's terms. This calculator applies the rate to order revenue, including shipping charged. Confirm the base in your Shopify statements.",
      },
      {
        question: "Is the gateway fee the same as the Shopify fee?",
        answer:
          "No. The gateway charges for processing the payment; Shopify may charge a separate transaction fee for using that gateway. Both can apply to the same order.",
      },
      {
        question: "How do I compare Shopify Payments with a third-party gateway?",
        answer:
          "Calculate the total payment cost under each option, including any Shopify additional fee, then compare the net profit and effective fee rate. The lower headline rate is not always the lower total.",
      },
    ],
    relatedPaths: [
      "/shopify/payment-fee-calculator",
      "/shopify/profit-calculator",
      "/marketplace-profit-comparison",
    ],
  },
  {
    slug: "payment-fee-calculator",
    path: "/shopify/payment-fee-calculator",
    name: "Shopify Payment Fee Calculator",
    title: "Shopify Payment Fee Calculator — Processing Cost",
    description:
      "Estimate Shopify Payments or third-party processing fees from order revenue, percentage rate and fixed fee. See the effective payment cost and net profit.",
    keywords: ["shopify payment fee calculator", "shopify payments fees", "shopify processing fee", "shopify card fees"],
    webAppDescription:
      "Free Shopify payment fee calculator showing processing percentage, fixed fee and effective cost per order, plus net profit after other costs.",
    calculator: "profit",
    intro: [
      "Payment processing is usually the largest variable fee on a Shopify order. It has two parts: a percentage of the order and a fixed amount. On small orders the fixed fee can dominate; on large orders the percentage does.",
      "Enter your rate and fixed fee, then look at the effective payment cost as a share of revenue. The profit line also includes subscription allocation, product, shipping and advertising.",
    ],
    sections: [
      { type: "h2", text: "Processing fee formula" },
      {
        type: "formula",
        text: "processing fee = percentage rate × order revenue + fixed fee\neffective rate = processing fee ÷ order revenue × 100",
      },
      {
        type: "example",
        title: "Why small orders feel expensive",
        lines: [
          { label: "Order A revenue", value: "$10.00" },
          { label: "Processing at 2.9% + $0.30", value: "−$0.59", tone: "neg" },
          { label: "Effective payment cost", value: "5.9%" },
          { label: "Order B revenue", value: "$100.00" },
          { label: "Processing at 2.9% + $0.30", value: "−$3.20", tone: "neg" },
          { label: "Effective payment cost", value: "3.2%" },
        ],
      },
      { type: "h2", text: "Ways to reduce payment cost" },
      {
        type: "ul",
        items: [
          "Compare the all-in rate for your plan and country, not just the headline percentage.",
          "Avoid splitting one purchase into several small orders where possible.",
          "Check whether a different eligible plan lowers your processing rate enough to justify the subscription.",
          "Do not impose surcharges without checking card-network and local legal rules.",
        ],
      },
      {
        type: "callout",
        tone: "tip",
        title: "Use your statement, not a blog post",
        text: "Payment rates vary by country, plan, card type and payment method. Your Shopify Payments statement shows the effective rate you actually pay.",
      },
    ],
    faqs: [
      {
        question: "How is the Shopify payment fee calculated?",
        answer:
          "It is a percentage of the transaction plus a fixed fee per order. The calculator multiplies your percentage rate by order revenue and adds the fixed fee.",
      },
      {
        question: "Why is the effective fee higher than the advertised rate?",
        answer:
          "The fixed fee is a larger share of a small order. A 2.9% + $0.30 rate on a $10 order is 5.9% effective, not 2.9%.",
      },
      {
        question: "Are Shopify Payments rates the same in every country?",
        answer:
          "No. Rates depend on country and plan, and some payment methods have different pricing. Use the rate for your account.",
      },
      {
        question: "Does this include refunds and chargebacks?",
        answer:
          "No. Refund processing, chargeback fees and disputed amounts are not modelled. Build them into other expenses if they are material for your store.",
      },
    ],
    relatedPaths: [
      "/shopify/transaction-fee-calculator",
      "/shopify/profit-calculator",
      "/marketplace-profit-comparison",
    ],
  },
  {
    slug: "monthly-cost-calculator",
    path: "/shopify/monthly-cost-calculator",
    name: "Shopify Monthly Cost Calculator",
    title: "Shopify Monthly Cost Calculator — Subscription & Fees",
    description:
      "Estimate Shopify monthly costs: plan subscription, apps, payment processing and third-party fees at your order volume and average order value.",
    keywords: ["shopify monthly cost calculator", "shopify cost calculator", "shopify subscription cost", "shopify fees per month"],
    webAppDescription:
      "Free Shopify monthly cost calculator estimating subscription, fixed app costs, payment processing and third-party fees at a chosen order volume and average order value.",
    calculator: "monthly",
    intro: [
      "A Shopify store has costs whether or not it sells. The subscription, apps and domain are fixed; payment processing varies with revenue. Looking only at the plan price hides the larger payment bill.",
      "Enter the fixed monthly costs, the average order value and the number of orders. The calculator returns monthly revenue, payment fees, fixed costs, total cost and the effective cost percentage.",
    ],
    sections: [
      { type: "h2", text: "Monthly cost formula" },
      {
        type: "formula",
        text: "monthly revenue = average order value × orders per month\npayment fees    = payment rate × revenue + fixed fee × orders\ntotal cost      = subscription + other fixed costs + payment fees\n                  + third-party Shopify fees",
      },
      {
        type: "example",
        title: "Illustrative monthly example",
        lines: [
          { label: "Orders per month", value: "50" },
          { label: "Average order value", value: "$40.00" },
          { label: "Monthly revenue", value: "$2,000.00" },
          { label: "Payment fees (example)", value: "−$73.00", tone: "neg" },
          { label: "Subscription + fixed costs", value: "−$49.00", tone: "neg" },
          { label: "Total monthly cost", value: "−$122.00", tone: "neg" },
          { label: "Effective cost", value: "6.1%", tone: "neg" },
        ],
      },
      { type: "h2", text: "What belongs in monthly cost" },
      {
        type: "ul",
        items: [
          "**Plan subscription:** the monthly Shopify plan price.",
          "**Apps:** recurring app charges, not one-time app purchases.",
          "**Domain and email:** hosting, domain renewal and business email.",
          "**Payment processing:** percentage and fixed fees at your order volume.",
          "**Third-party transaction fees:** only when you use a non-Shopify Payments gateway.",
        ],
      },
      {
        type: "callout",
        tone: "warn",
        title: "This is platform cost, not total business cost",
        text: "Product costs, shipping, advertising, labour and tax are separate. Use the profit calculator for per-order economics and this page for the monthly platform layer.",
      },
      { type: "cta", text: "See what each order contributes after all costs.", href: "/shopify/profit-calculator", label: "Open Shopify profit calculator" },
    ],
    faqs: [
      {
        question: "How much does Shopify cost per month?",
        answer:
          "The plan price depends on the plan and billing cycle, and apps and payment fees add to it. This calculator lets you enter the subscription and other fixed costs rather than assuming a current price.",
      },
      {
        question: "Does the monthly cost include payment processing?",
        answer:
          "Yes, at the order volume and average order value you enter. Processing is variable, so the total changes with sales.",
      },
      {
        question: "Should I include one-time app charges?",
        answer:
          "Only recurring charges belong in a monthly cost estimate. If an app has both, include the recurring part and treat the one-time part separately.",
      },
      {
        question: "Why is my effective cost percentage different from my plan price?",
        answer:
          "Because payment fees and apps are included. The effective cost is total monthly platform cost divided by monthly revenue.",
      },
    ],
    relatedPaths: [
      "/shopify/payment-fee-calculator",
      "/shopify/profit-calculator",
      "/marketplace-profit-comparison",
    ],
  },
  {
    slug: "break-even-calculator",
    path: "/shopify/break-even-calculator",
    name: "Shopify Break-Even Calculator",
    title: "Shopify Break-Even Calculator — Price & Orders",
    description:
      "Find the Shopify selling price where profit is zero and the orders needed to cover the subscription, apps and fixed monthly costs.",
    keywords: ["shopify break even calculator", "shopify break even price", "shopify break even orders", "shopify cost break even"],
    webAppDescription:
      "Free Shopify break-even calculator showing the zero-profit order price and the order volume needed to cover subscription and fixed monthly costs.",
    calculator: "profit",
    intro: [
      "Shopify break-even has two layers. The first is the order price where payment fees, shipping and product cost consume all revenue. The second is the number of orders needed to cover the subscription and fixed monthly costs.",
      "This calculator solves both from your entered assumptions. Fixed costs are spread across monthly orders for the per-order view, and the break-even unit estimate shows how many orders clear the fixed commitment.",
    ],
    sections: [
      { type: "h2", text: "Two break-even layers" },
      {
        type: "formula",
        text: "break-even price = (flat fees + seller costs) ÷ (1 − percentage fee rate)\nbreak-even units = (subscription + other fixed monthly costs) ÷ contribution per order",
      },
      {
        type: "callout",
        tone: "info",
        title: "Contribution is after variable costs",
        text: "The contribution per order is revenue minus payment fees, product cost, shipping, packaging and advertising. Fixed monthly costs do not belong in the contribution calculation; they belong in the numerator of break-even units.",
      },
      { type: "h2", text: "Use it before adding fixed costs" },
      {
        type: "ul",
        items: [
          "Test whether a new app subscription pays for itself at current order volume.",
          "Check whether free shipping pushes the order price below the floor.",
          "See how a plan upgrade's higher subscription changes required orders.",
          "Compare the price floor with the price needed for your target margin.",
        ],
      },
      { type: "cta", text: "Solve for the price that reaches your target margin.", href: "/shopify/product-pricing-calculator", label: "Open product pricing calculator" },
    ],
    faqs: [
      {
        question: "How is Shopify break-even price calculated?",
        answer:
          "It solves for the order price where revenue after percentage payment fees, flat fees, product cost, shipping and other variable costs is zero.",
      },
      {
        question: "Does the subscription count as a fixed cost?",
        answer:
          "Yes. It is included in the fixed monthly cost used for break-even units, and spread across orders for the per-order estimate.",
      },
      {
        question: "What if the contribution per order is negative?",
        answer:
          "Then no number of orders covers the fixed costs. The calculator returns no break-even unit estimate, and the priority is to fix the per-order economics first.",
      },
      {
        question: "Are payment fees included in break-even?",
        answer:
          "Yes. The percentage payment rate and fixed processing fee are part of the variable cost structure.",
      },
    ],
    relatedPaths: [
      "/shopify/product-pricing-calculator",
      "/shopify/profit-calculator",
      "/marketplace-profit-comparison",
    ],
  },
  {
    slug: "product-pricing-calculator",
    path: "/shopify/product-pricing-calculator",
    name: "Shopify Product Pricing Calculator",
    title: "Shopify Product Pricing Calculator — Target Margin",
    description:
      "Find the Shopify product price that reaches your target net margin after payment processing, subscription allocation, shipping and product costs.",
    keywords: ["shopify pricing calculator", "shopify product pricing", "shopify target margin", "shopify price calculator"],
    webAppDescription:
      "Free Shopify product pricing calculator solving for the order price needed to hit a target net margin after payment fees, subscription and product costs.",
    calculator: "profit",
    intro: [
      "A Shopify price has to cover payment processing, the subscription share, product cost, shipping, packaging and advertising before it produces a margin. Because processing is a percentage, the price and the fee move together.",
      "Enter the costs, fee rates and target margin. The calculator solves for the order price and shows the break-even floor alongside it, so you can see the range between covering costs and reaching your goal.",
    ],
    sections: [
      { type: "h2", text: "Target-margin formula" },
      {
        type: "formula",
        text: "required revenue = (flat fees + seller costs) ÷\n                   (1 − percentage fee rate − target margin)\nitem price       = (required revenue − shipping charged) ÷ quantity",
        caption: "If the fee rate plus target margin reaches 100%, no price can satisfy the target.",
      },
      { type: "h2", text: "Pricing questions this answers" },
      {
        type: "ul",
        items: [
          "What list price produces a 20% net margin after Shopify Payments?",
          "How much does a plan upgrade's subscription share add to the required price?",
          "What price is needed if I offer free shipping?",
          "How far is my current price above the break-even floor?",
        ],
      },
      {
        type: "callout",
        tone: "tip",
        title: "Round after solving, not before",
        text: "Solve the target price first, then round to a marketable number. Rounding down before accounting for fees can silently give away the margin you wanted.",
      },
    ],
    faqs: [
      {
        question: "How does the Shopify pricing calculator work?",
        answer:
          "It solves for the item price where net profit equals your target percentage of revenue, after percentage payment fees, flat fees, subscription share, shipping and other costs.",
      },
      {
        question: "Does it include the Shopify subscription?",
        answer:
          "Yes. Enter the monthly subscription and monthly orders, and the calculator allocates the fixed cost per order.",
      },
      {
        question: "What if the recommended price is above what buyers will pay?",
        answer:
          "Then the target margin may not be achievable at the current cost structure. Reduce landed cost, shipping or fixed costs, or reconsider the product rather than assuming the market will accept the price.",
      },
      {
        question: "Does it work with a third-party payment gateway?",
        answer:
          "Yes. Select the third-party gateway, enter the gateway rate and the Shopify transaction fee, and the solved price includes both.",
      },
    ],
    relatedPaths: [
      "/shopify/profit-calculator",
      "/shopify/break-even-calculator",
      "/marketplace-profit-comparison",
    ],
  },
];

export const SHOPIFY_HUB: MarketplaceHubContent = {
  path: "/shopify",
  name: "Shopify",
  title: "Shopify Fee & Profit Calculators",
  description:
    "Free Shopify calculators for profit, payment and transaction fees, monthly platform costs, break-even orders and target-margin product pricing.",
  keywords: ["shopify calculators", "shopify profit calculator", "shopify fee calculator", "shopify pricing calculator"],
  intro: [
    "Shopify gives you control over the store, but not over the fee stack. Payment processing, subscriptions, apps and third-party gateways all take a share before your product cost is even counted.",
    "These calculators separate order economics from monthly platform cost. Use profit and pricing for individual products, and the monthly cost calculator for the fixed layer that has to be earned back every month.",
  ],
  sections: [
    { type: "h2", text: "Pick the right view" },
    {
      type: "ul",
      items: [
        "**Profit:** net profit per order after payment, subscription share and costs.",
        "**Payment fee:** processing percentage and fixed fee on an order.",
        "**Transaction fee:** additional Shopify fee when using a third-party gateway.",
        "**Monthly cost:** subscription, apps and payment fees at your volume.",
        "**Break-even:** price floor and orders needed to cover fixed costs.",
        "**Product pricing:** the price that reaches a target net margin.",
      ],
    },
    {
      type: "callout",
      tone: "warn",
      title: "Rates vary by plan and country",
      text: "The defaults are examples. Shopify Payments rates, third-party transaction fees and plan prices depend on your plan, country and account. Confirm them before acting.",
    },
  ],
  faqs: [
    {
      question: "Are these Shopify calculators free?",
      answer: "Yes. They run in your browser and store inputs only on your device.",
    },
    {
      question: "Do they include Shopify Payments and third-party gateways?",
      answer:
        "Yes. You can choose either provider and enter the processing and transaction rates that apply to your account.",
    },
    {
      question: "Do they include product and shipping costs?",
      answer:
        "Yes. Enter product cost, shipping, packaging and advertising to see net profit rather than only platform fees.",
    },
  ],
  toolPaths: [
    "/shopify/profit-calculator",
    "/shopify/payment-fee-calculator",
    "/shopify/transaction-fee-calculator",
    "/shopify/monthly-cost-calculator",
    "/shopify/break-even-calculator",
    "/shopify/product-pricing-calculator",
  ],
};
