/**
 * Rate summary for engines that need "fees as a rate + flat amount" instead of
 * the full itemized engine (pricing, break-even, discount, monthly).
 * Always derived from the verified config so every calculator agrees.
 */
import type { CurrencyCode } from "@/config/currencies";
import {
  ETSY_TRANSACTION_FEE_BP,
  OFFSITE_ADS,
  defaultProcessingRate,
  getCountryFees,
} from "@/config/etsy-fees";
import { mulDivRound, type Minor } from "@/lib/money";
import type { ManualProcessing } from "./etsy-fees";

export interface RateSummary {
  /** Transaction + processing % + regulatory + Offsite Ads % (all revenue-proportional). */
  rateSumBp: number;
  /** Processing flat fee + listing fee allocation, per order. */
  flatFeesMinor: Minor;
  processingPercentBp: number;
  processingFlatCurrency: CurrencyCode | null;
  regulatoryOperatingFeeBp: number;
  offsiteAdsRateBp: number;
  hasVerifiedFees: boolean;
}

export function countryRateSummary(params: {
  countryCode: string;
  orderCurrency: CurrencyCode;
  offsiteAdsEnabled?: boolean;
  offsiteThresholdReached?: boolean;
  /** Listing fees (incl. renewals) allocated per order, in the order currency. */
  listingFeesPerOrderMinor?: Minor;
  manualProcessing?: ManualProcessing | null;
}): RateSummary {
  const country = getCountryFees(params.countryCode);
  const rate = params.manualProcessing
    ? { percentBp: params.manualProcessing.percentBp, flatMinor: params.manualProcessing.flatMinor, flatCurrency: params.orderCurrency }
    : country
      ? defaultProcessingRate(country, params.orderCurrency)
      : { percentBp: 0, flatMinor: 0n, flatCurrency: params.orderCurrency };

  const regulatoryBp = country?.regulatoryOperatingFeeBp ?? 0;
  const offsiteBp = params.offsiteAdsEnabled
    ? (params.offsiteThresholdReached ?? false
        ? OFFSITE_ADS.discountedRateBp
        : OFFSITE_ADS.standardRateBp)
    : 0;

  return {
    rateSumBp: ETSY_TRANSACTION_FEE_BP + rate.percentBp + regulatoryBp + offsiteBp,
    flatFeesMinor:
      rate.flatMinor +
      mulDivRound(params.listingFeesPerOrderMinor ?? 0n, 1n, 1n),
    processingPercentBp: rate.percentBp,
    processingFlatCurrency: params.manualProcessing ? null : (rate.flatCurrency ?? null),
    regulatoryOperatingFeeBp: regulatoryBp,
    offsiteAdsRateBp: offsiteBp,
    hasVerifiedFees: country !== null,
  };
}
