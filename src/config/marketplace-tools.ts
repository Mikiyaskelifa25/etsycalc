import {
  Calculator,
  CalendarDays,
  CreditCard,
  Megaphone,
  Package,
  Receipt,
  Scale,
  Store,
  Tag,
  Target,
  TrendingUp,
  Truck,
  Warehouse,
  type LucideIcon,
} from "lucide-react";
import type { MarketplaceId } from "@/types/marketplace";

export interface MarketplaceTool {
  slug: string;
  path: string;
  name: string;
  shortName: string;
  tagline: string;
  marketplace: Exclude<MarketplaceId, "etsy">;
  phase: string;
  icon: LucideIcon;
}

export interface MarketplaceHub {
  id: Exclude<MarketplaceId, "etsy">;
  path: string;
  name: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

export const MARKETPLACE_HUBS: MarketplaceHub[] = [
  {
    id: "amazon",
    path: "/amazon",
    name: "Amazon",
    title: "Amazon Seller Fee & Profit Calculators",
    description:
      "Estimate FBA and FBM profit, referral and fulfilment fees, ACoS, storage costs and break-even prices with editable assumptions.",
    icon: Package,
  },
  {
    id: "ebay",
    path: "/ebay",
    name: "eBay",
    title: "eBay Seller Fee & Profit Calculators",
    description:
      "Work out final value fees, promoted listing costs, shipping profit, break-even prices and the price that hits your target margin.",
    icon: Store,
  },
  {
    id: "shopify",
    path: "/shopify",
    name: "Shopify",
    title: "Shopify Fee & Profit Calculators",
    description:
      "Calculate Shopify profit, payment and transaction fees, monthly platform costs, break-even orders and product pricing.",
    icon: CreditCard,
  },
];

export const MARKETPLACE_TOOLS: MarketplaceTool[] = [
  {
    slug: "amazon/fba-profit-calculator",
    path: "/amazon/fba-profit-calculator",
    name: "Amazon FBA Profit Calculator",
    shortName: "FBA Profit",
    tagline: "Net profit after referral, fulfilment, storage, inbound shipping and ads.",
    marketplace: "amazon",
    phase: "fba-profit",
    icon: TrendingUp,
  },
  {
    slug: "amazon/fbm-profit-calculator",
    path: "/amazon/fbm-profit-calculator",
    name: "Amazon FBM Profit Calculator",
    shortName: "FBM Profit",
    tagline: "Profit when you fulfil orders yourself, including your postage.",
    marketplace: "amazon",
    phase: "fbm-profit",
    icon: Truck,
  },
  {
    slug: "amazon/amazon-fee-calculator",
    path: "/amazon/amazon-fee-calculator",
    name: "Amazon Fee Calculator",
    shortName: "Amazon Fees",
    tagline: "Referral, fulfilment, storage and other fees for one order.",
    marketplace: "amazon",
    phase: "fee-calculator",
    icon: Receipt,
  },
  {
    slug: "amazon/acos-calculator",
    path: "/amazon/acos-calculator",
    name: "Amazon ACoS Calculator",
    shortName: "ACoS",
    tagline: "Compare ACoS with your break-even ad margin and see ad profit.",
    marketplace: "amazon",
    phase: "acos",
    icon: Target,
  },
  {
    slug: "amazon/storage-fee-calculator",
    path: "/amazon/storage-fee-calculator",
    name: "Amazon FBA Storage Fee Calculator",
    shortName: "Storage Fees",
    tagline: "Monthly and total storage cost from units, volume and rate.",
    marketplace: "amazon",
    phase: "storage",
    icon: Warehouse,
  },
  {
    slug: "amazon/break-even-calculator",
    path: "/amazon/break-even-calculator",
    name: "Amazon Break-Even Calculator",
    shortName: "Amazon Break-Even",
    tagline: "The price and order volume where Amazon stops losing you money.",
    marketplace: "amazon",
    phase: "break-even",
    icon: Scale,
  },
  {
    slug: "ebay/fee-calculator",
    path: "/ebay/fee-calculator",
    name: "eBay Fee Calculator",
    shortName: "eBay Fees",
    tagline: "Final value, per-order, promoted and store fees in one place.",
    marketplace: "ebay",
    phase: "fee",
    icon: Receipt,
  },
  {
    slug: "ebay/profit-calculator",
    path: "/ebay/profit-calculator",
    name: "eBay Profit Calculator",
    shortName: "eBay Profit",
    tagline: "Net profit per order after eBay fees, postage and product costs.",
    marketplace: "ebay",
    phase: "profit",
    icon: TrendingUp,
  },
  {
    slug: "ebay/promoted-listings-calculator",
    path: "/ebay/promoted-listings-calculator",
    name: "eBay Promoted Listings Calculator",
    shortName: "Promoted Listings",
    tagline: "See what an ad rate really costs on an attributed sale.",
    marketplace: "ebay",
    phase: "promoted-listings",
    icon: Megaphone,
  },
  {
    slug: "ebay/shipping-calculator",
    path: "/ebay/shipping-calculator",
    name: "eBay Shipping Calculator",
    shortName: "eBay Shipping",
    tagline: "Check whether the shipping you charge covers what you pay.",
    marketplace: "ebay",
    phase: "shipping",
    icon: Truck,
  },
  {
    slug: "ebay/break-even-calculator",
    path: "/ebay/break-even-calculator",
    name: "eBay Break-Even Calculator",
    shortName: "eBay Break-Even",
    tagline: "Find the sale price and order count that cover your costs.",
    marketplace: "ebay",
    phase: "break-even",
    icon: Scale,
  },
  {
    slug: "ebay/pricing-calculator",
    path: "/ebay/pricing-calculator",
    name: "eBay Pricing Calculator",
    shortName: "eBay Pricing",
    tagline: "Price for a target margin after fees, ads and shipping.",
    marketplace: "ebay",
    phase: "pricing",
    icon: Tag,
  },
  {
    slug: "shopify/profit-calculator",
    path: "/shopify/profit-calculator",
    name: "Shopify Profit Calculator",
    shortName: "Shopify Profit",
    tagline: "Profit per order after payments, subscription, apps and costs.",
    marketplace: "shopify",
    phase: "profit",
    icon: TrendingUp,
  },
  {
    slug: "shopify/transaction-fee-calculator",
    path: "/shopify/transaction-fee-calculator",
    name: "Shopify Transaction Fee Calculator",
    shortName: "Transaction Fees",
    tagline: "Shopify's third-party payment fee plus gateway processing cost.",
    marketplace: "shopify",
    phase: "transaction-fee",
    icon: Receipt,
  },
  {
    slug: "shopify/payment-fee-calculator",
    path: "/shopify/payment-fee-calculator",
    name: "Shopify Payment Fee Calculator",
    shortName: "Payment Fees",
    tagline: "Card processing percentage and fixed fee on an order.",
    marketplace: "shopify",
    phase: "payment-fee",
    icon: CreditCard,
  },
  {
    slug: "shopify/monthly-cost-calculator",
    path: "/shopify/monthly-cost-calculator",
    name: "Shopify Monthly Cost Calculator",
    shortName: "Monthly Cost",
    tagline: "Subscription, apps and payment fees at your order volume.",
    marketplace: "shopify",
    phase: "monthly",
    icon: CalendarDays,
  },
  {
    slug: "shopify/break-even-calculator",
    path: "/shopify/break-even-calculator",
    name: "Shopify Break-Even Calculator",
    shortName: "Shopify Break-Even",
    tagline: "Price and order volume needed to cover platform costs.",
    marketplace: "shopify",
    phase: "break-even",
    icon: Scale,
  },
  {
    slug: "shopify/product-pricing-calculator",
    path: "/shopify/product-pricing-calculator",
    name: "Shopify Product Pricing Calculator",
    shortName: "Product Pricing",
    tagline: "Find a price that leaves the margin you want after fees.",
    marketplace: "shopify",
    phase: "product-pricing",
    icon: Tag,
  },
  {
    slug: "marketplace-profit-comparison",
    path: "/marketplace-profit-comparison",
    name: "Marketplace Profit Comparison",
    shortName: "Compare Marketplaces",
    tagline: "Compare Etsy, Amazon, eBay and Shopify profit for the same product.",
    marketplace: "amazon",
    phase: "comparison",
    icon: Calculator,
  },
];

export function toolsForMarketplace(id: MarketplaceId): MarketplaceTool[] {
  return MARKETPLACE_TOOLS.filter((tool) => tool.marketplace === id);
}

export function getMarketplaceTool(slug: string): MarketplaceTool | undefined {
  return MARKETPLACE_TOOLS.find((tool) => tool.slug === slug || tool.path === `/${slug}`);
}

export function getMarketplaceToolsByPaths(paths: string[]): MarketplaceTool[] {
  return paths
    .map((path) => MARKETPLACE_TOOLS.find((tool) => tool.path === path))
    .filter((tool): tool is MarketplaceTool => tool !== undefined);
}
