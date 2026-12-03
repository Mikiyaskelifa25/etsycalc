/**
 * Downloadable seller resources. ONLY list products that actually exist in
 * /public/downloads/ — the section renders nothing when this array is empty,
 * so there are never placeholder products.
 *
 * To add a resource: put the file in public/downloads, add an entry here, and
 * rebuild. Keep `isFree` accurate — paid products need a real checkout flow
 * that does not exist yet, so everything listed must be isFree.
 */
export interface DownloadableResource {
  slug: string;
  title: string;
  description: string;
  fileName: string;
  sizeLabel: string;
  kind: "worksheet" | "spreadsheet" | "tracker" | "planner";
  isFree: true;
}

export const DOWNLOADS: DownloadableResource[] = [
  {
    slug: "etsy-pricing-worksheet",
    title: "Etsy Pricing Worksheet (PDF)",
    description:
      "A printable two-page worksheet: cost and labor fields, the official fee reference table for the main seller countries, pricing formulas, a ten-step price ladder and a break-even panel. Fill it in by hand next to the calculators.",
    fileName: "/downloads/etsy-pricing-worksheet.pdf",
    sizeLabel: "2-page PDF · ~60 KB",
    kind: "worksheet",
    isFree: true,
  },
];

/**
 * Affiliate recommendations — EMPTY BY DESIGN until real partnerships exist.
 * The component renders nothing while this array is empty; never invent items,
 * links, ratings or partnerships to fill the space.
 *
 * Shape of a future entry (remove this comment when real data exists):
 * { slug, title, description, url, label, disclosureNote }
 */
export interface AffiliateItem {
  slug: string;
  title: string;
  description: string;
  url: string;
  label: string;
  disclosureNote: string;
}

export const AFFILIATE_ITEMS: AffiliateItem[] = [];
