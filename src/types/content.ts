export interface Faq {
  question: string;
  answer: string;
}

export interface Source {
  label: string;
  url: string;
}

/**
 * Structured content blocks used by blog articles and calculator page
 * explanations. Rendered by the BlockRenderer — never raw HTML, so all
 * content stays type-safe and links are tracked uniformly.
 */
export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "table"; head: string[]; rows: string[][]; caption?: string }
  | { type: "callout"; tone: "info" | "tip" | "warn"; title?: string; text: string }
  | { type: "formula"; text: string; caption?: string }
  | {
      type: "example";
      title: string;
      lines: { label: string; value: string; tone?: "pos" | "neg" | "muted" }[];
    }
  | { type: "cta"; text: string; href: string; label: string };

export interface Article {
  slug: string;
  marketplace?: "etsy" | "amazon" | "shopify" | "ebay";
  title: string;
  description: string;
  publishedOn: string;
  updatedOn: string;
  readingMinutes: number;
  blocks: Block[];
  faqs: Faq[];
  sources: Source[];
  relatedCalculators: string[];
}
