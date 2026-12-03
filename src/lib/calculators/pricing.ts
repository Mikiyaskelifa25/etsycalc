/**
 * Pricing engine: solves for the selling price that achieves a target fixed
 * profit or a target profit margin, given Etsy's fee structure and the
 * seller's costs. Fees that scale with revenue are modeled as
 * rateSumBp × revenue; flat fees (processing flat fee + listing fees) are
 * added per order. Shipping is handled on both sides (charged vs actual).
 */
import { formatMoney, type Minor } from "@/lib/money";
import type { CurrencyCode } from "@/config/currencies";

export interface PricingInput {
  /** All revenue-proportional fees: transaction + processing % + regulatory + Offsite Ads %. */
  rateSumBp: number;
  /** Flat per-order fees: processing flat fee + listing fee allocation. */
  flatFeesMinor: Minor;
  /** Per-item costs (product + materials + packaging per item) × quantity handled by caller. */
  itemCostsMinor: Minor;
  shippingChargedMinor: Minor;
  shippingActualMinor: Minor;
  /** Labor + other per-order expenses. */
  otherCostsMinor: Minor;
  quantity: number;
  mode: "fixed" | "margin";
  /** Target profit for the whole order (mode "fixed"). */
  targetProfitMinor?: Minor;
  /** Target margin on revenue, in percent (mode "margin"). */
  targetMarginPercent?: number;
}

export interface PricingResult {
  recommendedPriceMinor: Minor | null;
  error: string | null;
  /** Verification values at the recommended price. */
  revenueMinor: Minor;
  feesMinor: Minor;
  profitMinor: Minor;
  marginPercent: number;
}

function ceilMinor(value: number): Minor {
  return BigInt(Math.max(0, Math.ceil(value - 1e-9)));
}

export function solvePrice(input: PricingInput): PricingResult {
  const qty = BigInt(Math.max(1, input.quantity));
  const rate = input.rateSumBp / 10_000;
  const flats = Number(input.flatFeesMinor);
  const itemCosts = Number(input.itemCostsMinor);
  const shippingActual = Number(input.shippingActualMinor);
  const shippingCharged = Number(input.shippingChargedMinor);
  const otherCosts = Number(input.otherCostsMinor);

  const errors: string[] = [];
  if (input.rateSumBp < 0 || input.rateSumBp > 9_000) {
    errors.push("Combined fee rates above 90% make profitable pricing impossible.");
  }
  const fixedCosts = flats + itemCosts + shippingActual + otherCosts;

  let priceNumber: number | null = null;
  if (input.mode === "fixed") {
    const target = Number(input.targetProfitMinor ?? 0n);
    // profit = (P·qty + Sch)(1 − rate) − fixed  →  P = (target + fixed)/(qty(1 − rate)) − Sch/qty
    const denominator = Number(qty) * (1 - rate);
    if (denominator <= 0) {
      errors.push("Combined fee rates are 100% or more — no price can reach this target.");
    } else {
      priceNumber = (target + fixedCosts) / denominator - shippingCharged / Number(qty);
    }
  } else {
    const margin = (input.targetMarginPercent ?? 0) / 100;
    if (margin < 0 || margin >= 1) {
      errors.push("Target margin must be below 100%.");
    } else if (1 - rate - margin <= 0) {
      errors.push(
        "Your target margin plus fee rates exceed 100% — lower the margin or the fee rate.",
      );
    } else {
      // P = [fixed / (1 − rate − margin) − Sch] / qty
      priceNumber = fixedCosts / (1 - rate - margin) - shippingCharged;
      priceNumber = priceNumber / Number(qty);
    }
  }

  if (errors.length > 0) {
    return {
      recommendedPriceMinor: null,
      error: errors.join(" "),
      revenueMinor: 0n,
      feesMinor: 0n,
      profitMinor: 0n,
      marginPercent: 0,
    };
  }
  if (priceNumber === null || !Number.isFinite(priceNumber) || priceNumber < 0) {
    return {
      recommendedPriceMinor: null,
      error: priceNumber !== null && priceNumber < 0
        ? "Your shipping charge already covers this target — the recommended price is zero or negative. Check your shipping inputs."
        : "Could not solve for a price with these inputs.",
      revenueMinor: 0n,
      feesMinor: 0n,
      profitMinor: 0n,
      marginPercent: 0,
    };
  }

  const priceMinor = ceilMinor(priceNumber);
  const revenue = priceMinor * qty + BigInt(Math.max(0, Math.round(shippingCharged)));
  const fees = BigInt(Math.round(Number(revenue) * rate)) + BigInt(Math.round(flats));
  // `flats` are already part of `fees`, so only the remaining costs are subtracted here.
  const costsExFlats = BigInt(Math.round(itemCosts + shippingActual + otherCosts));
  const profit = revenue - fees - costsExFlats;
  const marginPercent = Number(revenue) > 0 ? (Number(profit) * 100) / Number(revenue) : 0;

  return {
    recommendedPriceMinor: priceMinor,
    error: null,
    revenueMinor: revenue,
    feesMinor: fees,
    profitMinor: profit,
    marginPercent,
  };
}

/** Friendly sentence describing the recommendation for display. */
export function pricingSentence(result: PricingResult, currency: CurrencyCode): string | null {
  if (result.recommendedPriceMinor === null) return null;
  return `Price at ${formatMoney(result.recommendedPriceMinor, currency)} per item to hit your target.`;
}
