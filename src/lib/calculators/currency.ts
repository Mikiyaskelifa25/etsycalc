/**
 * Cross-currency awareness: produces human-readable warnings whenever the
 * currencies involved in a calculation do not line up, and never invents an
 * exchange rate. EtsyCalc deliberately does not convert currencies.
 */
import type { CurrencyCode } from "@/config/currencies";
import { getCountryFees } from "@/config/etsy-fees";

export type CurrencyWarningCode =
  | "unverified-country"
  | "listing-currency-differs"
  | "order-currency-differs"
  | "flat-fee-currency"
  | "listing-fee-usd";

export interface CurrencyWarning {
  code: CurrencyWarningCode;
  message: string;
}

export interface CurrencyContext {
  countryCode: string;
  paymentsCurrency: CurrencyCode;
  listingCurrency: CurrencyCode;
  orderCurrency: CurrencyCode;
  /** Flat-fee currency of the country rate in use (null when manual). */
  processingFlatCurrency: CurrencyCode | null;
}

export function getCurrencyWarnings(ctx: CurrencyContext): CurrencyWarning[] {
  const warnings: CurrencyWarning[] = [];
  const country = getCountryFees(ctx.countryCode);

  if (!country) {
    warnings.push({
      code: "unverified-country",
      message:
        "We could not verify Etsy's fee rates for your bank-account country. Enter your processing rate manually — every field stays editable.",
    });
  }
  if (ctx.listingCurrency !== ctx.paymentsCurrency) {
    warnings.push({
      code: "listing-currency-differs",
      message: `Your listing currency (${ctx.listingCurrency}) differs from your payment account currency (${ctx.paymentsCurrency}). Etsy applies a 2.5% currency conversion fee when a conversion is required — enable it in fee options if this order is converted.`,
    });
  }
  if (ctx.orderCurrency !== ctx.paymentsCurrency) {
    warnings.push({
      code: "order-currency-differs",
      message: `The buyer pays in ${ctx.orderCurrency} but your account settles in ${ctx.paymentsCurrency}. Countries with domestic/international processing rates (Australia, Canada, New Zealand) charge the international rate here.`,
    });
  }
  if (ctx.processingFlatCurrency && ctx.processingFlatCurrency !== ctx.orderCurrency) {
    warnings.push({
      code: "flat-fee-currency",
      message: `Etsy charges your country's flat processing fee in ${ctx.processingFlatCurrency}, but this calculation is reported in ${ctx.orderCurrency}. Enter the equivalent you are actually charged via the manual override.`,
    });
  }
  if (ctx.paymentsCurrency !== "USD") {
    warnings.push({
      code: "listing-fee-usd",
      message:
        "Etsy publishes listing fees as US$0.20 per listing. Amounts shown are in your reporting currency — enter the closest equivalent you are actually charged.",
    });
  }
  return warnings;
}
