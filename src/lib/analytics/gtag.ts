/**
 * Analytics events for EtsyCalc. Only interaction labels are sent —
 * never financial inputs, prices, costs or results. Events fire only when
 * Google Analytics 4 is configured via NEXT_PUBLIC_GA_ID and in production.
 */

export type CalcEvent =
  | "calculator_started"
  | "calculator_completed"
  | "calculator_used"
  | "country_selected"
  | "pdf_report_downloaded"
  | "results_copied"
  | "calculator_reset"
  | "related_calculator_clicked"
  | "blog_article_opened"
  | "worksheet_downloaded";

export function trackEvent(event: CalcEvent, params?: Record<string, string | number>) {
  if (typeof window === "undefined") return;
  const w = window as unknown as { gtag?: (...args: unknown[]) => void };
  if (typeof w.gtag !== "function") return;
  w.gtag("event", event, params ?? {});
}
