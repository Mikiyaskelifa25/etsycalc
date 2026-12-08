/**
 * Registry of every calculator in the suite. Drives navigation, the homepage
 * grid, sitemap, related-tools links and analytics labels — add a calculator
 * here and it appears everywhere.
 */
import {
  BadgePercent,
  CalendarDays,
  Download,
  Megaphone,
  Receipt,
  Scale,
  Scissors,
  Tag,
  Target,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

export interface CalculatorMeta {
  /** URL path segment, e.g. "etsy-fee-calculator". */
  slug: string;
  name: string;
  shortName: string;
  tagline: string;
  icon: LucideIcon;
  popular?: boolean;
}

export const CALCULATORS: CalculatorMeta[] = [
  {
    slug: "etsy-profit-calculator",
    name: "Etsy Profit Calculator",
    shortName: "Profit",
    tagline: "See the real profit of an order after every Etsy fee and expense.",
    icon: TrendingUp,
    popular: true,
  },
  {
    slug: "etsy-fee-calculator",
    name: "Etsy Fee Calculator",
    shortName: "Fees",
    tagline: "Every Etsy fee for your country, itemized and explained.",
    icon: Receipt,
    popular: true,
  },
  {
    slug: "etsy-pricing-calculator",
    name: "Etsy Pricing Calculator",
    shortName: "Pricing",
    tagline: "Find the price that hits your target profit or margin.",
    icon: Tag,
    popular: true,
  },
  {
    slug: "etsy-offsite-ads-calculator",
    name: "Etsy Offsite Ads Calculator",
    shortName: "Offsite Ads",
    tagline: "What the 15% (or 12%) Offsite Ads fee does to an order.",
    icon: Megaphone,
    popular: true,
  },
  {
    slug: "etsy-digital-product-profit-calculator",
    name: "Digital Product Profit Calculator",
    shortName: "Digital Products",
    tagline: "Profit per download, monthly earnings and break-even units.",
    icon: Download,
    popular: true,
  },
  {
    slug: "etsy-break-even-calculator",
    name: "Etsy Break-Even Calculator",
    shortName: "Break-Even",
    tagline: "How many orders you need to recover your startup costs.",
    icon: Scale,
  },
  {
    slug: "etsy-discount-calculator",
    name: "Etsy Discount Calculator",
    shortName: "Discounts",
    tagline: "What a sale price really leaves in your pocket.",
    icon: BadgePercent,
  },
  {
    slug: "etsy-ads-roas-calculator",
    name: "Etsy Ads ROAS Calculator",
    shortName: "Ads ROAS",
    tagline: "Return on ad spend, cost per sale and break-even ROAS.",
    icon: Target,
    popular: true,
  },
  {
    slug: "etsy-monthly-profit-calculator",
    name: "Etsy Monthly Profit Calculator",
    shortName: "Monthly Profit",
    tagline: "Project monthly and yearly earnings from your averages.",
    icon: CalendarDays,
  },
  {
    slug: "etsy-handmade-product-profit-calculator",
    name: "Handmade Product Profit Calculator",
    shortName: "Handmade",
    tagline: "Make sure your price pays your labor fairly — and still profits.",
    icon: Scissors,
  },
];

export function calculatorPath(slug: string): string {
  return `/${slug}`;
}

export function getCalculator(slug: string): CalculatorMeta | undefined {
  return CALCULATORS.find((c) => c.slug === slug);
}

export const POPULAR_CALCULATORS = CALCULATORS.filter((c) => c.popular);

export const NEXUS_TOOL = {
  slug: "sales-tax-nexus",
  name: "US Sales Tax Nexus Checker",
  shortName: "Sales Tax Nexus",
  tagline: "Check economic nexus thresholds by state with a visual US map.",
  href: "/sales-tax-nexus",
} as const;
