import type { Block, Faq } from "@/types/content";

export type MarketplaceCalculatorKind = "profit" | "acos" | "storage" | "monthly" | "comparison";

export interface MarketplacePageContent {
  slug: string;
  path: string;
  name: string;
  title: string;
  description: string;
  keywords: string[];
  webAppDescription: string;
  calculator: MarketplaceCalculatorKind;
  intro: string[];
  sections: Block[];
  faqs: Faq[];
  relatedPaths: string[];
}

export interface MarketplaceHubContent {
  path: string;
  name: string;
  title: string;
  description: string;
  keywords: string[];
  intro: string[];
  sections: Block[];
  faqs: Faq[];
  toolPaths: string[];
}
