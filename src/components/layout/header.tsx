"use client";

import { ARTICLE_SUMMARIES } from "@/content/blog/summaries";
import { CALCULATORS, calculatorPath } from "@/config/calculators";
import { MARKETPLACE_HUBS } from "@/config/marketplace-tools";
import { cn } from "@/lib/utils/cn";
import { BarChart3, ChevronDown, Menu, Scale, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ThemeToggle } from "@/components/layout/theme-toggle";

function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden focusable="false">
      <rect width="32" height="32" rx="8" fill="#f1641e" />
      <path d="M8.5 23.5h3.4v-6.2H8.5zM14.3 23.5h3.4v-10.3h-3.4zM20.1 23.5h3.4V7.5h-3.4z" fill="#fff" />
      <path d="M9.5 12.6 14 8.9l6 3.1" stroke="#fff" strokeWidth="1.7" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function NavDropdown({ label, children }: { label: string; children: (close: () => void) => React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((current) => !current)}
        className="flex cursor-pointer list-none items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        {label}
        <ChevronDown
          className={cn("h-3.5 w-3.5 text-ink-faint transition-transform", open && "rotate-180")}
          aria-hidden
        />
      </button>
      {open ? (
        <div className="absolute left-0 top-full z-50 mt-1 max-h-[min(70vh,calc(100dvh-5rem))] w-80 overflow-y-auto rounded-xl border border-line bg-surface p-2 shadow-lg">
          {children(close)}
        </div>
      ) : null}
    </div>
  );
}

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (!headerRef.current?.contains(event.target as Node)) setMobileOpen(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  return (
    <header ref={headerRef} className="no-print sticky top-0 z-40 border-b border-line bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2" aria-label="EtsyCalc — home">
          <LogoMark className="h-8 w-8" />
          <span className="text-lg font-bold tracking-tight text-ink">EtsyCalc</span>
        </Link>

        {/* Desktop navigation + theme toggle + mobile menu trigger */}
        <div className="flex items-center gap-1">
          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            <Link
              href="/"
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-brand-soft",
                pathname === "/" ? "text-brand-strong" : "text-ink",
              )}
            >
              Home
            </Link>

            <Link
              href="/dashboard"
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-brand-soft",
                pathname === "/dashboard" ? "text-brand-strong" : "text-ink",
              )}
            >
              Dashboard
            </Link>

            <NavDropdown label="Tools">
              {(close) => (
                <>
                  {CALCULATORS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.slug}
                        href={calculatorPath(item.slug)}
                        onClick={close}
                        className="flex items-start gap-3 rounded-lg p-2.5 transition-colors hover:bg-brand-soft"
                      >
                        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-brand-soft text-brand">
                          <Icon className="h-4 w-4" aria-hidden />
                        </span>
                        <span>
                          <span className="block text-sm font-semibold text-ink">{item.name}</span>
                          <span className="block text-xs leading-snug text-ink-soft">{item.tagline}</span>
                        </span>
                      </Link>
                    );
                  })}
                  <p className="mt-2 border-t border-line px-2.5 pb-1 pt-3 text-xs font-semibold uppercase tracking-wide text-ink-faint">
                    Marketplaces
                  </p>
                  {MARKETPLACE_HUBS.map((hub) => {
                    const Icon = hub.icon;
                    return (
                      <Link
                        key={hub.id}
                        href={hub.path}
                        onClick={close}
                        className="flex items-start gap-3 rounded-lg p-2.5 transition-colors hover:bg-brand-soft"
                      >
                        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-brand-soft text-brand">
                          <Icon className="h-4 w-4" aria-hidden />
                        </span>
                        <span>
                          <span className="block text-sm font-semibold text-ink">{hub.name} calculators</span>
                          <span className="block text-xs leading-snug text-ink-soft">{hub.description}</span>
                        </span>
                      </Link>
                    );
                  })}
                  <Link
                    href="/marketplace-profit-comparison"
                    onClick={close}
                    className="flex items-start gap-3 rounded-lg p-2.5 transition-colors hover:bg-brand-soft"
                  >
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-brand-soft text-brand">
                      <Scale className="h-4 w-4" aria-hidden />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-ink">Marketplace profit comparison</span>
                      <span className="block text-xs leading-snug text-ink-soft">
                        Compare Etsy, Amazon, eBay and Shopify for one product.
                      </span>
                    </span>
                  </Link>
                  <Link
                    href="/sales-tax-nexus"
                    onClick={close}
                    className="mt-2 flex items-start gap-3 rounded-lg border-t border-line p-2.5 pt-3 transition-colors hover:bg-brand-soft"
                  >
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-brand-soft text-brand">
                      <Scale className="h-4 w-4" aria-hidden />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-ink">US Sales Tax Nexus Checker</span>
                      <span className="block text-xs leading-snug text-ink-soft">Interactive state map and threshold checks.</span>
                    </span>
                  </Link>
                </>
              )}
            </NavDropdown>

            <NavDropdown label="Guides">
              {(close) => (
                <>
                  {ARTICLE_SUMMARIES.slice(0, 5).map((article) => (
                    <Link
                      key={article.slug}
                      href={`/blog/${article.slug}`}
                      onClick={close}
                      className="block rounded-lg p-2.5 transition-colors hover:bg-brand-soft"
                    >
                      <span className="block text-sm font-semibold text-ink">{article.title}</span>
                    </Link>
                  ))}
                  <Link
                    href="/blog"
                    onClick={close}
                    className="mt-1 block rounded-lg p-2.5 text-sm font-semibold text-brand transition-colors hover:bg-brand-soft"
                  >
                    All guides →
                  </Link>
                </>
              )}
            </NavDropdown>

            <Link
              href="/about"
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-brand-soft",
                pathname === "/about" ? "text-brand-strong" : "text-ink",
              )}
            >
              About
            </Link>

            <Link
              href="/etsy-profit-calculator"
              className="ml-2 inline-flex h-9 items-center rounded-lg bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
            >
              Calculate Profit
            </Link>
          </nav>

          <ThemeToggle />

          {/* Mobile menu button */}
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink transition-colors hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand md:hidden"
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
          </button>
        </div>
      </div>

      {/* Mobile panel */}
      {mobileOpen ? (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("a")) setMobileOpen(false);
          }}
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line bg-surface px-4 pb-6 pt-3 md:hidden"
        >
          <p className="px-1 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-ink-faint">Calculators</p>
          {CALCULATORS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.slug}
                href={calculatorPath(item.slug)}
                className="flex items-center gap-3 rounded-lg p-2.5 text-sm font-medium text-ink transition-colors hover:bg-brand-soft"
              >
                <Icon className="h-4 w-4 text-brand" aria-hidden />
                {item.name}
              </Link>
            );
          })}
          <p className="px-1 pb-1 pt-4 text-xs font-semibold uppercase tracking-wide text-ink-faint">Marketplaces</p>
          {MARKETPLACE_HUBS.map((hub) => {
            const Icon = hub.icon;
            return (
              <Link
                key={hub.id}
                href={hub.path}
                className="flex items-center gap-3 rounded-lg p-2.5 text-sm font-medium text-ink transition-colors hover:bg-brand-soft"
              >
                <Icon className="h-4 w-4 text-brand" aria-hidden />
                {hub.name} calculators
              </Link>
            );
          })}
          <Link href="/marketplace-profit-comparison" className="flex items-center gap-3 rounded-lg p-2.5 text-sm font-medium text-ink transition-colors hover:bg-brand-soft">
            <Scale className="h-4 w-4 text-brand" aria-hidden />
            Marketplace profit comparison
          </Link>
          <p className="px-1 pb-1 pt-4 text-xs font-semibold uppercase tracking-wide text-ink-faint">Nexus</p>
          <Link href="/sales-tax-nexus" className="flex items-center gap-3 rounded-lg p-2.5 text-sm font-medium text-ink transition-colors hover:bg-brand-soft">
            <Scale className="h-4 w-4 text-brand" aria-hidden />
            US Sales Tax Nexus Checker
          </Link>
          <Link href="/dashboard" className="flex items-center gap-3 rounded-lg p-2.5 text-sm font-medium text-ink transition-colors hover:bg-brand-soft">
            <BarChart3 className="h-4 w-4 text-brand" aria-hidden />
            Seller Dashboard
          </Link>
          <Link href="/economic-nexus-calculator" className="flex items-center gap-3 rounded-lg p-2.5 text-sm font-medium text-ink transition-colors hover:bg-brand-soft">
            <Scale className="h-4 w-4 text-brand" aria-hidden />
            Economic Nexus Calculator
          </Link>
          <p className="px-1 pb-1 pt-4 text-xs font-semibold uppercase tracking-wide text-ink-faint">Guides</p>
          {ARTICLE_SUMMARIES.slice(0, 5).map((article) => (
            <Link
              key={article.slug}
              href={`/blog/${article.slug}`}
              className="block rounded-lg p-2.5 text-sm font-medium text-ink transition-colors hover:bg-brand-soft"
            >
              {article.title}
            </Link>
          ))}
          <Link href="/blog" className="block rounded-lg p-2.5 text-sm font-semibold text-brand">
            All guides →
          </Link>
          <p className="px-1 pb-1 pt-4 text-xs font-semibold uppercase tracking-wide text-ink-faint">More</p>
          {[
            { href: "/about", label: "About" },
            { href: "/contact", label: "Contact" },
            { href: "/privacy-policy", label: "Privacy Policy" },
            { href: "/terms", label: "Terms of Use" },
            { href: "/affiliate-disclosure", label: "Affiliate Disclosure" },
          ].map((link) => (
            <Link key={link.href} href={link.href} className="block rounded-lg p-2.5 text-sm font-medium text-ink transition-colors hover:bg-brand-soft">
              {link.label}
            </Link>
          ))}
          <Link
            href="/etsy-profit-calculator"
            className="mt-3 flex h-11 items-center justify-center rounded-lg bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-strong"
          >
            Calculate Profit
          </Link>
        </nav>
      ) : null}
    </header>
  );
}
