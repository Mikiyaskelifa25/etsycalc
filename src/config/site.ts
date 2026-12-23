/**
 * Global site configuration. The production URL must be provided through
 * NEXT_PUBLIC_SITE_URL so canonical URLs, the sitemap and Open Graph metadata
 * point at the real domain.
 */
export const site = {
  name: "EtsyCalc",
  tagline: "Calculate Better. Sell Smarter. Grow Profitably.",
  description:
    "EtsyCalc is a free seller business toolkit: Etsy profit and fee calculators plus Amazon, eBay and Shopify profit tools, marketplace comparison and a US sales tax nexus checker. Know your real selling profit — no sign-up.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://etsycalc.com").replace(/\/$/, ""),
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "hello@etsycalc.com",
  locale: "en_US",
} as const;

export const mainNav = [
  { label: "Home", href: "/" },
  { label: "Calculators", href: "/#calculators", children: "calculators" as const },
  { label: "Guides", href: "/blog", children: "guides" as const },
  { label: "About", href: "/about" },
] as const;

export const legalLinks = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms of Use", href: "/terms" },
  { label: "Affiliate Disclosure", href: "/affiliate-disclosure" },
] as const;
