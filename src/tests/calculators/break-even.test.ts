import { describe, expect, it } from "vitest";
import { computeBreakEven } from "@/lib/calculators/break-even";

const base = {
  startupCostMinor: 50000n, // $500 of equipment and supplies
  fixedMonthlyCostMinor: 2000n, // $20/month subscriptions
  priceMinor: 2500n,
  quantityPerOrder: 1,
  shippingChargedMinor: 0n,
  shippingActualMinor: 0n,
  itemCostsMinor: 700n,
  otherVariableMinor: 0n,
  rateSumBp: 950,
  flatFeesMinor: 45n,
  expectedOrdersPerMonth: 40,
};

describe("break-even orders and revenue", () => {
  const result = computeBreakEven(base);

  it("computes the contribution per order", () => {
    // Revenue 25.00 − 9.5% fees (2.38) − flat 0.45 − item costs 7.00 = 15.17
    expect(result.contributionPerOrderMinor).toBe(1517n);
  });

  it("computes break-even orders and revenue", () => {
    expect(result.breakEvenOrders).toBe(33); // ceil(500/15.17) = 33
    expect(result.breakEvenRevenueMinor).toBe(82500n); // 33 × $25
  });

  it("estimates time to break even from the sales assumption", () => {
    // Monthly contribution 15.17 × 40 − 20 = 586.80 → 14.67/order
    expect(result.contributionWithFixedMinor).toBe(1467n);
    expect(result.breakEvenOrdersWithFixed).toBe(35); // ceil(500/14.67)
    expect(result.monthsToBreakEven).toBe(0.9);
  });

  it("reports plain break-even even without a sales assumption", () => {
    const result = computeBreakEven({ ...base, expectedOrdersPerMonth: null });
    expect(result.breakEvenOrders).toBe(33);
    expect(result.monthsToBreakEven).toBeNull();
  });
});

describe("infeasible scenarios", () => {
  it("flags orders that lose money before fixed costs", () => {
    const result = computeBreakEven({ ...base, priceMinor: 700n });
    expect(result.infeasibleReason).toContain("loses money");
    expect(result.breakEvenOrders).toBeNull();
  });

  it("flags fixed costs that exceed contribution at the sales rate", () => {
    const result = computeBreakEven({ ...base, expectedOrdersPerMonth: 1, fixedMonthlyCostMinor: 200000n });
    expect(result.infeasibleReason).toContain("fixed monthly costs");
    expect(result.breakEvenOrdersWithFixed).toBeNull();
    // Plain contribution-based break-even still works
    expect(result.breakEvenOrders).toBe(33);
  });
});

describe("edge cases", () => {
  it("handles zero startup costs", () => {
    const result = computeBreakEven({ ...base, startupCostMinor: 0n });
    expect(result.breakEvenOrders).toBe(0);
    expect(result.breakEvenRevenueMinor).toBe(0n);
    expect(result.monthsToBreakEven).toBe(0);
  });

  it("handles multi-item orders", () => {
    const result = computeBreakEven({
      ...base,
      quantityPerOrder: 2,
      itemCostsMinor: 700n,
      startupCostMinor: 12320n, // $123.20
    });
    // Revenue 50 − 9.5% (4.75) − 0.45 − 14 = 30.80
    expect(result.contributionPerOrderMinor).toBe(3080n);
    expect(result.breakEvenOrders).toBe(4); // 123.20 / 30.80 = 4
  });

  it("treats shipping correctly on both sides", () => {
    const result = computeBreakEven({
      ...base,
      shippingChargedMinor: 450n,
      shippingActualMinor: 420n,
      startupCostMinor: 30340n,
    });
    // Revenue 29.50 − 9.5% (2.80) − 0.45 − 7.00 − 4.20 = 15.05
    expect(result.contributionPerOrderMinor).toBe(1505n);
    expect(result.breakEvenOrders).toBe(21); // ceil(303.40/15.05) = 21
  });
});
