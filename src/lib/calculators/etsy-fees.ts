/**
 * Etsy fee engine. Computes every fee line for a single order using the
 * verified dataset in `src/config/etsy-fees.ts`. Pure functions only.
 */
import {
  CURRENCY_CONVERSION_FEE_BP,
  ETSY_LISTING_FEE_MINOR,
  ETSY_TRANSACTION_FEE_BP,
  OFFSITE_ADS,
  defaultProcessingRate,
  getCountryFees,
  type ProcessingRate,
} from "@/config/etsy-fees";
import type { CurrencyCode } from "@/config/currencies";
import {
  formatBp,
  formatMoney,
  mulBasisPoints,
  percentOf,
  sumMinor,
  type Minor,
} from "@/lib/money";

export class CalculatorInputError extends Error {}

export type FeeKind =
  | "listing"
  | "transaction"
  | "processing"
  | "regulatory"
  | "offsite-ads"
  | "currency-conversion"
  | "vat-on-fees"
  | "other";

export interface FeeLine {
  kind: FeeKind;
  label: string;
  amountMinor: Minor;
  /** Human-readable "how this was computed" string, e.g. "6.5% × $45.00". */
  formula: string;
  note?: string;
}

export interface OffsiteAdsInput {
  enabled: boolean;
  /** Rate in basis points; UI supplies 1500/1200 based on the threshold. */
  rateBp: number;
  /** Seller reached US$10,000 in sales over the trailing 365 days. */
  thresholdReached: boolean;
}

export interface ManualProcessing {
  percentBp: number;
  flatMinor: Minor;
}

export interface EtsyFeeInput {
  countryCode: string;
  /** Currency the seller's Etsy Payments account settles in. */
  paymentsCurrency: CurrencyCode;
  /** Currency the order is reported in (the order/listing currency). */
  orderCurrency: CurrencyCode;
  itemPriceMinor: Minor;
  quantity: number;
  shippingChargedMinor: Minor;
  giftWrapMinor: Minor;
  digitalProduct: boolean;
  /** Listing fee allocated to this order, in the order currency. */
  listingFeeMinor: Minor;
  /** Additional listing fees per order (auto-renewals, extra quantity renewals). */
  extraListingFees: number;
  offsiteAds: OffsiteAdsInput;
  currencyConversion: { enabled: boolean };
  vatOnFees: { enabled: boolean; rateBp: number };
  manualProcessing: ManualProcessing | null;
  /** Manual catch-all for other Etsy charges (Etsy Plus, Pattern, deposit fees…). */
  otherFeesMinor: Minor;
}

export interface EtsyFeeResult {
  orderTotalMinor: Minor;
  lines: FeeLine[];
  totalFeesMinor: Minor;
  /** Total fees as a percentage of the order total. */
  effectiveFeePercent: number;
  processingRateUsed: {
    percentBp: number;
    flatMinor: Minor;
    flatCurrency: CurrencyCode;
    source: "country" | "manual";
  } | null;
  offsiteAdsFeeMinor: Minor;
  warnings: string[];
}

function assertNonNegative(value: Minor, label: string): void {
  if (value < 0n) throw new CalculatorInputError(`${label} cannot be negative.`);
}

export function calculateEtsyFees(input: EtsyFeeInput): EtsyFeeResult {
  if (!Number.isInteger(input.quantity) || input.quantity < 1 || input.quantity > 10_000) {
    throw new CalculatorInputError("Quantity must be a whole number between 1 and 10,000.");
  }
  assertNonNegative(input.itemPriceMinor, "Item price");
  assertNonNegative(input.shippingChargedMinor, "Shipping charged");
  assertNonNegative(input.giftWrapMinor, "Gift wrap");
  assertNonNegative(input.listingFeeMinor, "Listing fee");
  assertNonNegative(input.otherFeesMinor, "Other fees");
  if (input.itemPriceMinor === 0n) {
    throw new CalculatorInputError("Item price must be greater than zero.");
  }

  const currency = input.orderCurrency;
  const country = getCountryFees(input.countryCode);
  const warnings: string[] = [];
  const lines: FeeLine[] = [];

  const orderTotal =
    input.itemPriceMinor * BigInt(input.quantity) +
    input.shippingChargedMinor +
    input.giftWrapMinor;

  /* --- Listing fees (charged per listing, not per order) ---------------- */
  const listingCount = 1n + BigInt(Math.max(0, input.extraListingFees));
  if (input.listingFeeMinor > 0n) {
    const amount = input.listingFeeMinor * listingCount;
    lines.push({
      kind: "listing",
      label: listingCount === 1n ? "Listing fee" : `Listing fees (${listingCount} × listing)`,
      amountMinor: amount,
      formula: `${formatMoney(input.listingFeeMinor, currency)} × ${listingCount}`,
      note:
        currency === ETSY_LISTING_FEE_MINOR_CURRENCY_NOTE
          ? undefined
          : "Etsy publishes the listing fee as US$0.20 (about the equivalent in your currency). Enter what you are actually charged.",
    });
  }

  /* --- Transaction fee: 6.5% of the order total ------------------------- */
  lines.push({
    kind: "transaction",
    label: "Transaction fee",
    amountMinor: mulBasisPoints(orderTotal, ETSY_TRANSACTION_FEE_BP),
    formula: `${formatBp(ETSY_TRANSACTION_FEE_BP)} × ${formatMoney(orderTotal, currency)}`,
    note: "Applies to the item price plus shipping and gift wrap.",
  });

  /* --- Payment processing fee (rate by bank-account country) ------------ */
  let processingRateUsed: EtsyFeeResult["processingRateUsed"] = null;
  if (input.manualProcessing) {
    const pct = mulBasisPoints(orderTotal, input.manualProcessing.percentBp);
    lines.push({
      kind: "processing",
      label: "Payment processing fee (manual)",
      amountMinor: pct + input.manualProcessing.flatMinor,
      formula: `${formatBp(input.manualProcessing.percentBp)} × ${formatMoney(orderTotal, currency)} + ${formatMoney(input.manualProcessing.flatMinor, currency)}`,
    });
    processingRateUsed = {
      percentBp: input.manualProcessing.percentBp,
      flatMinor: input.manualProcessing.flatMinor,
      flatCurrency: currency,
      source: "manual",
    };
  } else if (country) {
    const rate: ProcessingRate = defaultProcessingRate(country, input.orderCurrency);
    const pct = mulBasisPoints(orderTotal, rate.percentBp);
    lines.push({
      kind: "processing",
      label: "Payment processing fee",
      amountMinor: pct + rate.flatMinor,
      formula: `${formatBp(rate.percentBp)} × ${formatMoney(orderTotal, currency)} + ${formatMoney(rate.flatMinor, currency)}`,
      note:
        rate.appliesTo === "international"
          ? "International rate: the buyer paid in a different currency than your Etsy Payments account."
          : rate.appliesTo === "domestic"
            ? "Domestic rate: the buyer paid in your Etsy Payments account currency."
            : undefined,
    });
    processingRateUsed = { percentBp: rate.percentBp, flatMinor: rate.flatMinor, flatCurrency: rate.flatCurrency, source: "country" };
    if (rate.flatCurrency !== currency) {
      warnings.push(
        `Etsy charges the flat processing fee for ${country.name} in ${rate.flatCurrency}. The amount above is your entered order currency (${currency}) — use the manual override if you know the exact charge.`,
      );
    }
  } else {
    warnings.push(
      "Your bank-account country is not in our verified Etsy Payments dataset yet. Enter your payment processing rate manually for accurate results.",
    );
  }

  /* --- Regulatory Operating Fee (country specific) ---------------------- */
  if (country?.regulatoryOperatingFeeBp) {
    const bp = country.regulatoryOperatingFeeBp;
    lines.push({
      kind: "regulatory",
      label: `Regulatory Operating Fee (${country.name})`,
      amountMinor: mulBasisPoints(orderTotal, bp),
      formula: `${formatBp(bp)} × ${formatMoney(orderTotal, currency)}`,
      note: "Charged to sellers in certain countries on the item price plus shipping and gift wrap.",
    });
  }

  /* --- Offsite Ads fee --------------------------------------------------- */
  let offsiteAdsFeeMinor = 0n;
  if (input.offsiteAds.enabled) {
    if (input.offsiteAds.rateBp < 0 || input.offsiteAds.rateBp > 10_000) {
      throw new CalculatorInputError("Offsite Ads rate must be between 0% and 100%.");
    }
    let fee = mulBasisPoints(orderTotal, input.offsiteAds.rateBp);
    let note: string | undefined;
    if (currency === OFFSITE_ADS.maxFeeCurrency && fee > OFFSITE_ADS.maxFeePerOrderMinor) {
      fee = OFFSITE_ADS.maxFeePerOrderMinor;
      note = "Capped at Etsy's maximum of $100.00 per attributed order.";
    } else if (currency !== OFFSITE_ADS.maxFeeCurrency) {
      note = `Etsy caps the Offsite Ads fee at US$100 per order. Fees here are shown in ${currency}; the US$ cap is not converted.`;
    }
    offsiteAdsFeeMinor = fee;
    lines.push({
      kind: "offsite-ads",
      label: input.offsiteAds.thresholdReached
        ? "Offsite Ads fee (12% — threshold reached)"
        : "Offsite Ads fee (15% — standard rate)",
      amountMinor: fee,
      formula: `${formatBp(input.offsiteAds.rateBp)} × ${formatMoney(orderTotal, currency)}`,
      note,
    });
  }

  /* --- Currency conversion fee ------------------------------------------ */
  if (input.currencyConversion.enabled) {
    lines.push({
      kind: "currency-conversion",
      label: "Currency conversion fee",
      amountMinor: mulBasisPoints(orderTotal, CURRENCY_CONVERSION_FEE_BP),
      formula: `${formatBp(CURRENCY_CONVERSION_FEE_BP)} × ${formatMoney(orderTotal, currency)}`,
      note: "Applies when the order currency differs from your payment account currency.",
    });
  }

  /* --- Other seller fees (manual catch-all) ------------------------------ */
  if (input.otherFeesMinor > 0n) {
    lines.push({
      kind: "other",
      label: "Other seller fees",
      amountMinor: input.otherFeesMinor,
      formula: "Entered manually",
      note: "Etsy Plus, Pattern, deposit fees, or anything else Etsy charges you.",
    });
  }

  /* --- VAT on seller fees (optional) ------------------------------------- */
  const feeLines = lines.filter((l) => l.kind !== "vat-on-fees");
  const feesBeforeVat = sumMinor(feeLines.map((l) => l.amountMinor));
  if (input.vatOnFees.enabled && input.vatOnFees.rateBp > 0) {
    if (input.vatOnFees.rateBp > 10_000) {
      throw new CalculatorInputError("VAT rate on fees must be between 0% and 100%.");
    }
    lines.push({
      kind: "vat-on-fees",
      label: "VAT on seller fees",
      amountMinor: mulBasisPoints(feesBeforeVat, input.vatOnFees.rateBp),
      formula: `${formatBp(input.vatOnFees.rateBp)} × ${formatMoney(feesBeforeVat, currency)} (seller fees)`,
      note: "Some countries charge VAT on seller fees. This is tax on fees, not tax on your sales.",
    });
  }

  const totalFeesMinor = sumMinor(lines.map((l) => l.amountMinor));
  if (totalFeesMinor > orderTotal && orderTotal > 0n) {
    warnings.push("Total fees exceed the order total — double-check your inputs and rates.");
  }

  return {
    orderTotalMinor: orderTotal,
    lines,
    totalFeesMinor,
    effectiveFeePercent: percentOf(totalFeesMinor, orderTotal),
    processingRateUsed,
    offsiteAdsFeeMinor,
    warnings,
  };
}

/** True when the buyer pays in a different currency than the seller's account. */
export function isInternationalPayment(
  paymentsCurrency: CurrencyCode,
  orderCurrency: CurrencyCode,
): boolean {
  return paymentsCurrency !== orderCurrency;
}

const ETSY_LISTING_FEE_MINOR_CURRENCY_NOTE = "USD";

/** Default Offsite Ads rate for a seller, by threshold status. */
export function defaultOffsiteAdsRate(thresholdReached: boolean): number {
  return thresholdReached ? OFFSITE_ADS.discountedRateBp : OFFSITE_ADS.standardRateBp;
}

/** Standard listing fee in the seller's currency — exact only for USD. */
export function standardListingFee(currency: CurrencyCode): Minor {
  return currency === "USD" ? ETSY_LISTING_FEE_MINOR : 0n;
}
