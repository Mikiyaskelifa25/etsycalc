import type { CurrencyCode } from "@/config/currencies";

/** Which calculator a form/report belongs to (used for storage and analytics). */
export type CalculatorId =
  | "profit"
  | "fee"
  | "pricing"
  | "offsite-ads"
  | "digital"
  | "break-even"
  | "discount"
  | "roas"
  | "monthly"
  | "handmade"
  | "amazon"
  | "amazon-acos"
  | "amazon-storage"
  | "ebay"
  | "shopify"
  | "shopify-monthly"
  | "comparison";

/** Result card tone used by shared stat components. */
export type ResultTone = "neutral" | "positive" | "negative" | "brand";

export interface ResultStat {
  label: string;
  value: string;
  hint?: string;
  tone: ResultTone;
  emphasis?: boolean;
}

/** A report row for PDF export / copy-to-clipboard. */
export interface ReportRow {
  label: string;
  value: string;
  section: "inputs" | "results";
}

export interface ReportPayload {
  calculator: CalculatorId;
  calculatorName: string;
  currency: CurrencyCode;
  generatedAt: string;
  feeDataVersion: string;
  inputs: ReportRow[];
  results: ReportRow[];
  disclaimer: string;
}
