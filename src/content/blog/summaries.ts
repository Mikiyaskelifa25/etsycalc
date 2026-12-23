/**
 * Lightweight article index for client components (header navigation).
 *
 * Importing the full `ARTICLES` registry into a client component ships every
 * guide's body, FAQs and sources to the browser. This module carries only the
 * fields the navigation needs. A unit test keeps it in sync with `ARTICLES`.
 */
export interface ArticleSummary {
  slug: string;
  title: string;
}

export const ARTICLE_SUMMARIES: ArticleSummary[] = [
  { slug: "how-to-calculate-your-real-profit-on-etsy", title: "How to Calculate Your Real Profit on Etsy" },
  { slug: "how-much-does-etsy-take-from-a-10-sale", title: "How Much Does Etsy Take From a $10 Sale?" },
  { slug: "how-to-calculate-etsy-profit-margins", title: "How to Calculate Etsy Profit Margins (Gross, Net & Real)" },
  { slug: "etsy-fees-explained-for-beginners", title: "Etsy Fees Explained for Beginners (Every Fee, Plain English)" },
  { slug: "how-to-price-digital-products-on-etsy", title: "How to Price Digital Products on Etsy" },
  { slug: "how-to-price-handmade-products-on-etsy", title: "How to Price Handmade Products on Etsy (Without Underselling Yourself)" },
  { slug: "how-much-should-you-charge-for-shipping-on-etsy", title: "How Much Should You Charge for Shipping on Etsy?" },
  { slug: "how-etsy-offsite-ads-affect-your-profit", title: "How Etsy Offsite Ads Affect Your Profit (And Can You Opt Out?)" },
  { slug: "how-to-calculate-break-even-sales-for-your-etsy-shop", title: "How to Calculate Break-Even Sales for Your Etsy Shop" },
  { slug: "how-to-calculate-etsy-advertising-roas", title: "How to Calculate Etsy Advertising ROAS (And Judge It Honestly)" },
  { slug: "how-to-calculate-amazon-fba-profit", title: "How to Calculate Amazon FBA Profit (With a Worked $30 Order)" },
  { slug: "amazon-acos-explained-with-break-even-math", title: "Amazon ACoS Explained: Break-Even ACoS, TACoS and Ad Profit" },
  { slug: "amazon-fba-vs-fbm-how-to-choose", title: "Amazon FBA vs FBM: How to Decide With Real Numbers" },
  { slug: "how-to-calculate-shopify-profit-per-order", title: "How to Calculate Shopify Profit Per Order (With a Worked $50 Order)" },
  { slug: "shopify-transaction-fees-vs-payment-fees", title: "Shopify Transaction Fees vs Payment Fees: What's the Difference?" },
  { slug: "shopify-break-even-orders-and-monthly-costs", title: "Shopify Break-Even: How Many Orders Cover Your Monthly Costs?" },
];
