import { describe, expect, it } from "vitest";
import { computeDiscount } from "@/lib/calculators/discount";

const base = {
  basePriceMinor: 2500n,
  discountPercent: 20,
  quantity: 1,
  shippingChargedMinor: 0n,
  shippingActualMinor: 0n,
  costsMinor: 700n,
  rateSumBp: 950,
  flatFeesMinor: 45n,
};

describe("discounted product economics", () => {
  const result = computeDiscount(base);

  it("computes the discounted price", () => {
    expect(result.discountedPriceMinor).toBe(2000n);
  });

  it("recomputes fees on the discounted revenue", () => {
    expect(result.originalFeesMinor).toBe(283n); // 9.5% × 25.00 = 2.38 + 0.45
    expect(result.discountedFeesMinor).toBe(235n); // 9.5% × 20.00 = 1.90 + 0.45
  });

  it("shows the profit difference between regular and discounted sales", () => {
    expect(result.originalProfitMinor).toBe(1517n); // 2500 − 283 − 700
    expect(result.discountedProfitMinor).toBe(1065n); // 2000 − 235 − 700
    expect(result.profitDifferenceMinor).toBe(452n);
  });

  it("tracks margins on both prices", () => {
    expect(result.originalMarginPercent).toBeCloseTo(60.68, 2);
    expect(result.discountedMarginPercent).toBeCloseTo(53.25, 2);
    expect(result.stillProfitable).toBe(true);
  });
});

describe("deep discounts", () => {
  it("keeps rounding half-up on odd prices", () => {
    const result = computeDiscount({ ...base, basePriceMinor: 1999n, discountPercent: 15 });
    // 1999 × 0.85 = 1699.15 → 1699
    expect(result.discountedPriceMinor).toBe(1699n);
  });

  it("reports losses when a 100% discount gives the product away", () => {
    const result = computeDiscount({ ...base, discountPercent: 100 });
    expect(result.discountedPriceMinor).toBe(0n);
    expect(result.discountedProfitMinor).toBe(-745n); // 0 − 45 − 700
    expect(result.stillProfitable).toBe(false);
    expect(result.profitDifferenceMinor).toBe(2262n);
  });

  it("rejects invalid discounts", () => {
    expect(() => computeDiscount({ ...base, discountPercent: 101 })).toThrow();
    expect(() => computeDiscount({ ...base, discountPercent: -1 })).toThrow();
  });

  it("handles a zero-discount comparison", () => {
    const result = computeDiscount({ ...base, discountPercent: 0 });
    expect(result.discountedPriceMinor).toBe(result.originalPriceMinor);
    expect(result.profitDifferenceMinor).toBe(0n);
  });
});
