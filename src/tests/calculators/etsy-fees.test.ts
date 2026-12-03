import { describe, expect, it } from "vitest";
import {
  COUNTRY_FEES,
  ETSY_TRANSACTION_FEE_BP,
  OFFSITE_ADS,
  defaultProcessingRate,
  getCountryFees,
} from "@/config/etsy-fees";
import {
  CalculatorInputError,
  calculateEtsyFees,
  type EtsyFeeInput,
  type FeeKind,
} from "@/lib/calculators/etsy-fees";
import { mulBasisPoints } from "@/lib/money";

function baseInput(overrides: Partial<EtsyFeeInput> = {}): EtsyFeeInput {
  return {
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
  };
}

function lineFor(result: ReturnType<typeof calculateEtsyFees>, kind: FeeKind) {
  return result.lines.find((l) => l.kind === kind);
}

describe("US seller with a basic physical product", () => {
  const result = calculateEtsyFees(baseInput());
  it("computes the order total including shipping", () => {
    expect(result.orderTotalMinor).toBe(2950n);
  });
  it("charges 6.5% transaction fee on the order total", () => {
    expect(lineFor(result, "transaction")?.amountMinor).toBe(192n); // 191.75 → 1.92
  });
  it("charges 3% + $0.25 US processing", () => {
    expect(lineFor(result, "processing")?.amountMinor).toBe(114n); // 88.5 → 0.89 + 0.25
  });
  it("includes the $0.20 listing fee", () => {
    expect(lineFor(result, "listing")?.amountMinor).toBe(20n);
  });
  it("sums fee lines into the total", () => {
    expect(result.totalFeesMinor).toBe(326n);
    expect(result.lines.reduce((a, l) => a + l.amountMinor, 0n)).toBe(result.totalFeesMinor);
  });
  it("reports the effective fee rate", () => {
    expect(result.effectiveFeePercent).toBeCloseTo(11.05, 2);
  });
  it("has no warnings for a USD order in the US", () => {
    expect(result.warnings).toHaveLength(0);
  });
});

describe("UK seller with a GBP order", () => {
  const result = calculateEtsyFees(
    baseInput({ countryCode: "GB", paymentsCurrency: "GBP", orderCurrency: "GBP", shippingChargedMinor: 0n }),
  );
  it("charges 4% + £0.20 processing", () => {
    expect(lineFor(result, "processing")?.amountMinor).toBe(120n);
  });
  it("charges 6.5% transaction fee", () => {
    expect(lineFor(result, "transaction")?.amountMinor).toBe(163n); // 162.5 → 163
  });
  it("adds the 0.48% UK Regulatory Operating Fee", () => {
    expect(lineFor(result, "regulatory")?.amountMinor).toBe(12n);
  });
  it("totals correctly and explains the USD listing fee", () => {
    expect(result.totalFeesMinor).toBe(315n); // 163 + 120 + 12 + 20
    expect(lineFor(result, "listing")?.note).toContain("US$0.20");
  });
});

describe("Country-specific payment processing rates", () => {
  it("Germany charges 4% + €0.30 and no regulatory fee", () => {
    const result = calculateEtsyFees(
      baseInput({ countryCode: "DE", paymentsCurrency: "EUR", orderCurrency: "EUR" }),
    );
    expect(lineFor(result, "processing")?.amountMinor).toBe(148n); // 118 + 30
    expect(lineFor(result, "regulatory")).toBeUndefined();
    expect(result.totalFeesMinor).toBe(360n); // 192 + 148 + 20
  });

  it("France adds the 1.14% Regulatory Operating Fee", () => {
    const result = calculateEtsyFees(
      baseInput({ countryCode: "FR", paymentsCurrency: "EUR", orderCurrency: "EUR", shippingChargedMinor: 0n }),
    );
    expect(lineFor(result, "regulatory")?.amountMinor).toBe(29n); // 1.14% × 25.00 = 0.285
    expect(result.totalFeesMinor).toBe(342n); // 163 + 130 + 29 + 20
  });

  it("Canada switches between domestic and international rates", () => {
    const domestic = calculateEtsyFees(
      baseInput({ countryCode: "CA", paymentsCurrency: "CAD", orderCurrency: "CAD", shippingChargedMinor: 0n }),
    );
    const international = calculateEtsyFees(
      baseInput({ countryCode: "CA", paymentsCurrency: "CAD", orderCurrency: "USD", shippingChargedMinor: 0n }),
    );
    expect(lineFor(domestic, "processing")?.amountMinor).toBe(100n); // 3% + 0.25
    expect(lineFor(international, "processing")?.amountMinor).toBe(125n); // 4% + 0.25
    expect(lineFor(international, "processing")?.note).toContain("International rate");
    expect(lineFor(domestic, "processing")?.note).toContain("Domestic rate");
  });

  it("Australia applies domestic/international splits the same way", () => {
    const country = getCountryFees("AU");
    expect(country).not.toBeNull();
    const dom = defaultProcessingRate(country!, "AUD");
    const intl = defaultProcessingRate(country!, "GBP");
    expect(dom.percentBp).toBe(300);
    expect(intl.percentBp).toBe(400);
  });

  it("picks domestic vs international by payment currency", () => {
    const country = getCountryFees("NZ")!;
    expect(defaultProcessingRate(country, "NZD").percentBp).toBe(300);
    expect(defaultProcessingRate(country, "EUR").percentBp).toBe(400);
  });

  it("keeps the transaction fee identical across countries", () => {
    expect(ETSY_TRANSACTION_FEE_BP).toBe(650);
  });
});

describe("Offsite Ads", () => {
  it("adds a 15% fee for sellers below the threshold", () => {
    const result = calculateEtsyFees(
      baseInput({ offsiteAds: { enabled: true, rateBp: 1500, thresholdReached: false } }),
    );
    expect(result.offsiteAdsFeeMinor).toBe(443n); // 442.5 → 443
  });

  it("adds a 12% fee once the threshold is reached", () => {
    const result = calculateEtsyFees(
      baseInput({ offsiteAds: { enabled: true, rateBp: 1200, thresholdReached: true } }),
    );
    expect(result.offsiteAdsFeeMinor).toBe(354n);
  });

  it("caps the fee at $100 for USD orders", () => {
    const result = calculateEtsyFees(
      baseInput({
        itemPriceMinor: 200000n,
        offsiteAds: { enabled: true, rateBp: 1500, thresholdReached: false },
      }),
    );
    expect(result.offsiteAdsFeeMinor).toBe(OFFSITE_ADS.maxFeePerOrderMinor); // $100.00
    expect(lineFor(result, "offsite-ads")?.note).toContain("Capped");
  });

  it("notes the USD cap without converting for non-USD orders", () => {
    const result = calculateEtsyFees(
      baseInput({
        countryCode: "GB",
        paymentsCurrency: "GBP",
        orderCurrency: "GBP",
        shippingChargedMinor: 0n,
        offsiteAds: { enabled: true, rateBp: 1500, thresholdReached: false },
      }),
    );
    expect(result.offsiteAdsFeeMinor).toBe(375n);
    expect(lineFor(result, "offsite-ads")?.note).toContain("US$100");
  });

  it("documents the official threshold", () => {
    expect(OFFSITE_ADS.thresholdMinor).toBe(1000000n); // $10,000.00
    expect(OFFSITE_ADS.standardRateBp).toBe(1500);
    expect(OFFSITE_ADS.discountedRateBp).toBe(1200);
  });
});

describe("Digital products", () => {
  it("works with zero shipping expenses", () => {
    const result = calculateEtsyFees(
      baseInput({ digitalProduct: true, shippingChargedMinor: 0n }),
    );
    expect(result.orderTotalMinor).toBe(2500n);
    expect(result.totalFeesMinor).toBe(283n); // 163 tx + 100 processing + 20 listing
  });
});

describe("Optional fees and overrides", () => {
  it("respects a manual processing override", () => {
    const result = calculateEtsyFees(
      baseInput({ manualProcessing: { percentBp: 200, flatMinor: 10n } }),
    );
    expect(lineFor(result, "processing")?.amountMinor).toBe(69n); // 59 + 10
    expect(result.processingRateUsed?.source).toBe("manual");
    expect(result.totalFeesMinor).toBe(281n); // 192 + 69 + 20
  });

  it("adds the 2.5% currency conversion fee when enabled", () => {
    const result = calculateEtsyFees(baseInput({ currencyConversion: { enabled: true } }));
    expect(lineFor(result, "currency-conversion")?.amountMinor).toBe(74n); // 73.75 → 74
    expect(result.totalFeesMinor).toBe(400n);
  });

  it("adds VAT on seller fees when enabled", () => {
    const result = calculateEtsyFees(
      baseInput({
        countryCode: "GB",
        paymentsCurrency: "GBP",
        orderCurrency: "GBP",
        shippingChargedMinor: 0n,
        vatOnFees: { enabled: true, rateBp: 2000 },
      }),
    );
    // Fees before VAT: 163 + 120 + 12 + 20 = 315; VAT 20% = 63
    expect(lineFor(result, "vat-on-fees")?.amountMinor).toBe(63n);
    expect(result.totalFeesMinor).toBe(378n);
  });

  it("multiplies listing fees by extra renewals", () => {
    const result = calculateEtsyFees(baseInput({ extraListingFees: 2 }));
    expect(lineFor(result, "listing")?.amountMinor).toBe(60n);
    expect(result.totalFeesMinor).toBe(366n);
  });

  it("includes manually entered other seller fees", () => {
    const result = calculateEtsyFees(baseInput({ otherFeesMinor: 500n }));
    expect(lineFor(result, "other")?.amountMinor).toBe(500n);
    expect(result.totalFeesMinor).toBe(826n);
  });
});

describe("Unsupported countries", () => {
  it("warns and omits processing when the country is not in the dataset", () => {
    const result = calculateEtsyFees(baseInput({ countryCode: "XX" }));
    expect(lineFor(result, "processing")).toBeUndefined();
    expect(result.warnings.some((w) => w.includes("not in our verified"))).toBe(true);
    expect(result.totalFeesMinor).toBe(212n); // tx 192 + listing 20
  });

  it("has verified fees for every configured country", () => {
    expect(COUNTRY_FEES.length).toBeGreaterThan(55);
    for (const country of COUNTRY_FEES) {
      expect(country.verifiedOn).toBe("2026-12-01");
      expect(country.processing.length).toBeGreaterThan(0);
    }
  });
});

describe("Input validation", () => {
  it("rejects invalid quantities and prices", () => {
    expect(() => calculateEtsyFees(baseInput({ quantity: 0 }))).toThrow(CalculatorInputError);
    expect(() => calculateEtsyFees(baseInput({ quantity: 10001 }))).toThrow(CalculatorInputError);
    expect(() => calculateEtsyFees(baseInput({ itemPriceMinor: 0n }))).toThrow(CalculatorInputError);
    expect(() => calculateEtsyFees(baseInput({ itemPriceMinor: -1n }))).toThrow(CalculatorInputError);
    expect(() => calculateEtsyFees(baseInput({ shippingChargedMinor: -5n }))).toThrow(CalculatorInputError);
  });

  it("rejects out-of-range Offsite Ads rates", () => {
    expect(() =>
      calculateEtsyFees(baseInput({ offsiteAds: { enabled: true, rateBp: 15000, thresholdReached: false } })),
    ).toThrow(CalculatorInputError);
  });

  it("rejects out-of-range VAT rates", () => {
    expect(() =>
      calculateEtsyFees(baseInput({ vatOnFees: { enabled: true, rateBp: 20000 } })),
    ).toThrow(CalculatorInputError);
  });

  it("allows zero advertising spend (no Offsite Ads line)", () => {
    const result = calculateEtsyFees(baseInput());
    expect(lineFor(result, "offsite-ads")).toBeUndefined();
  });
});

describe("fee math agrees with the primitive rounding helper", () => {
  it("transaction fee equals mulBasisPoints on the order total", () => {
    const result = calculateEtsyFees(baseInput({ itemPriceMinor: 1234n, shippingChargedMinor: 567n }));
    const orderTotal = 1234n + 567n;
    expect(lineFor(result, "transaction")?.amountMinor).toBe(mulBasisPoints(orderTotal, 650));
  });
});
