import { describe, expect, it } from "vitest";
import { getCurrencyWarnings } from "@/lib/calculators/currency";
import { parseMoneyField, parseIntField, parsePercentField } from "@/lib/calculators/validation";

describe("cross-currency warnings", () => {
  it("warns when the listing currency differs from the account currency", () => {
    const warnings = getCurrencyWarnings({
      countryCode: "DE",
      paymentsCurrency: "EUR",
      listingCurrency: "USD",
      orderCurrency: "EUR",
      processingFlatCurrency: "EUR",
    });
    expect(warnings.map((w) => w.code)).toEqual(
      expect.arrayContaining(["listing-currency-differs", "listing-fee-usd"]),
    );
    expect(warnings.map((w) => w.code)).not.toContain("order-currency-differs");
    expect(warnings.map((w) => w.code)).not.toContain("flat-fee-currency");
  });

  it("warns when the flat fee currency differs from the reporting currency", () => {
    const warnings = getCurrencyWarnings({
      countryCode: "JP",
      paymentsCurrency: "JPY",
      listingCurrency: "JPY",
      orderCurrency: "JPY",
      processingFlatCurrency: "USD",
    });
    expect(warnings.map((w) => w.code)).toContain("flat-fee-currency");
  });

  it("warns about international processing when the buyer pays in another currency", () => {
    const warnings = getCurrencyWarnings({
      countryCode: "AU",
      paymentsCurrency: "AUD",
      listingCurrency: "AUD",
      orderCurrency: "USD",
      processingFlatCurrency: "AUD",
    });
    expect(warnings.map((w) => w.code)).toContain("order-currency-differs");
  });

  it("warns for countries outside the verified dataset", () => {
    const warnings = getCurrencyWarnings({
      countryCode: "XX",
      paymentsCurrency: "USD",
      listingCurrency: "USD",
      orderCurrency: "USD",
      processingFlatCurrency: null,
    });
    expect(warnings.map((w) => w.code)).toContain("unverified-country");
  });
});

describe("field validation", () => {
  it("parses money fields with inline errors", () => {
    expect(parseMoneyField("25.50", "USD")).toEqual({ value: 2550n, error: null });
    expect(parseMoneyField("", "USD")).toEqual({ value: 0n, error: null });
    expect(parseMoneyField("abc", "USD").error).toContain("valid amount");
    expect(parseMoneyField("-5", "USD").error).toContain("negative");
    expect(parseMoneyField("25.50", "JPY").error).not.toBeNull(); // zero-decimal currency
  });

  it("parses percent fields", () => {
    expect(parsePercentField("6.5")).toEqual({ value: 650, error: null });
    expect(parsePercentField("120").error).not.toBeNull();
  });

  it("parses integer fields with bounds", () => {
    expect(parseIntField("3")).toEqual({ value: 3, error: null });
    // Out-of-bounds values fall back to the default and surface an inline error
    const zero = parseIntField("0", { min: 1, defaultValue: 1 });
    expect(zero.value).toBe(1);
    expect(zero.error).toContain("between");
    expect(parseIntField("abc").error).toContain("whole number");
    expect(parseIntField("100000", { max: 10000 }).error).toContain("between");
  });
});
