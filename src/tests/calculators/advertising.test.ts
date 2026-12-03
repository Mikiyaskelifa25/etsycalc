import { describe, expect, it } from "vitest";
import { computeRoas } from "@/lib/calculators/advertising";

const base = {
  adSpendMinor: 500n, // $5.00 ad spend
  attributedRevenueMinor: 2500n, // $25.00 attributed revenue
  attributedOrders: 10,
  productCostsMinor: 700n,
  feesMinor: 283n,
};

describe("ROAS calculations", () => {
  const result = computeRoas(base);

  it("computes ROAS as revenue ÷ spend", () => {
    expect(result.roas).toBeCloseTo(5.0, 6);
    expect(result.hasSpend).toBe(true);
  });

  it("computes the advertising cost percentage (ACOS)", () => {
    expect(result.acosPercent).toBeCloseTo(20.0, 6);
  });

  it("computes the advertising cost per sale", () => {
    expect(result.costPerSaleMinor).toBe(50n); // $5 / 10 sales
  });

  it("computes profit after advertising", () => {
    expect(result.profitAfterAdsMinor).toBe(1017n); // 2500 − 700 − 283 − 500
  });

  it("computes the break-even ROAS and spend", () => {
    expect(result.breakEvenAdSpendMinor).toBe(1517n); // max spend before losing money
    expect(result.breakEvenRoas).toBeCloseTo(2500 / 1517, 4); // ≈ 1.648
  });
});

describe("zero-advertising-spend scenario", () => {
  it("treats ROAS as undefined rather than zero", () => {
    const result = computeRoas({ ...base, adSpendMinor: 0n });
    expect(result.hasSpend).toBe(false);
    expect(result.roas).toBeNull();
    expect(result.costPerSaleMinor).toBeNull();
    expect(result.acosPercent).toBeNull();
    expect(result.profitAfterAdsMinor).toBe(1517n);
  });
});

describe("unprofitable-before-ads scenario", () => {
  it("flags orders that cannot support any advertising", () => {
    const result = computeRoas({
      ...base,
      productCostsMinor: 2400n,
      feesMinor: 283n,
      adSpendMinor: 100n,
    });
    // 2500 − 2400 − 283 = −183 → no room for ads
    expect(result.adsCannotBeProfitable).toBe(true);
    expect(result.breakEvenRoas).toBeNull();
    expect(result.breakEvenAdSpendMinor).toBe(0n);
    expect(result.profitAfterAdsMinor).toBe(-283n);
  });
});

describe("revenue-based ROAS vs profit", () => {
  it("shows that a healthy ROAS can still lose money", () => {
    const result = computeRoas({
      ...base,
      adSpendMinor: 2000n,
      attributedRevenueMinor: 2500n,
      productCostsMinor: 700n,
      feesMinor: 283n,
    });
    // ROAS 1.25 looks acceptable; profit after ads is negative
    expect(result.roas).toBeCloseTo(1.25, 6);
    expect(result.profitAfterAdsMinor).toBe(-483n);
  });
});
