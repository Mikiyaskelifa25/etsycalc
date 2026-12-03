import { describe, expect, it } from "vitest";
import {
  absMinor,
  formatBp,
  formatMoney,
  minMinor,
  maxMinor,
  mulBasisPoints,
  mulDivRound,
  parseAmountToMinor,
  parsePercentToBp,
  percentOf,
} from "@/lib/money";

describe("parseAmountToMinor", () => {
  it("parses plain and formatted amounts", () => {
    expect(parseAmountToMinor("25", "USD")).toBe(2500n);
    expect(parseAmountToMinor("1,234.5", "USD")).toBe(123450n);
    expect(parseAmountToMinor("$25.99", "USD")).toBe(2599n);
    expect(parseAmountToMinor("£12", "GBP")).toBe(1200n);
    expect(parseAmountToMinor(".99", "USD")).toBe(99n);
    expect(parseAmountToMinor("25.", "USD")).toBe(2500n);
  });

  it("parses numeric input", () => {
    expect(parseAmountToMinor(25, "USD")).toBe(2500n);
    expect(parseAmountToMinor(12.5, "USD")).toBe(1250n);
  });

  it("rounds excess decimals half-up", () => {
    expect(parseAmountToMinor("12.345", "USD")).toBe(1235n); // 12.345 → 12.35
    expect(parseAmountToMinor("12.344", "USD")).toBe(1234n); // 12.344 → 12.34
  });

  it("handles negatives", () => {
    expect(parseAmountToMinor("-5.00", "USD")).toBe(-500n);
  });

  it("rejects invalid input", () => {
    expect(parseAmountToMinor("abc", "USD")).toBeNull();
    expect(parseAmountToMinor("", "USD")).toBeNull();
    expect(parseAmountToMinor("   ", "USD")).toBeNull();
    expect(parseAmountToMinor("1.2.3", "USD")).toBeNull();
    expect(parseAmountToMinor("1e5", "USD")).toBeNull();
    expect(parseAmountToMinor("-abc", "USD")).toBeNull();
    expect(parseAmountToMinor("99999999999", "USD")).toBeNull(); // above cap
  });

  it("handles zero-decimal currencies strictly", () => {
    expect(parseAmountToMinor("3000", "JPY")).toBe(3000n);
    expect(parseAmountToMinor("3.5", "JPY")).toBeNull();
    expect(parseAmountToMinor("3.000", "JPY")).toBe(3n);
    expect(parseAmountToMinor("11500", "VND")).toBe(11500n);
  });
});

describe("parsePercentToBp", () => {
  it("converts percentages to basis points", () => {
    expect(parsePercentToBp("6.5")).toBe(650);
    expect(parsePercentToBp("4.35")).toBe(435);
    expect(parsePercentToBp("100")).toBe(10000);
    expect(parsePercentToBp("0")).toBe(0);
    expect(parsePercentToBp("6.5%")).toBe(650);
    expect(parsePercentToBp(3)).toBe(300);
  });

  it("rounds the third decimal half-up", () => {
    expect(parsePercentToBp("0.325")).toBe(33);
    expect(parsePercentToBp("0.324")).toBe(32);
  });

  it("rejects out-of-range and invalid values", () => {
    expect(parsePercentToBp("101")).toBeNull();
    expect(parsePercentToBp("abc")).toBeNull();
    expect(parsePercentToBp("-5")).toBeNull();
    expect(parsePercentToBp("100", { max: 50 })).toBeNull();
    expect(parsePercentToBp("45", { max: 50 })).toBe(4500);
  });
});

describe("mulBasisPoints / mulDivRound", () => {
  it("multiplies and rounds half-up to the minor unit", () => {
    expect(mulBasisPoints(2500n, 650)).toBe(163n); // 6.5% × $25 = 1.625 → 1.63
    expect(mulBasisPoints(2950n, 650)).toBe(192n); // 6.5% × $29.50 = 1.9175 → 1.92
    expect(mulBasisPoints(2950n, 300)).toBe(89n); // 3% × $29.50 = 0.885 → 0.89
    expect(mulBasisPoints(2950n, 400)).toBe(118n); // exact
    expect(mulBasisPoints(2950n, 1500)).toBe(443n); // 442.5 → 443
    expect(mulBasisPoints(2500n, 50)).toBe(13n); // 12.5 → 13
    expect(mulBasisPoints(2500n, 48)).toBe(12n); // exact
  });

  it("rounds negatives away from zero", () => {
    expect(mulBasisPoints(-2500n, 650)).toBe(-163n);
  });

  it("handles labor-style division", () => {
    expect(mulDivRound(1800n, 30n, 60n)).toBe(900n); // $18/h × 0.5h = $9
    expect(mulDivRound(1666n, 21n, 60n)).toBe(583n); // 16.66 × 21/60 = 5.8310
    expect(mulDivRound(999n, 7n, 60n)).toBe(117n); // 116.55 → 117 (half-up)
    expect(() => mulDivRound(100n, 1n, 0n)).toThrow();
  });
});

describe("formatting helpers", () => {
  it("formats money with currency symbols", () => {
    expect(formatMoney(1625n, "USD")).toBe("$16.25");
    expect(formatMoney(3000n, "JPY")).toBe("¥3,000");
    expect(formatMoney(2500n, "GBP")).toBe("£25.00");
    expect(formatMoney(12345n, "EUR")).toBe("€123.45");
    expect(formatMoney(500n, "USD", { signed: true })).toBe("+$5.00");
    expect(formatMoney(-500n, "USD")).toBe("-$5.00");
  });

  it("formats basis points as percentages", () => {
    expect(formatBp(650)).toBe("6.5%");
    expect(formatBp(114)).toBe("1.14%");
    expect(formatBp(500)).toBe("5%");
    expect(formatBp(48)).toBe("0.48%");
  });

  it("computes display percentages with zero-division guards", () => {
    expect(percentOf(326n, 2950n)).toBeCloseTo(11.05, 2);
    expect(percentOf(0n, 0n)).toBe(0);
    expect(percentOf(100n, 0n)).toBe(0);
  });

  it("min/max/abs work on minor units", () => {
    expect(minMinor(100n, 200n)).toBe(100n);
    expect(maxMinor(100n, 200n)).toBe(200n);
    expect(absMinor(-123n)).toBe(123n);
  });
});
