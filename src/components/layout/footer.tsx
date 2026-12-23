import { ARTICLES } from "@/content/blog";
import { CALCULATORS, calculatorPath } from "@/config/calculators";
import { legalLinks, site } from "@/config/site";
import { ETSY_FEES_LAST_VERIFIED, ETSY_FEES_VERSION } from "@/config/etsy-fees";
import { MARKETPLACE_DEFAULTS_PREPARED } from "@/config/marketplace-fees";
import { MARKETPLACE_HUBS } from "@/config/marketplace-tools";
import Link from "next/link";

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="no-print border-t border-line bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <p className="text-base font-bold text-ink">EtsyCalc</p>
            <p className="text-sm leading-relaxed text-ink-soft">
              Free seller calculators for Etsy, Amazon, eBay and Shopify. See your real profit after marketplace fees,
              costs, shipping and ads — no account needed, and your numbers stay in your browser.
            </p>
          </div>
          <nav aria-label="Footer calculators">
            <p className="text-sm font-semibold text-ink">Calculators</p>
            <ul className="mt-3 space-y-2">
              {CALCULATORS.map((item) => (
                <li key={item.slug}>
                  <Link href={calculatorPath(item.slug)} className="text-sm text-ink-soft transition-colors hover:text-brand">
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Footer seller tools">
            <p className="text-sm font-semibold text-ink">Seller tools</p>
            <ul className="mt-3 space-y-2">
              <li><Link href="/dashboard" className="text-sm text-ink-soft transition-colors hover:text-brand">Seller Dashboard</Link></li>
              <li><Link href="/sales-tax-nexus" className="text-sm text-ink-soft transition-colors hover:text-brand">US Sales Tax Nexus Checker</Link></li>
              <li><Link href="/resources" className="text-sm text-ink-soft transition-colors hover:text-brand">Seller Resources</Link></li>
            </ul>
            <p className="mt-5 text-sm font-semibold text-ink">Marketplaces</p>
            <ul className="mt-3 space-y-2">
              {MARKETPLACE_HUBS.map((hub) => (
                <li key={hub.id}>
                  <Link href={hub.path} className="text-sm text-ink-soft transition-colors hover:text-brand">
                    {hub.name} calculators
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/marketplace-profit-comparison" className="text-sm text-ink-soft transition-colors hover:text-brand">
                  Marketplace profit comparison
                </Link>
              </li>
            </ul>
          </nav>
          <nav aria-label="Footer guides">
            <p className="text-sm font-semibold text-ink">Guides</p>
            <ul className="mt-3 space-y-2">
              {ARTICLES.slice(0, 6).map((article) => (
                <li key={article.slug}>
                  <Link href={`/blog/${article.slug}`} className="text-sm text-ink-soft transition-colors hover:text-brand">
                    {article.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/blog" className="text-sm font-medium text-brand transition-colors hover:text-brand-strong">
                  All guides →
                </Link>
              </li>
            </ul>
          </nav>
          <nav aria-label="Footer company and legal">
            <p className="text-sm font-semibold text-ink">Company</p>
            <ul className="mt-3 space-y-2">
              <li>
                <Link href="/about" className="text-sm text-ink-soft transition-colors hover:text-brand">
                  About
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-sm text-ink-soft transition-colors hover:text-brand">
                  Contact
                </Link>
              </li>
            </ul>
            <p className="mt-5 text-sm font-semibold text-ink">Legal</p>
            <ul className="mt-3 space-y-2">
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-ink-soft transition-colors hover:text-brand">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-10 border-t border-line pt-6 text-xs leading-relaxed text-ink-faint">
          <p>
            EtsyCalc is an independent tool for online sellers and is not affiliated with, endorsed by, or operated by
            Etsy, Amazon, eBay or Shopify. Etsy fee data v{ETSY_FEES_VERSION} — verified {ETSY_FEES_LAST_VERIFIED}{" "}
            against Etsy&apos;s official Help Center. Marketplace defaults are editable examples prepared{" "}
            {MARKETPLACE_DEFAULTS_PREPARED}. Fees change; always confirm charges in your seller account and the official
            fee documentation.
          </p>
          <p className="mt-2">© {year} {site.name}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
