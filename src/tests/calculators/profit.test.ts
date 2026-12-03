import { describe, expect, it } from "vitest";
import { calculateEtsyFees, type EtsyFeeInput } from "@/lib/calculators/etsy-fees";
import { computeProfit, keptPer100Sentence } from "@/lib/calculators/profit";

function usFees(overrides: Partial<EtsyFeeInput> = {}) {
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

function profitInput(fees: ReturnType<typeof calculateEtsyFees>, overrides = {}) {
  return computeProfit({
    fees,
    quantity: 1,
    productCostMinor: 600n,
    materialsMinor: 0n,
    packagingMinor: 100n,
    shippingActualMinor: 420n,
    laborMinutes: 30,
    hourlyRateMinor: 1800n, // $18.00/h
    otherExpensesMinor: 0n,
    advertisingSpendMinor: 0n,
    ...overrides,
  });
}

describe("US seller profit", () => {
  const fees = usFees();
  const result = profitInput(fees);

  it("computes revenue, expenses and net profit", () => {
    expect(result.revenueMinor).toBe(2950n);
    expect(result.totalFeesMinor).toBe(326n);
    expect(result.productCostsMinor).toBe(700n); // 600 + 0 materials + 100 packaging
    expect(result.laborMinor).toBe(900n); // $18 × 0.5h
    expect(result.shippingCostMinor).toBe(420n);
    expect(result.totalExpensesMinor).toBe(2346n);
    expect(result.netProfitMinor).toBe(604n);
  });

  it("derives margin, per-item profit, proceeds and expense share", () => {
    expect(result.marginPercent).toBeCloseTo(20.47, 2);
    expect(result.profitPerItemMinor).toBe(604n);
    expect(result.proceedsMinor).toBe(2624n); // revenue − fees
    expect(result.expensePercent).toBeCloseTo(79.53, 2);
    expect(result.isProfitable).toBe(true);
  });

  it("explains profit per $100 of revenue", () => {
    expect(keptPer100Sentence(result.netProfitMinor, result.revenueMinor, "USD")).toBe("$20.47");
  });

  it("scales costs and revenue with quantity while flat fees stay per order", () => {
    const multi = profitInput(
      usFees({ quantity: 2 }),
      { quantity: 2, packagingMinor: 100n },
    );
    // Revenue 2×25 + 4.50 = 54.50; tx 6.5% = 3.54; proc 3% = 1.64 + 0.25; listing 0.20
    expect(multi.totalFeesMinor).toBe(563n);
    expect(multi.productCostsMinor).toBe(1300n); // (600+0)×2 + 100
    expect(multi.laborMinor).toBe(1800n);
    expect(multi.netProfitMinor).toBe(1367n); // 5450 − 563 − 1300 − 1800 − 420
    expect(multi.profitPerItemMinor).toBe(683n); // truncated 1367/2
  });
});

describe("negative-profit scenario", () => {
  it("reports a loss with negative margin and red tone data", () => {
    const result = profitInput(usFees(), { productCostMinor: 3000n });
    expect(result.netProfitMinor).toBe(-1796n);
    expect(result.marginPercent).toBeCloseTo(-60.88, 2);
    expect(result.isProfitable).toBe(false);
    expect(result.profitPerItemMinor).toBe(-1796n);
  });
});

describe("zero-cost scenario", () => {
  it("profit equals revenue minus fees when all costs are zero", () => {
    const result = profitInput(usFees(), {
      productCostMinor: 0n,
      packagingMinor: 0n,
      shippingActualMinor: 0n,
      laborMinutes: 0,
      hourlyRateMinor: 0n,
    });
    expect(result.netProfitMinor).toBe(2624n);
    expect(result.totalExpensesMinor).toBe(326n);
  });
});

describe("advertising and other expenses", () => {
  it("subtracts advertising spend and other expenses", () => {
    const result = profitInput(usFees(), {
      advertisingSpendMinor: 100n,
      otherExpensesMinor: 50n,
    });
    expect(result.advertisingMinor).toBe(100n);
    expect(result.otherCostsMinor).toBe(50n);
    expect(result.netProfitMinor).toBe(454n); // 604 − 100 − 50
  });

  it("keeps expense lines for non-zero categories only", () => {
    const result = profitInput(usFees());
    expect(result.expenseLines.map((l) => l.kind)).toEqual(
      expect.arrayContaining(["fees", "product", "labor", "shipping"]),
    );
    expect(result.expenseLines.find((l) => l.kind === "advertising")).toBeUndefined();
  });
});

describe("handmade product with labor and materials", () => {
  it("covers labor time at the hourly rate", () => {
    const result = profitInput(usFees(), {
      productCostMinor: 0n,
      materialsMinor: 450n,
      laborMinutes: 45,
      hourlyRateMinor: 2000n, // $20/h → 15.00 labor
    });
    // labor = 20 × 45/60 = 15.00
    expect(result.laborMinor).toBe(1500n);
    // revenue 2950 − fees 326 − (450 materials + 100 packaging) − 1500 labor − 420 shipping
    expect(result.netProfitMinor).toBe(154n);
  });

  it("rounds odd labor fractions half-up", () => {
    const result = profitInput(usFees(), { laborMinutes: 7, hourlyRateMinor: 999n });
    // 999 × 7/60 = 116.55 → 116.55 → 117 cents
    expect(result.laborMinor).toBe(117n);
  });
});

describe("digital product with zero shipping", () => {
  it("computes profit without any shipping line", () => {
    const fees = usFees({ digitalProduct: true, shippingChargedMinor: 0n });
    const result = profitInput(fees, {
      shippingActualMinor: 0n,
      packagingMinor: 0n,
      productCostMinor: 0n,
      materialsMinor: 0n,
      laborMinutes: 0,
      hourlyRateMinor: 0n,
    });
    expect(result.revenueMinor).toBe(2500n);
    expect(result.netProfitMinor).toBe(2217n); // 2500 − 283 fees
    expect(result.shippingCostMinor).toBe(0n);
  });
});

describe("seller proceeds vs accounting profit", () => {
  it("distinguishes proceeds (revenue − fees) from net profit", () => {
    const result = profitInput(usFees());
    expect(result.proceedsMinor).toBe(2624n);
    expect(result.netProfitMinor).toBe(604n);
    expect(result.netProfitMinor).toBeLessThan(result.proceedsMinor);
  });
});
