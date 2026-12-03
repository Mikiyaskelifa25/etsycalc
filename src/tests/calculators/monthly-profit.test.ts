import { describe, expect, it } from "vitest";
import { computeMonthlyProfit } from "@/lib/calculators/monthly-profit";

const base = {
  ordersPerMonth: 100,
  averageOrderRevenueMinor: 2500n,
  averageProductCostMinor: 700n,
  feeRateBp: 950,
  flatFeePerOrderMinor: 45n,
  adsSpendMinor: 5000n,
  fixedMonthlyCostMinor: 10000n,
  otherMonthlyMinor: 0n,
};

describe("monthly profit", () => {
  const result = computeMonthlyProfit(base);

  it("scales revenue, fees and costs across the month", () => {
    expect(result.revenueMinor).toBe(250000n); // $2,500.00
    expect(result.feesMinor).toBe(28250n); // 9.5% × 2500 + 45×100 = 237.5+45 per order
    expect(result.productCostsMinor).toBe(70000n);
    expect(result.totalExpensesMinor).toBe(113250n);
  });

  it("computes net profit, margin, per-order profit and yearly projection", () => {
    expect(result.netProfitMinor).toBe(136750n); // $1,367.50
    expect(result.marginPercent).toBeCloseTo(54.7, 1);
    expect(result.profitPerOrderMinor).toBe(1367n); // truncated display value
    expect(result.yearlyProfitMinor).toBe(1641000n); // $16,410.00
  });
});

describe("monthly edge cases", () => {
  it("handles zero orders as a fixed-cost loss", () => {
    const result = computeMonthlyProfit({ ...base, ordersPerMonth: 0 });
    expect(result.revenueMinor).toBe(0n);
    expect(result.netProfitMinor).toBe(-15000n); // ads + fixed costs
    expect(result.marginPercent).toBe(0);
    expect(result.profitPerOrderMinor).toBe(0n);
  });

  it("rejects invalid order counts", () => {
    expect(() => computeMonthlyProfit({ ...base, ordersPerMonth: -1 })).toThrow();
    expect(() => computeMonthlyProfit({ ...base, ordersPerMonth: 1.5 })).toThrow();
  });

  it("projects losses into the yearly figure", () => {
    const result = computeMonthlyProfit({
      ...base,
      ordersPerMonth: 10,
      fixedMonthlyCostMinor: 50000n,
    });
    // Revenue 250 − fees 9.5% (23.75) − flat 4.50 − costs 70 − ads 50 − fixed 500 = −398.25
    expect(result.netProfitMinor).toBe(-39825n);
    expect(result.yearlyProfitMinor).toBe(-477900n);
  });
});
