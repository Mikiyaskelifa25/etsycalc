import { describe, expect, it } from "vitest";
import { solvePrice } from "@/lib/calculators/pricing";

/**
 * Shared scenario (US seller): rateSum = 6.5% transaction + 3% processing = 950bp;
 * flat fees = $0.25 processing flat + $0.20 listing = $0.45; item costs $7.00;
 * shipping charged $4.50, shipping actual $4.20; labor $9.00.
 */
const base = {
  rateSumBp: 950,
  flatFeesMinor: 45n,
  itemCostsMinor: 700n,
  shippingChargedMinor: 450n,
  shippingActualMinor: 420n,
  otherCostsMinor: 900n,
  quantity: 1,
};

describe("fixed profit mode", () => {
  it("recommends a price that achieves the target profit", () => {
    const result = solvePrice({ ...base, mode: "fixed", targetProfitMinor: 500n });
    expect(result.recommendedPriceMinor).toBe(2385n); // (500+2065)/0.905 − 450 = 2384.25 → 2385
    expect(result.error).toBeNull();
    // Verification at the recommended price: revenue 28.35, fees 3.14, costs 20.20
    expect(result.revenueMinor).toBe(2835n);
    expect(result.feesMinor).toBe(314n);
    expect(result.profitMinor).toBe(501n); // ≥ target thanks to ceiling
    expect(result.marginPercent).toBeCloseTo(17.67, 2);
  });

  it("works for digital products without shipping", () => {
    const result = solvePrice({
      rateSumBp: 950,
      flatFeesMinor: 45n,
      itemCostsMinor: 0n,
      shippingChargedMinor: 0n,
      shippingActualMinor: 0n,
      otherCostsMinor: 100n, // amortized design cost
      quantity: 1,
      mode: "fixed",
      targetProfitMinor: 500n,
    });
    expect(result.recommendedPriceMinor).toBe(713n); // 645/0.905 = 712.7 → 713
    expect(result.profitMinor).toBe(500n);
  });

  it("scales with quantity", () => {
    const result = solvePrice({
      ...base,
      itemCostsMinor: 1400n,
      quantity: 2,
      mode: "fixed",
      targetProfitMinor: 500n,
    });
    // (500 + 45 + 1400 + 420 + 900)/0.905 − 450)/2 = (3265/0.905 − 450)/2 = (3607.7−450)/2 = 1578.87
    expect(result.recommendedPriceMinor).toBe(1579n);
    // Verify: revenue 2×15.79+4.50 = 36.08; fees 9.5% = 3.43 + 0.45; costs = 14+4.20+9 = 27.20
    expect(result.profitMinor).toBe(500n);
  });
});

describe("margin mode", () => {
  it("recommends a price that achieves the target margin", () => {
    const result = solvePrice({ ...base, mode: "margin", targetMarginPercent: 25 });
    expect(result.recommendedPriceMinor).toBe(2703n); // (2065/0.655 − 450) = 2702.67 → 2703
    expect(result.error).toBeNull();
    expect(result.profitMinor).toBe(788n);
    expect(result.marginPercent).toBeCloseTo(25.0, 1);
  });

  it("rejects margins that are impossible given the fee rates", () => {
    const result = solvePrice({ ...base, mode: "margin", targetMarginPercent: 97 });
    expect(result.recommendedPriceMinor).toBeNull();
    expect(result.error).not.toBeNull();
  });

  it("rejects margins of 100% or more", () => {
    const result = solvePrice({ ...base, mode: "margin", targetMarginPercent: 100 });
    expect(result.recommendedPriceMinor).toBeNull();
    expect(result.error).not.toBeNull();
  });
});

describe("edge cases", () => {
  it("flags combined fee rates above 90%", () => {
    const result = solvePrice({ ...base, rateSumBp: 9500, mode: "fixed", targetProfitMinor: 100n });
    expect(result.recommendedPriceMinor).toBeNull();
    expect(result.error).not.toBeNull();
  });

  it("handles targets already covered by the shipping charge", () => {
    const result = solvePrice({
      ...base,
      mode: "fixed",
      targetProfitMinor: 0n,
      shippingChargedMinor: 100000n,
      shippingActualMinor: 0n,
      itemCostsMinor: 0n,
      otherCostsMinor: 0n,
      flatFeesMinor: 0n,
      rateSumBp: 0,
    });
    // Shipping charged exceeds everything — recommended price would be negative.
    expect(result.recommendedPriceMinor).toBeNull();
    expect(result.error).toContain("shipping");
  });

  it("solves break-even pricing with a zero target", () => {
    const result = solvePrice({ ...base, mode: "fixed", targetProfitMinor: 0n });
    // (0 + 2065)/0.905 − 450 = 2281.77 − 450 = 1831.77 → 1832
    expect(result.recommendedPriceMinor).toBe(1832n);
    expect(result.profitMinor).toBeGreaterThanOrEqual(0n);
  });
});
