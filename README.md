# EtsyCalc — Free Etsy Seller Calculator Suite

**Know Your Real Etsy Profit Before You Sell.**

EtsyCalc is a production-ready Next.js website with ten free, account-free Etsy seller calculators, ten educational guides, and a verified, versioned Etsy fee dataset. All calculations run client-side; nothing is sent to a server.

## Quick start

```bash
npm install
npm run dev        # develop at http://localhost:3000
```

Full quality pipeline:

```bash
npm run typecheck  # tsc --noEmit (strict mode)
npm run lint       # eslint (flat config, next/core-web-vitals)
npm test           # vitest — 115 unit tests for the calculation engine
npm run build      # production build
npm start          # serve the production build
```

Every check must pass before deploying; the fee engine's tests are the safety net for any dataset or formula change.

## Tech stack

- **Next.js 15 (App Router)** with React 19, server components by default; client components only where interactive
- **TypeScript strict mode** (`noUncheckedIndexedAccess` on)
- **Tailwind CSS 4** (CSS-first `@theme` tokens in `src/app/globals.css`)
- **shadcn/ui-style components** in `src/components/ui/` (copy-in source, `components.json` included so the shadcn CLI can add more later)
- **Recharts** (lazy-rendered donut charts), **Lucide** icons
- **Zod** + **React Hook Form** on the contact form; typed parser helpers (`src/lib/calculators/validation.ts`) for calculator fields
- **Vitest** for the calculation engine
- **jsPDF** (dynamically imported) for the client-side PDF reports
- `next/font` (Inter), `next/og` Open Graph image, `app/sitemap.ts`, `app/robots.ts`, JSON-LD structured data

## Project structure

```
src/
  app/                    # one route per calculator + blog + legal pages, sitemap, robots, OG image
  components/
    calculators/          # the ten interactive calculators + shared fields
    calculator-results/   # stat cards, fee breakdown, actions (copy/PDF/print)
    charts/               # donut chart
    content/              # block renderer, FAQ, downloads section
    layout/               # header, footer, breadcrumbs, ad slots, page shell
    seo/                  # JSON-LD
    ui/                   # shadcn-style primitives (button, card, input, …)
  config/
    etsy-fees.ts          # THE verified fee dataset (single source of truth)
    currencies.ts         # currency registry (ISO minor units)
    site.ts               # site URL, description, nav
    downloads.ts          # real downloadable resources + affiliate config (empty by design)
  content/blog/           # structured article data (10 guides)
  lib/
    calculators/          # fee engine, profit, pricing, break-even, discount, ROAS, monthly, currency, rates, validation
    money.ts              # bigint minor-unit money math (no floats)
    seo/                  # metadata + JSON-LD builders
    analytics/            # GA4 event tracker (labels only, never values)
    report/               # clipboard text + PDF generation
    hooks/                # persistent form state, flash messages
  tests/calculators/      # vitest suites (115 tests)
```

## The fee dataset (most important file)

`src/config/etsy-fees.ts` holds every rate: listing fee, transaction fee (6.5%), per-country payment processing rates (60+ countries, including the domestic/international splits for Australia, Canada and New Zealand), Regulatory Operating Fee rates (UK 0.48%, France 1.14%, Italy 0.80%, Spain 0.88%, Hungary 1.97%, India 0.05%, Türkiye 1.67%, Vietnam 1.24%, Canada 0.50%), Offsite Ads (15% / 12% at US$10k, US$100 cap), and the 2.5% currency conversion fee.

**Sources** (verified 2026-12-01, stored in `FEE_SOURCES` in the file):

- https://help.etsy.com/hc/en-us/articles/115014483627-What-are-the-Fees-and-Taxes-for-Selling-on-Etsy
- https://help.etsy.com/hc/en-us/articles/115015628847-What-are-Payment-Processing-Fees-for-Selling-on-Etsy
- https://help.etsy.com/hc/en-us/articles/115015710408-Countries-Eligible-for-Etsy-Payments
- https://help.etsy.com/hc/en-us/articles/1500011073202-What-is-a-Regulatory-Operating-Fee

### Updating fee rates

1. Re-read the official page(s) listed above.
2. Edit the values in `src/config/etsy-fees.ts` and update `verifiedOn` for the affected entries.
3. Bump `ETSY_FEES_VERSION` (it appears in reports and the footer).
4. Update the expected numbers in `src/tests/calculators/` and run `npm test`.
5. Update any worked examples in blog guides if the arithmetic changed.

Never hard-code a fee rate anywhere else. If a rate can't be verified for a country, leave it out of the dataset — the UI then warns and offers a manual override.

## Money math

All amounts are `bigint` minor units (`src/lib/money.ts`); percentage math uses basis points and rounds **half-up to the minor unit**, matching how per-fee rounding behaves on real orders. Currencies with zero minor units (JPY, VND) are handled explicitly, and the parser rejects scientific notation, malformed input and out-of-range amounts. The site never converts between currencies with invented exchange rates — cross-currency situations produce explicit warnings instead.

## Environment variables

Copy `.env.example` to `.env.local`. Everything is optional; the site works fully without any of it.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for metadata, sitemap, robots, Open Graph. **Set this to your real domain before deploying.** |
| `NEXT_PUBLIC_GA_ID` | GA4 measurement ID. When set, loads gtag and records interaction events only (calculator used, PDF downloaded, article opened). Financial inputs/results are never sent. |
| `NEXT_PUBLIC_ADSENSE_CLIENT` | AdSense publisher ID (`ca-pub-…`). When this **and** the matching slot ID are set, real responsive ad units render in the reserved slots; otherwise those slots show a clean "reserved ad space" placeholder. |
| `NEXT_PUBLIC_ADSENSE_SLOT_HOME` / `_ARTICLE` / `_CALCULATOR` | Ad unit IDs for the three reserved placements. |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Address the contact form drafts to. |

## Brand palette (Etsy)

The design tokens in `src/app/globals.css` follow Etsy's official brand color. All values are verified for WCAG AA contrast in their real usage:

| Token | Value | Used for |
| --- | --- | --- |
| `brand` | `#F1641E` (Etsy Orange) | Primary CTAs, logo, icons, highlights |
| `brand-strong` | `#BE4412` | Hover state, links and emphasis text (5.2:1 on white) |
| `brand-soft` | `#FFF1EA` | Tinted backgrounds, highlight cards |
| `brand-border` | `#F7C6AB` | Borders on tinted elements |
| `ink` | `#222222` | Headings and body text (Etsy black) |
| `ink-soft` / `ink-faint` | `#595959` / `#6F6F6F` | Secondary / helper text |
| `background` | `#FAF9F8` | Page background (Etsy "fog" off-white) |
| `line` / `line-strong` | `#E8E8E8` / `#CFCBC8` | Dividers and borders |

Charts (donut breakdowns) use a matching ramp — `#F1641E`, `#F78E56`, `#FAB18A`, `#FDCDB3`, `#222222`, `#595959`, `#9B9B9B`, `#BE4412` — so segments stay distinguishable without leaving the brand. The favicon, `theme-color`, PWA manifest and Open Graph image all use the same values.

## Color themes (light / dark / system)

All colors are semantic CSS variables in `src/app/globals.css` (`:root` = light, `.dark` = dark), mapped into Tailwind via `@theme inline` — so every component, chart and tooltip adapts automatically. Theme state is managed by `next-themes`:

- **Default: system** — first-time visitors get whatever their device/OS uses; no flash of the wrong theme.
- The header toggle (sun / moon / monitor) cycles **Light → Dark → System**; the explicit choice persists in localStorage (`etsycalc-theme`).
- Dark is a warm charcoal (`#161514` / `#201e1d` surfaces) with the same Etsy Orange accent; every dark text/background pair is WCAG-AA verified (`brand-strong` brightens to `#e6641f` in dark).
- Donut charts and legends use `--chart-1…8` variables, so chart segments stay visible in both themes.
- Light remains the polished client-facing default; printing always renders light.

## UI components (shadcn/ui)

Base primitives live in `src/components/ui/` following the shadcn/ui pattern (Radix primitives + `cva` variants + `cn()` from `src/lib/utils/cn.ts`), themed with the Etsy palette tokens. Installed Radix/animation deps: `@radix-ui/react-dialog`, `tw-animate-css` (plus `class-variance-authority`, `clsx`, `tailwind-merge`).

- **Sheet** (`components/ui/sheet.tsx`) — shadcn/ui slide-over drawer. Sides: `right` / `left` / `top` / `bottom`, animated with `tw-animate-css`, brand-themed focus rings and borders.
- **Full results breakdown** (`components/calculator-results/breakdown-sheet.tsx`) — a sequential line-by-line results ledger (revenue → each Etsy fee with its formula → expenses → result) rendered in the Sheet. Triggered by "Open full breakdown sheet" in the profit calculator; figures stay live with the on-screen calculator.

## Advertising placements

Ad slots live in `src/components/layout/ad-slot.tsx` and are placed in five fixed, non-intrusive spots:

| Placement | Location |
| --- | --- |
| Home · leaderboard | Wide band directly under the main calculator section |
| Home · panel | After the "Popular free calculators" grid |
| Calculator pages | Directly below the calculator's primary functionality (before the explainer content) |
| Blog articles | Between the article body and its FAQ block |
| Blog index | After the article grid |

Rules baked into the component:

- Slots sit **only between content sections** — never between calculator inputs and results, and never inside the sticky results panel.
- Without AdSense configuration they render a clearly-labeled **"Reserved ad space"** placeholder (no fake ads, products or partners) — ideal for client demos; with configuration they become real responsive AdSense units.
- To hide placeholders entirely (e.g. production before AdSense approval), delete or comment out the `<AdSlot … />` usages, or gate them on one more env var of your choice.

## Analytics events

`calculator_started`, `calculator_completed`, `calculator_used`, `country_selected`, `results_copied`, `pdf_report_downloaded`, `calculator_reset`, `related_calculator_clicked`, `blog_article_opened`, `worksheet_downloaded` — all label-only (see `src/lib/analytics/gtag.ts`).

## Adding content

### Blog guides

Articles are structured data in `src/content/blog/` (`profit-and-fees.ts`, `pricing-and-products.ts`, `ads-and-planning.ts`). Add an `Article` object, register it in `src/content/blog/index.ts`, and it automatically appears in the blog index, sitemap, navigation dropdowns and "keep reading" sections. Use verified numbers only — compute examples with the engine (`npx tsx` script or the tests), never by hand.

### Downloadable resources

Put the file in `public/downloads/`, add an entry to `DOWNLOADS` in `src/config/downloads.ts`. The section renders nothing when the array is empty — never list a file that doesn't exist. Affiliate recommendations (`AFFILIATE_ITEMS`) follow the same rule and are empty by design; see `/affiliate-disclosure` for the standards any future affiliate content must meet.

## Deployment (Vercel)

1. Push this folder to a Git repository.
2. In Vercel, import the repo (framework auto-detects Next.js).
3. Set `NEXT_PUBLIC_SITE_URL` to your production domain. Add GA/AdSense variables only when you have real IDs.
4. Deploy. `next build` runs automatically; static pages are prerendered, the calculators hydrate on the client.
5. After the first deploy, verify `/sitemap.xml`, `/robots.txt`, canonical URLs in page source, and the Open Graph image at `/opengraph-image`.

## Performance & accessibility notes

- Server-rendered pages, minimal client JS (charts and jsPDF are lazy), no third-party scripts unless configured.
- Semantic HTML, labelled inputs, visible focus rings, keyboard-operable menus and accordions (`details`/`summary`), skip link, tooltips accessible via focus/tap.
- Print stylesheet renders results only; the PDF export is generated fully client-side.

## License note

Fee-related figures cited from Etsy's public Help Center remain the property of Etsy, Inc. EtsyCalc is an independent tool and is not affiliated with, endorsed by, or operated by Etsy, Inc.
