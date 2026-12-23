import { describe, expect, it } from "vitest";
import {
  calculateAmazonProfit,
  calculateEbayProfit,
  calculateShopifyProfit,
  compareMarketplaces,
  computeAcos,
  computeFbaStorage,
  computeShopifyMonthlyCost,
} from "@/lib/calculators";
import type { MarketplaceResult } from "@/types/marketplace";

const amazonBase = {
  region: "US" as const,
  currency: "USD" as const,
  fulfillment: "fba" as const,
  sellingPriceMinor: 2999n,
  shippingChargedMinor: 0n,
  quantity: 1,
  productCostMinor: 800n,
  inboundShippingMinor: 100n,
  packagingMinor: 50n,
  actualShippingMinor: 0n,
  referralFeeBp: 1500,
  referralFeeMinMinor: 30n,
  fulfillmentFeePerUnitMinor: 500n,
  storageFeePerUnitMinor: 50n,
  advertisingMinor: 200n,
  otherExpensesMinor: 0n,
  otherAmazonFeesMinor: 0n,
  fixedMonthlyCostMinor: 0n,
  targetMarginPercent: 20,
};

describe("Amazon FBA profit", () => {
  const result = calculateAmazonProfit(amazonBase);

  it("adds referral, fulfilment and storage fees to the fee total", () => {
    expect(result.referralFeeMinor).toBe(450n); // 15% of 29.99 = 4.4985 → 4.50
    expect(result.fulfillmentFeeMinor).toBe(500n);
    expect(result.storageFeeMinor).toBe(50n);
    expect(result.totalFeesMinor).toBe(1000n);
  });

  it("rolls product, inbound, packaging and ad costs into net profit", () => {
    // 2999 − 1000 fees − 800 product − 100 inbound − 50 packaging − 200 ads
    expect(result.netProfitMinor).toBe(849n);
    expect(result.totalExpensesMinor).toBe(2150n);
    expect(result.marginPercent).toBeCloseTo(28.31, 2);
    expect(result.roiPercent).toBeCloseTo(39.49, 2);
  });

  it("solves break-even and target-margin prices from the entered rates", () => {
    expect(result.breakEvenPriceMinor).toBe(2000n); // (550 + 1150) ÷ 0.85
    expect(result.recommendedPriceMinor).toBe(2616n); // (550 + 1150) ÷ 0.65, rounded up
  });

  it("switches from FBA fees to seller-paid shipping for FBM", () => {
    const fbm = calculateAmazonProfit({
      ...amazonBase,
      fulfillment: "fbm",
      actualShippingMinor: 450n,
      inboundShippingMinor: 0n,
      storageFeePerUnitMinor: 0n,
    });
    expect(fbm.fulfillmentFeeMinor).toBe(0n);
    expect(fbm.storageFeeMinor).toBe(0n);
    expect(fbm.totalFeesMinor).toBe(450n);
    expect(fbm.netProfitMinor).toBe(1049n); // 2999 − 450 − 800 − 50 − 200 − 450
  });

  it("warns when the FBA fulfilment fee has not been entered", () => {
    const result = calculateAmazonProfit({ ...amazonBase, fulfillmentFeePerUnitMinor: 0n });
    expect(result.warnings.join(" ")).toMatch(/FBA fulfilment fee is 0/i);
  });
});

describe("Amazon ACoS", () => {
  it("compares ACoS with the break-even ACoS implied by pre-ad profit", () => {
    const result = computeAcos({
      adSpendMinor: 5000n,
      attributedSalesMinor: 40000n,
      profitBeforeAdsMinor: 8000n,
    });
    expect(result.acosPercent).toBeCloseTo(12.5, 3);
    expect(result.breakEvenAcosPercent).toBeCloseTo(20, 3);
    expect(result.roas).toBeCloseTo(8, 3);
    expect(result.adProfitMinor).toBe(3000n);
    expect(result.isAboveBreakEven).toBe(false);
  });

  it("flags ad spend above break-even", () => {
    const result = computeAcos({
      adSpendMinor: 10000n,
      attributedSalesMinor: 40000n,
      profitBeforeAdsMinor: 8000n,
    });
    expect(result.acosPercent).toBeCloseTo(25, 3);
    expect(result.isAboveBreakEven).toBe(true);
  });
});

describe("FBA storage", () => {
  it("multiplies units, cubic feet and the monthly rate", () => {
    const result = computeFbaStorage({
      units: 100,
      cubicFeetPerUnit: 0.2,
      ratePerCubicFootMinor: 75n,
      months: 3,
    });
    expect(result.monthlyFeeMinor).toBe(1500n); // 100 × 0.2 × 0.75
    expect(result.totalFeeMinor).toBe(4500n);
    expect(result.perUnitMonthlyMinor).toBe(15n);
  });
});

const ebayBase = {
  region: "US" as const,
  currency: "USD" as const,
  sellingPriceMinor: 5000n,
  shippingChargedMinor: 500n,
  quantity: 1,
  itemCostMinor: 2000n,
  shippingCostMinor: 600n,
  packagingMinor: 100n,
  advertisingMinor: 200n,
  otherExpensesMinor: 0n,
  otherFeesMinor: 0n,
  finalValueFeeBp: 1325,
  perOrderFeeMinor: 30n,
  promotedEnabled: true,
  promotedRateBp: 500,
  storeSubscriptionMonthlyMinor: 2000n,
  ordersPerMonth: 20,
  targetMarginPercent: 15,
};

describe("eBay profit", () => {
  const result = calculateEbayProfit(ebayBase);

  it("adds final value, per-order, promoted and allocated store fees", () => {
    expect(result.finalValueFeeMinor).toBe(729n); // 13.25% of 55.00 = 7.2875 → 7.29
    expect(result.promotedFeeMinor).toBe(275n); // 5% of 55.00
    expect(result.storeFeeAllocatedMinor).toBe(100n); // 20.00 ÷ 20 orders
    expect(result.totalFeesMinor).toBe(1134n);
  });

  it("produces net profit, shipping profit and break-even units", () => {
    expect(result.netProfitMinor).toBe(1466n);
    expect(result.shippingProfitMinor).toBe(-100n);
    expect(result.marginPercent).toBeCloseTo(26.65, 2);
    expect(result.breakEvenUnits).toBe(2); // 20.00 fixed ÷ 15.66 contribution
  });

  it("solves break-even and target-margin prices with promoted fees included", () => {
    expect(result.breakEvenPriceMinor).toBe(3207n);
    expect(result.recommendedPriceMinor).toBe(4040n);
  });

  it("lets the seller disable promoted listings", () => {
    const result = calculateEbayProfit({ ...ebayBase, promotedEnabled: false });
    expect(result.promotedFeeMinor).toBe(0n);
    expect(result.totalFeesMinor).toBe(859n);
  });
});

const shopifyBase = {
  region: "US" as const,
  currency: "USD" as const,
  plan: "basic" as const,
  paymentProvider: "shopify-payments" as const,
  sellingPriceMinor: 4000n,
  shippingChargedMinor: 0n,
  quantity: 1,
  productCostMinor: 1200n,
  shippingCostMinor: 700n,
  packagingMinor: 100n,
  advertisingMinor: 300n,
  otherExpensesMinor: 0n,
  paymentPercentBp: 290,
  paymentFlatMinor: 30n,
  thirdPartyFeeBp: 0,
  monthlySubscriptionMinor: 3900n,
  monthlyOrders: 50,
  otherFixedMonthlyMinor: 1000n,
  otherFeesMinor: 0n,
  targetMarginPercent: 20,
};

describe("Shopify profit", () => {
  const result = calculateShopifyProfit(shopifyBase);

  it("allocates subscription and fixed costs across monthly orders", () => {
    expect(result.paymentFeeMinor).toBe(146n); // 2.9% of 40.00 + 0.30
    expect(result.subscriptionAllocatedMinor).toBe(78n); // 39.00 ÷ 50
    expect(result.otherFixedAllocatedMinor).toBe(20n); // 10.00 ÷ 50
    expect(result.totalFeesMinor).toBe(244n);
  });

  it("computes profit, margin and break-even units", () => {
    expect(result.netProfitMinor).toBe(1456n);
    expect(result.totalExpensesMinor).toBe(2544n);
    expect(result.marginPercent).toBeCloseTo(36.4, 2);
    expect(result.breakEvenUnits).toBe(4); // 49.00 fixed ÷ 15.54 contribution
  });

  it("solves break-even and target-margin prices", () => {
    expect(result.breakEvenPriceMinor).toBe(2501n);
    expect(result.recommendedPriceMinor).toBe(3150n);
  });

  it("adds the Shopify third-party transaction fee when applicable", () => {
    const result = calculateShopifyProfit({
      ...shopifyBase,
      paymentProvider: "third-party",
      paymentPercentBp: 250,
      paymentFlatMinor: 0n,
      thirdPartyFeeBp: 200,
    });
    expect(result.paymentFeeMinor).toBe(100n);
    expect(result.thirdPartyFeeMinor).toBe(80n);
    expect(result.totalFeesMinor).toBe(278n);
    expect(result.netProfitMinor).toBe(1422n);
  });
});

describe("Shopify monthly cost", () => {
  it("totals subscription, fixed costs and projected payment fees", () => {
    const result = computeShopifyMonthlyCost({
      currency: "USD",
      monthlySubscriptionMinor: 3900n,
      otherFixedMonthlyMinor: 1000n,
      monthlyOrders: 50,
      averageOrderRevenueMinor: 4000n,
      paymentPercentBp: 290,
      paymentFlatMinor: 30n,
      paymentProvider: "shopify-payments",
      thirdPartyFeeBp: 0,
    });
    expect(result.monthlyRevenueMinor).toBe(200000n);
    expect(result.paymentFeesMinor).toBe(7300n);
    expect(result.totalMonthlyCostsMinor).toBe(12200n);
    expect(result.effectiveCostPercent).toBeCloseTo(6.1, 2);
  });
});

function fakeResult(marketplace: MarketplaceResult["marketplace"], netProfitMinor: bigint, totalFeesMinor: bigint): MarketplaceResult {
  return {
    marketplace,
    currency: "USD",
    revenueMinor: 10000n,
    feeLines: [],
    totalFeesMinor,
    costLines: [],
    totalExpensesMinor: 10000n - netProfitMinor,
    netProfitMinor,
    profitPerUnitMinor: netProfitMinor,
    marginPercent: Number(netProfitMinor) / 100,
    roiPercent: 0,
    effectiveFeePercent: Number(totalFeesMinor) / 100,
    breakEvenPriceMinor: null,
    recommendedPriceMinor: null,
    breakEvenUnits: null,
    warnings: [],
  };
}

describe("marketplace comparison", () => {
  const comparison = compareMarketplaces([
    fakeResult("etsy", 1000n, 1000n),
    fakeResult("amazon", 1500n, 1500n),
    fakeResult("ebay", 500n, 2000n),
    fakeResult("shopify", 1200n, 900n),
  ]);

  it("ranks marketplaces by net profit and calculates differences", () => {
    expect(comparison.rows.map((row) => row.marketplace)).toEqual(["amazon", "shopify", "etsy", "ebay"]);
    expect(comparison.bestProfit?.marketplace).toBe("amazon");
    expect(comparison.rows[0]?.differenceFromBestMinor).toBe(0n);
    expect(comparison.rows[1]?.differenceFromBestMinor).toBe(-300n);
    expect(comparison.rows[3]?.differenceFromBestMinor).toBe(-1000n);
    expect(comparison.rows[0]?.differenceFromEtsyMinor).toBe(500n);
    expect(comparison.spreadMinor).toBe(1000n);
  });

  it("identifies the lowest-fee marketplace", () => {
    expect(comparison.lowestFees?.marketplace).toBe("shopify");
  });

  it("warns when currencies differ", () => {
    const mixed = compareMarketplaces([
      fakeResult("etsy", 1000n, 1000n),
      { ...fakeResult("amazon", 1500n, 1500n), currency: "EUR" },
    ]);
    expect(mixed.comparable).toBe(false);
    expect(mixed.warnings.join(" ")).toMatch(/different currencies/i);
  });
});
