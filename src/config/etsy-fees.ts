/**
 * Verified Etsy fee dataset — the single source of truth for every fee rate
 * used anywhere in EtsyCalc. Never scatter fee rates across components.
 *
 * Every rate below was read directly from Etsy's official Help Center on
 * 2026-12-01 (see `FEE_SOURCES` for the exact pages). To update a rate:
 *
 *   1. Re-read the official page listed in `FEE_SOURCES`.
 *   2. Edit the value here and update `verifiedOn` for the affected entries.
 *   3. Bump `ETSY_FEES_VERSION` so reports can state which dataset they use.
 *   4. Update the affected numbers in `src/tests/calculators/`.
 *
 * Account-currency convention: for each country we set the typical Etsy
 * Payments account currency to the currency in which Etsy publishes that
 * country's flat processing fee (e.g. EUR flat fees → EUR account, USD flat
 * fees via Payoneer-style setups → USD account). The engine always shows a
 * cross-currency warning when the flat fee currency differs from the currency
 * a calculation is reported in, and every rate can be overridden manually in
 * the UI — nothing here is a substitute for the seller's actual charges.
 */
import type { CurrencyCode } from "./currencies";

export const ETSY_FEES_VERSION = "2026-12-01.1";
export const ETSY_FEES_LAST_VERIFIED = "2026-12-01";

export const FEE_SOURCES = {
  feesArticle:
    "https://help.etsy.com/hc/en-us/articles/115014483627-What-are-the-Fees-and-Taxes-for-Selling-on-Etsy",
  processingArticle:
    "https://help.etsy.com/hc/en-us/articles/115015628847-What-are-Payment-Processing-Fees-for-Selling-on-Etsy",
  paymentsArticle:
    "https://help.etsy.com/hc/en-us/articles/115015710408-Countries-Eligible-for-Etsy-Payments",
  regulatoryArticle:
    "https://help.etsy.com/hc/en-us/articles/1500011073202-What-is-a-Regulatory-Operating-Fee",
} as const;

/** Transaction fee: 6.5% of the order total (item price + shipping + gift wrap). */
export const ETSY_TRANSACTION_FEE_BP = 650;

/** Listing fee: US$0.20 per listing (or the equivalent in the seller's currency). */
export const ETSY_LISTING_FEE_MINOR = 20n;
export const ETSY_LISTING_FEE_CURRENCY: CurrencyCode = "USD";

/**
 * Offsite Ads: 15% of the order total for sellers under US$10,000 in sales in
 * the trailing 365 days, 12% at or above the threshold. Etsy caps the fee at
 * US$100 for a single attributed order.
 */
export const OFFSITE_ADS = {
  standardRateBp: 1500,
  discountedRateBp: 1200,
  thresholdMinor: 1_000_000n,
  thresholdCurrency: "USD" as CurrencyCode,
  maxFeePerOrderMinor: 10_000n,
  maxFeeCurrency: "USD" as CurrencyCode,
} as const;

/** Currency conversion fee: 2.5% when a conversion is required. */
export const CURRENCY_CONVERSION_FEE_BP = 250;

export interface ProcessingRate {
  /** Percentage of the order total, in basis points (3% = 300). */
  percentBp: number;
  /** Flat per-order fee in minor units of `flatCurrency` (25 = 0.25). */
  flatMinor: bigint;
  flatCurrency: CurrencyCode;
  /**
   * "all" — one rate for every order.
   * "domestic" — buyer pays in the seller's account currency.
   * "international" — buyer pays in a different currency.
   */
  appliesTo: "all" | "domestic" | "international";
}

export interface CountryFees {
  /** ISO 3166-1 alpha-2 code (the United Kingdom uses "GB"). */
  code: string;
  name: string;
  /** Typical Etsy Payments account currency for this country. */
  currency: CurrencyCode;
  processing: ProcessingRate[];
  /** Regulatory Operating Fee in basis points, when Etsy charges one. */
  regulatoryOperatingFeeBp?: number;
  sourceUrl: string;
  verifiedOn: string;
}

const PROCESSING_SOURCE = FEE_SOURCES.processingArticle;
const VERIFIED = ETSY_FEES_LAST_VERIFIED;

/** Single-rate helper. `flat` is in minor units (e.g. 30 = 0.30). */
function rate(percentBp: number, flat: number, flatCurrency: CurrencyCode): ProcessingRate {
  return { percentBp, flatMinor: BigInt(flat), flatCurrency, appliesTo: "all" };
}

/** Domestic/international rate pair (buyer currency vs account currency). */
function domInt(
  domPercentBp: number,
  intPercentBp: number,
  flat: number,
  flatCurrency: CurrencyCode,
): ProcessingRate[] {
  return [
    { percentBp: domPercentBp, flatMinor: BigInt(flat), flatCurrency, appliesTo: "domestic" },
    { percentBp: intPercentBp, flatMinor: BigInt(flat), flatCurrency, appliesTo: "international" },
  ];
}

const EU_RATE = () => rate(400, 30, "EUR");
const USD_INTL_RATE = () => rate(650, 30, "USD");

export const COUNTRY_FEES: CountryFees[] = [
  { code: "AR", name: "Argentina", currency: "USD", processing: [USD_INTL_RATE()], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "AU", name: "Australia", currency: "AUD", processing: domInt(300, 400, 25, "AUD"), sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "AT", name: "Austria", currency: "EUR", processing: [EU_RATE()], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "BE", name: "Belgium", currency: "EUR", processing: [EU_RATE()], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "BR", name: "Brazil", currency: "USD", processing: [USD_INTL_RATE()], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "BG", name: "Bulgaria", currency: "EUR", processing: [EU_RATE()], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "CA", name: "Canada", currency: "CAD", processing: domInt(300, 400, 25, "CAD"), regulatoryOperatingFeeBp: 50, sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "CL", name: "Chile", currency: "USD", processing: [USD_INTL_RATE()], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "CN", name: "China", currency: "USD", processing: [USD_INTL_RATE()], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "HR", name: "Croatia", currency: "EUR", processing: [EU_RATE()], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "CY", name: "Cyprus", currency: "EUR", processing: [EU_RATE()], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "CZ", name: "Czech Republic", currency: "EUR", processing: [EU_RATE()], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "DK", name: "Denmark", currency: "DKK", processing: [rate(400, 2500, "DKK")], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "EG", name: "Egypt", currency: "USD", processing: [USD_INTL_RATE()], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "EE", name: "Estonia", currency: "EUR", processing: [EU_RATE()], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "FI", name: "Finland", currency: "EUR", processing: [EU_RATE()], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "FR", name: "France", currency: "EUR", processing: [EU_RATE()], regulatoryOperatingFeeBp: 114, sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "GE", name: "Georgia", currency: "USD", processing: [USD_INTL_RATE()], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "DE", name: "Germany", currency: "EUR", processing: [EU_RATE()], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "GR", name: "Greece", currency: "EUR", processing: [EU_RATE()], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "HK", name: "Hong Kong", currency: "HKD", processing: [rate(440, 200, "HKD")], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "HU", name: "Hungary", currency: "EUR", processing: [EU_RATE()], regulatoryOperatingFeeBp: 197, sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "IN", name: "India", currency: "INR", processing: [rate(500, 2500, "INR")], regulatoryOperatingFeeBp: 5, sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "ID", name: "Indonesia", currency: "IDR", processing: [rate(450, 700000, "IDR")], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "IE", name: "Ireland", currency: "EUR", processing: [EU_RATE()], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "IL", name: "Israel", currency: "ILS", processing: [rate(450, 200, "ILS")], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "IT", name: "Italy", currency: "EUR", processing: [EU_RATE()], regulatoryOperatingFeeBp: 80, sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "JP", name: "Japan", currency: "JPY", processing: [rate(600, 30, "USD")], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "KZ", name: "Kazakhstan", currency: "USD", processing: [USD_INTL_RATE()], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "LV", name: "Latvia", currency: "EUR", processing: [EU_RATE()], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "LT", name: "Lithuania", currency: "EUR", processing: [EU_RATE()], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "LU", name: "Luxembourg", currency: "EUR", processing: [EU_RATE()], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "MY", name: "Malaysia", currency: "MYR", processing: [rate(450, 200, "MYR")], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "MT", name: "Malta", currency: "EUR", processing: [EU_RATE()], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "MX", name: "Mexico", currency: "MXN", processing: [rate(450, 800, "MXN")], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "MA", name: "Morocco", currency: "MAD", processing: [rate(450, 500, "MAD")], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "NL", name: "Netherlands", currency: "EUR", processing: [EU_RATE()], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "NZ", name: "New Zealand", currency: "NZD", processing: domInt(300, 400, 30, "NZD"), sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "NO", name: "Norway", currency: "NOK", processing: [rate(400, 250, "NOK")], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "PK", name: "Pakistan", currency: "USD", processing: [USD_INTL_RATE()], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "PE", name: "Peru", currency: "USD", processing: [USD_INTL_RATE()], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "PH", name: "Philippines", currency: "PHP", processing: [rate(450, 2500, "PHP")], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "PL", name: "Poland", currency: "EUR", processing: [EU_RATE()], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "PT", name: "Portugal", currency: "EUR", processing: [EU_RATE()], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "RO", name: "Romania", currency: "EUR", processing: [EU_RATE()], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "RS", name: "Serbia", currency: "USD", processing: [USD_INTL_RATE()], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "SG", name: "Singapore", currency: "SGD", processing: [rate(440, 35, "SGD")], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "SK", name: "Slovakia", currency: "EUR", processing: [EU_RATE()], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "SI", name: "Slovenia", currency: "EUR", processing: [EU_RATE()], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "ZA", name: "South Africa", currency: "ZAR", processing: [rate(450, 800, "ZAR")], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "KR", name: "South Korea", currency: "USD", processing: [USD_INTL_RATE()], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "ES", name: "Spain", currency: "EUR", processing: [EU_RATE()], regulatoryOperatingFeeBp: 88, sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "SE", name: "Sweden", currency: "SEK", processing: [rate(400, 300, "SEK")], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "CH", name: "Switzerland", currency: "CHF", processing: [rate(400, 50, "CHF")], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "TH", name: "Thailand", currency: "THB", processing: [rate(600, 30, "USD")], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "TR", name: "Türkiye", currency: "TRY", processing: [rate(650, 1400, "TRY")], regulatoryOperatingFeeBp: 167, sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "UA", name: "Ukraine", currency: "UAH", processing: [rate(600, 30, "USD")], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "AE", name: "United Arab Emirates", currency: "USD", processing: [USD_INTL_RATE()], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "GB", name: "United Kingdom", currency: "GBP", processing: [rate(400, 20, "GBP")], regulatoryOperatingFeeBp: 48, sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "US", name: "United States", currency: "USD", processing: [rate(300, 25, "USD")], sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
  { code: "VN", name: "Vietnam", currency: "VND", processing: [rate(450, 11500, "VND")], regulatoryOperatingFeeBp: 124, sourceUrl: PROCESSING_SOURCE, verifiedOn: VERIFIED },
];

const COUNTRY_INDEX = new Map<string, CountryFees>(
  COUNTRY_FEES.map((country) => [country.code, country]),
);

export function getCountryFees(code: string): CountryFees | null {
  return COUNTRY_INDEX.get(code) ?? null;
}

export function listCountryOptions(): { code: string; name: string; currency: CurrencyCode }[] {
  return [...COUNTRY_FEES]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(({ code, name, currency }) => ({ code, name, currency }));
}

/**
 * Pick the processing rate that applies to an order: the country's single rate
 * when it has one, otherwise the domestic/international split based on whether
 * the buyer pays in the seller's account currency.
 */
export function defaultProcessingRate(
  country: CountryFees,
  orderCurrency: CurrencyCode,
): ProcessingRate {
  const all = country.processing.find((r) => r.appliesTo === "all");
  if (all) return all;
  const domestic = country.processing.find((r) => r.appliesTo === "domestic");
  const international = country.processing.find((r) => r.appliesTo === "international");
  const isDomesticPayment = orderCurrency === country.currency;
  if (isDomesticPayment) return domestic ?? international ?? domestic!;
  return international ?? domestic ?? international!;
}

/** Countries where Etsy additionally charges a Regulatory Operating Fee. */
export function regulatoryOperatingFeeCountries(): string[] {
  return COUNTRY_FEES.filter((c) => c.regulatoryOperatingFeeBp !== undefined).map((c) => c.name);
}
