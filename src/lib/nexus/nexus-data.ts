import data from "@/data/nexus.json";

export type Jurisdiction = {
  state: string;
  code: string;
  slug: string;
  salesThreshold: number | null;
  transactionThreshold: number | null;
  thresholdCombination: "and" | "or" | null;
  measurementPeriod: string;
  registrationUrl: string;
  filingFrequencyNote: string;
  sourceUrl: string;
  lastVerified: string | null;
  status: string;
  notes: string;
};

export const nexusData = data as unknown as {
  schemaVersion: number;
  states: Jurisdiction[];
};

export const STATES: Jurisdiction[] = nexusData.states;

export const STATE_BY_CODE: Record<string, Jurisdiction> = Object.fromEntries(
  STATES.map((s) => [s.code, s]),
);

export const STATE_BY_SLUG: Record<string, Jurisdiction> = Object.fromEntries(
  STATES.map((s) => [s.slug, s]),
);

export const NO_SALES_TAX_STATES = [
  { code: "ak", name: "Alaska", note: "No general state sales tax; some Alaska localities levy local sales tax." },
  { code: "de", name: "Delaware", note: "No state sales tax." },
  { code: "mt", name: "Montana", note: "No state sales tax." },
  { code: "nh", name: "New Hampshire", note: "No state sales tax." },
  { code: "or", name: "Oregon", note: "No state sales tax." },
] as const;

export type NexusStatus = "nexus" | "approaching" | "below" | "no-data";

export function formatMoney(n: number | null): string {
  if (n === null) return "—";
  return "$" + Math.round(n).toLocaleString("en-US");
}

export function formatInt(n: number | null): string {
  if (n === null) return "—";
  return Math.round(n).toLocaleString("en-US");
}

export function isVerified(s: Jurisdiction): boolean {
  return s.status === "verified" && !!s.lastVerified && !!s.sourceUrl;
}

export function statusLabel(status: NexusStatus): string {
  if (status === "nexus") return "Nexus likely";
  if (status === "approaching") return "Approaching threshold";
  if (status === "below") return "Below threshold";
  return "Needs verification";
}

export function thresholdSummary(s: Jurisdiction): string {
  const sales = s.salesThreshold !== null ? formatMoney(s.salesThreshold) : null;
  const tx = s.transactionThreshold !== null ? formatInt(s.transactionThreshold) + " transactions" : null;
  if (sales && tx) {
    return s.thresholdCombination === "and" ? `${sales} AND ${tx}` : `${sales} OR ${tx}`;
  }
  if (sales) return sales;
  if (tx) return tx;
  return "Needs verification";
}
