export { calculateEtsyFees, CalculatorInputError, defaultOffsiteAdsRate, standardListingFee, isInternationalPayment } from "./etsy-fees";
export type { EtsyFeeInput, EtsyFeeResult, FeeLine, FeeKind, ManualProcessing, OffsiteAdsInput } from "./etsy-fees";

export { calculateProfit, computeProfit, keptPer100, keptPer100Sentence } from "./profit";
export type { ProfitInput, ProfitCostInput, ProfitResult, ExpenseLine } from "./profit";

export { solvePrice, pricingSentence } from "./pricing";
export type { PricingInput, PricingResult } from "./pricing";

export { computeBreakEven } from "./break-even";
export type { BreakEvenInput, BreakEvenResult } from "./break-even";

export { computeDiscount } from "./discount";
export type { DiscountInput, DiscountResult } from "./discount";

export { computeRoas, adCostPercent } from "./advertising";
export type { RoasInput, RoasResult } from "./advertising";

export { computeMonthlyProfit } from "./monthly-profit";
export type { MonthlyProfitInput, MonthlyProfitResult } from "./monthly-profit";

export {
  calculateAmazonProfit,
  computeAcos,
  computeFbaStorage,
} from "./amazon";
export type {
  AmazonFulfillment,
  AmazonProfitInput,
  AmazonResult,
  AcosInput,
  AcosResult,
  FbaStorageInput,
  FbaStorageResult,
} from "./amazon";

export { calculateEbayProfit, ebayEffectiveFeePercent } from "./ebay";
export type { EbayInput, EbayResult } from "./ebay";

export { calculateShopifyProfit, computeShopifyMonthlyCost } from "./shopify";
export type {
  ShopifyInput,
  ShopifyResult,
  ShopifyMonthlyCostInput,
  ShopifyMonthlyCostResult,
} from "./shopify";

export {
  solveBreakEvenPrice,
  solvePriceForMargin,
  summarizeMarketplace,
  unitsToCoverFixedCost,
} from "./marketplace";
export type { SummarizeMarketplaceInput } from "./marketplace";

export { compareMarketplaces } from "./comparison";
export type { ComparisonRow, MarketplaceComparisonResult } from "./comparison";

export { getCurrencyWarnings } from "./currency";
export type { CurrencyWarning, CurrencyWarningCode, CurrencyContext } from "./currency";

export {
  parseMoneyField,
  parsePercentField,
  parseIntField,
  parseLaborMinutes,
  parseQuantity,
  safeCurrency,
  contactFormSchema,
} from "./validation";
export type { ParsedField } from "./validation";

export { countryRateSummary } from "./rates";
export type { RateSummary } from "./rates";

/**
 * Summarize the revenue-proportional rate and flat fees for a configuration,
 * shared by the pricing, discount and break-even engines so they always agree
 * with the fee engine.
 */
export function summarizeRates(params: {
  transactionFeeBp: number;
  processingPercentBp: number;
  regulatoryOperatingFeeBp: number;
  offsiteAdsRateBp: number;
  offsiteAdsEnabled: boolean;
  processingFlatMinor: bigint;
  listingFeesPerOrderMinor: bigint;
}): { rateSumBp: number; flatFeesMinor: bigint } {
  const rateSumBp =
    params.transactionFeeBp +
    params.processingPercentBp +
    params.regulatoryOperatingFeeBp +
    (params.offsiteAdsEnabled ? params.offsiteAdsRateBp : 0);
  return {
    rateSumBp,
    flatFeesMinor: params.processingFlatMinor + params.listingFeesPerOrderMinor,
  };
}
