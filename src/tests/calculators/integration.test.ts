import { describe, expect, it } from "vitest";
import { calculateEtsyFees, type EtsyFeeInput } from "@/lib/calculators/etsy-fees";
import { computeProfit } from "@/lib/calculators/profit";
import { summarizeRates } from "@/lib/calculators";
import { getCountryFees } from "@/config/etsy-fees";

function fees(overrides: Partial<EtsyFeeInput> = {}) {
  return calculateEtsyFees({
    countryCode: "US",
    paymentsCurrency: "USD",
    orderCurrency: "USD",
    itemPriceMinor: 2500n,
    quantity: 1,
    shippingChargedMinor: 450n,
    giftWrapMinor: 0n,
    digitalProduct: false,
    listingFeeMinor: 20n,
    extraListingFees: 0,
    offsiteAds: { enabled: false, rateBp: 1500, thresholdReached: false },
    currencyConversion: { enabled: false },
    vatOnFees: { enabled: false, rateBp: 0 },
    manualProcessing: null,
    otherFeesMinor: 0n,
    ...overrides,
  });
}

function profit(feeResult: ReturnType<typeof calculateEtsyFees>, overrides = {}) {
  return computeProfit({
    fees: feeResult,
    quantity: 1,
    productCostMinor: 600n,
    materialsMinor: 0n,
    packagingMinor: 100n,
    shippingActualMinor: 420n,
    laborMinutes: 30,
    hourlyRateMinor: 1800n,
    otherExpensesMinor: 0n,
    advertisingSpendMinor: 0n,
    ...overrides,
  });
}

describe("end-to-end fee data consistency", () => {
  it("summarized rates match the fee engine for the US", () => {
    const country = getCountryFees("US")!;
    const summary = summarizeRates({
      transactionFeeBp: 650,
      processingPercentBp: country.processing[0]!.percentBp,
      regulatoryOperatingFeeBp: country.regulatoryOperatingFeeBp ?? 0,
      offsiteAdsRateBp: 1500,
      offsiteAdsEnabled: false,
      processingFlatMinor: country.processing[0]!.flatMinor,
      listingFeesPerOrderMinor: 20n,
    });
    expect(summary.rateSumBp).toBe(950);
    expect(summary.flatFeesMinor).toBe(45n);
  });

  it("changing the country changes the processing fee line", () => {
    const us = fees();
    const uk = fees({ countryCode: "GB", paymentsCurrency: "GBP", orderCurrency: "GBP", shippingChargedMinor: 0n });
    const usProcessing = us.lines.find((l) => l.kind === "processing")!.amountMinor; // 114
    const ukProcessing = uk.lines.find((l) => l.kind === "processing")!.amountMinor; // 120
    expect(usProcessing).toBe(114n);
    expect(ukProcessing).toBe(120n);
    expect(uk.totalFeesMinor).toBe(315n);
  });

  it("enabling Offsite Ads reduces profit by exactly the fee", () => {
    const before = profit(fees());
    const adsFees = fees({ offsiteAds: { enabled: true, rateBp: 1500, thresholdReached: false } });
    const withAds = profit(adsFees);
    expect(before.netProfitMinor).toBe(604n);
    expect(withAds.netProfitMinor).toBe(161n);
    expect(before.netProfitMinor - withAds.netProfitMinor).toBe(443n);
    expect(adsFees.offsiteAdsFeeMinor).toBe(443n);
  });

  it("removing an expense updates the result immediately", () => {
    const withLabor = profit(fees());
    const withoutLabor = profit(fees(), { laborMinutes: 0 });
    expect(withLabor.netProfitMinor).toBe(604n);
    expect(withoutLabor.netProfitMinor).toBe(1504n); // +900 labor removed
    expect(withoutLabor.laborMinor).toBe(0n);
  });

  it("keeps a full US example consistent end to end", () => {
    const feeResult = fees();
    const result = profit(feeResult);
    expect(feeResult.orderTotalMinor).toBe(2950n);
    expect(feeResult.totalFeesMinor).toBe(326n);
    expect(result.netProfitMinor).toBe(604n);
    expect(result.marginPercent).toBeCloseTo(20.47, 2);
    expect(result.proceedsMinor).toBe(2624n);
  });

  it("computes a UK seller example with GBP fees and the regulatory fee", () => {
    const feeResult = fees({
      countryCode: "GB",
      paymentsCurrency: "GBP",
      orderCurrency: "GBP",
      shippingChargedMinor: 0n,
    });
    const result = profit(feeResult, { shippingActualMinor: 0n, laborMinutes: 0, hourlyRateMinor: 0n });
    expect(feeResult.totalFeesMinor).toBe(315n);
    expect(result.netProfitMinor).toBe(2500n - 315n - 600n - 100n); // 1485
    expect(result.marginPercent).toBeCloseTo(59.4, 1);
  });
});
