/**
 * Amazon seller engines (FBA / FBM profit, fee breakdown, ACoS and storage).
 *
 * The fee amounts are supplied by the caller from editable assumptions — the
 * engine never embeds a hard-coded marketplace fee table. This keeps the
 * calculator honest when Amazon changes its fee schedule or when a category
 * has a different rate.
 */
import type { CurrencyCode } from "@/config/currencies";
import type { MarketplaceRegion } from "@/config/marketplace-fees";
import { mulBasisPoints, type Minor } from "@/lib/money";
import type { MarketplaceCostLine, MarketplaceFeeLine, MarketplaceResult } from "@/types/marketplace";
import { summarizeMarketplace, unitsToCoverFixedCost } from "./marketplace";

export type AmazonFulfillment = "fba" | "fbm";

export interface AmazonProfitInput {
  region: MarketplaceRegion;
  currency: CurrencyCode;
  fulfillment: AmazonFulfillment;
  sellingPriceMinor: Minor;
  shippingChargedMinor: Minor;
  quantity: number;
  productCostMinor: Minor;
  inboundShippingMinor: Minor;
  packagingMinor: Minor;
  /** What the seller actually pays to ship, used for FBM. */
  actualShippingMinor: Minor;
  referralFeeBp: number;
  referralFeeMinMinor: Minor;
  fulfillmentFeePerUnitMinor: Minor;
  storageFeePerUnitMinor: Minor;
  advertisingMinor: Minor;
  otherExpensesMinor: Minor;
  otherAmazonFeesMinor: Minor;
  fixedMonthlyCostMinor: Minor;
  targetMarginPercent: number;
}

export interface AmazonResult extends MarketplaceResult {
  referralFeeMinor: Minor;
  fulfillmentFeeMinor: Minor;
  storageFeeMinor: Minor;
  otherAmazonFeesMinor: Minor;
  breakEvenUnits: number | null;
}

export function calculateAmazonProfit(input: AmazonProfitInput): AmazonResult {
  const qty = BigInt(Math.max(1, Math.trunc(input.quantity)));
  const quantityNumber = Number(qty);
  const revenue = input.sellingPriceMinor * qty + input.shippingChargedMinor;
  const warnings: string[] = [];

  const referralComputed = mulBasisPoints(revenue, input.referralFeeBp);
  const referralFee = referralComputed < input.referralFeeMinMinor ? input.referralFeeMinMinor : referralComputed;
  const fulfillmentFee =
    input.fulfillment === "fba" ? input.fulfillmentFeePerUnitMinor * qty : 0n;
  const storageFee = input.storageFeePerUnitMinor * qty;

  const feeLines: MarketplaceFeeLine[] = [
    {
      kind: "referral",
      label: "Referral / commission fee",
      amountMinor: referralFee,
      formula: `${input.referralFeeBp / 100}% × ${formatAmount(revenue, input.currency)}${input.referralFeeMinMinor > 0n ? ` (minimum ${formatAmount(input.referralFeeMinMinor, input.currency)})` : ""}`,
      note: "Amazon referral fees are category-specific. Edit the rate to match your category.",
    },
  ];
  if (input.fulfillment === "fba") {
    feeLines.push({
      kind: "fulfillment",
      label: "FBA fulfilment fee",
      amountMinor: fulfillmentFee,
      formula: `${formatAmount(input.fulfillmentFeePerUnitMinor, input.currency)} × ${quantityNumber} units`,
      note: "Pick-and-pack fee varies by size, weight and category. Enter the exact fee from Amazon's fee schedule.",
    });
  }
  if (storageFee > 0n) {
    feeLines.push({
      kind: "storage",
      label: "FBA storage fee (allocated)",
      amountMinor: storageFee,
      formula: `${formatAmount(input.storageFeePerUnitMinor, input.currency)} × ${quantityNumber} units`,
      note: "Monthly storage is allocated per unit in this estimate; Amazon bills it monthly by volume and season.",
    });
  }
  if (input.otherAmazonFeesMinor > 0n) {
    feeLines.push({
      kind: "other-fees",
      label: "Other Amazon fees",
      amountMinor: input.otherAmazonFeesMinor,
      formula: "Entered manually",
      note: "Closing, high-volume, rental or other fees not modelled separately.",
    });
  }

  const costLines: MarketplaceCostLine[] = [
    { label: "Product cost", amountMinor: input.productCostMinor * qty },
    { label: "Packaging", amountMinor: input.packagingMinor * qty },
    { label: "Advertising", amountMinor: input.advertisingMinor },
    { label: "Other expenses", amountMinor: input.otherExpensesMinor },
  ];
  if (input.fulfillment === "fba") {
    costLines.push({ label: "Inbound shipping to Amazon", amountMinor: input.inboundShippingMinor * qty });
  } else {
    costLines.push({ label: "Shipping cost to buyer", amountMinor: input.actualShippingMinor });
  }

  if (input.fulfillment === "fba" && input.fulfillmentFeePerUnitMinor === 0n) {
    warnings.push(
      "The FBA fulfilment fee is 0. Enter your product's exact pick-and-pack fee from Amazon's official fee schedule or Revenue Calculator before relying on this result.",
    );
  }
  if (input.referralFeeBp === 0) {
    warnings.push("The referral fee rate is 0. Most Amazon categories charge a percentage commission — set your category's rate.");
  }
  if (revenue > 0n && input.sellingPriceMinor === 0n) {
    warnings.push("Enter a product selling price to see a meaningful result.");
  }

  const totalCosts = costLines.reduce((sum, line) => sum + line.amountMinor, 0n);
  const totalFees = feeLines.reduce((sum, line) => sum + line.amountMinor, 0n);
  const contribution = revenue - totalFees - totalCosts;
  const breakEvenUnits = unitsToCoverFixedCost(input.fixedMonthlyCostMinor, contribution);

  const result = summarizeMarketplace({
    marketplace: "amazon",
    currency: input.currency,
    quantity: quantityNumber,
    revenueMinor: revenue,
    feeLines,
    costLines,
    pricingRateBp: input.referralFeeBp,
    pricingFlatFeesMinor: fulfillmentFee + storageFee + input.otherAmazonFeesMinor,
    shippingChargedMinor: input.shippingChargedMinor,
    targetMarginPercent: input.targetMarginPercent,
    breakEvenUnits,
    warnings,
  });

  return {
    ...result,
    referralFeeMinor: referralFee,
    fulfillmentFeeMinor: fulfillmentFee,
    storageFeeMinor: storageFee,
    otherAmazonFeesMinor: input.otherAmazonFeesMinor,
  };
}

export interface AcosInput {
  adSpendMinor: Minor;
  attributedSalesMinor: Minor;
  profitBeforeAdsMinor: Minor;
}

export interface AcosResult {
  acosPercent: number | null;
  breakEvenAcosPercent: number | null;
  roas: number | null;
  adProfitMinor: Minor;
  /** True when ad spend per attributed sale is above the pre-ad profit. */
  isAboveBreakEven: boolean;
  warnings: string[];
}

/** Amazon PPC ACoS = ad spend ÷ attributed sales. Break-even ACoS = pre-ad margin. */
export function computeAcos(input: AcosInput): AcosResult {
  const warnings: string[] = [];
  if (input.attributedSalesMinor <= 0n) {
    return {
      acosPercent: null,
      breakEvenAcosPercent: null,
      roas: null,
      adProfitMinor: input.profitBeforeAdsMinor - input.adSpendMinor,
      isAboveBreakEven: false,
      warnings: ["Enter attributed sales above zero to calculate ACoS."],
    };
  }
  const acos = (Number(input.adSpendMinor) / Number(input.attributedSalesMinor)) * 100;
  const breakEvenAcos = (Number(input.profitBeforeAdsMinor) / Number(input.attributedSalesMinor)) * 100;
  if (input.profitBeforeAdsMinor <= 0n) {
    warnings.push("Profit before ads is zero or negative — advertising cannot be profitable at these numbers.");
  }
  return {
    acosPercent: Number.isFinite(acos) ? acos : null,
    breakEvenAcosPercent: Number.isFinite(breakEvenAcos) ? breakEvenAcos : null,
    roas: input.adSpendMinor > 0n ? Number(input.attributedSalesMinor) / Number(input.adSpendMinor) : null,
    adProfitMinor: input.profitBeforeAdsMinor - input.adSpendMinor,
    isAboveBreakEven: acos > breakEvenAcos,
    warnings,
  };
}

export interface FbaStorageInput {
  units: number;
  /** Cubic feet per unit (may be fractional). */
  cubicFeetPerUnit: number;
  /** Storage rate per cubic foot per month, in minor units. */
  ratePerCubicFootMinor: Minor;
  months: number;
}

export interface FbaStorageResult {
  monthlyFeeMinor: Minor;
  totalFeeMinor: Minor;
  perUnitMonthlyMinor: Minor;
  warnings: string[];
}

/** FBA storage estimate = units × cubic feet × monthly rate. */
export function computeFbaStorage(input: FbaStorageInput): FbaStorageResult {
  const warnings: string[] = [];
  const units = Math.max(0, Math.trunc(input.units));
  const months = Math.max(1, Math.trunc(input.months));
  if (input.ratePerCubicFootMinor <= 0n) {
    warnings.push("Enter your storage rate per cubic foot per month from Amazon's storage fee page.");
  }
  if (input.cubicFeetPerUnit <= 0) {
    warnings.push("Enter the product volume in cubic feet (length × width × height ÷ 1,728).");
  }
  const monthly = Math.round(units * input.cubicFeetPerUnit * Number(input.ratePerCubicFootMinor));
  const monthlyFeeMinor = BigInt(Math.max(0, monthly));
  const perUnit = units > 0 ? BigInt(Math.round(monthly / units)) : 0n;
  return {
    monthlyFeeMinor,
    totalFeeMinor: monthlyFeeMinor * BigInt(months),
    perUnitMonthlyMinor: perUnit,
    warnings,
  };
}

function formatAmount(amountMinor: Minor, currency: CurrencyCode): string {
  const digits = currency === "JPY" || currency === "VND" ? 0 : 2;
  return (Number(amountMinor) / 10 ** digits).toFixed(digits);
}
