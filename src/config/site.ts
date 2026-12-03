/**
 * Global site configuration. The production URL must be provided through
 * NEXT_PUBLIC_SITE_URL so canonical URLs, the sitemap and Open Graph metadata
 * point at the real domain.
 */
export const site = {
  name: "EtsyCalc",
  tagline: "Know Your Real Etsy Profit Before You Sell",
  description:
    "EtsyCalc is a free Etsy calculator suite: profit, fees, pricing, Offsite Ads, break-even, ROAS and more. See your real profit per order before you list — no sign-up.",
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
