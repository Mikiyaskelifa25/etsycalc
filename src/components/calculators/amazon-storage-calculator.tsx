"use client";

import {
  MARKETPLACE_DEFAULTS_NOTICE,
  MARKETPLACE_DEFAULTS_PREPARED,
  MARKETPLACE_DEFAULTS_VERSION,
  MARKETPLACE_FEE_SOURCES,
  MARKETPLACE_REGION_LIST,
  getMarketplaceRegion,
  type MarketplaceRegion,
} from "@/config/marketplace-fees";
import { CalculatorActions } from "@/components/calculator-results/calculator-actions";
import {
  Disclaimer,
  ExampleBanner,
  ResultsGrid,
  StatCard,
  WarningsList,
} from "@/components/calculator-results/results";
import { MoneyField, NumberField, SelectField } from "@/components/calculators/fields";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { computeFbaStorage, parseMoneyField, parseQuantity } from "@/lib/calculators";
import { usePersistentState } from "@/lib/hooks/use-persistent-state";
import { formatMoney } from "@/lib/money";
import { CALCULATOR_DISCLAIMER } from "@/lib/seo/schema";
import type { ReportPayload, ReportRow } from "@/types/calculator";

interface StorageForm {
  region: MarketplaceRegion;
  units: string;
  cubicFeet: string;
  ratePerCubicFoot: string;
  months: string;
}

const DEFAULTS: StorageForm = {
  region: "US",
  units: "100",
  cubicFeet: "0.2",
  ratePerCubicFoot: "0.75",
  months: "3",
};

export function AmazonStorageCalculator() {
  const [form, setForm] = usePersistentState<StorageForm>("etsycalc:amazon-storage:v1", DEFAULTS);
  const currency = getMarketplaceRegion(form.region).currency;
  const units = parseQuantity(form.units, "Units in storage");
  const months = parseQuantity(form.months, "Months in storage");
  const cubicFeet = Number(form.cubicFeet.replace(",", "."));
  const cubicFeetError =
    Number.isFinite(cubicFeet) && cubicFeet > 0 && cubicFeet <= 1000
      ? null
      : "Volume: enter cubic feet per unit (e.g. 0.2).";
  const rate = parseMoneyField(form.ratePerCubicFoot, currency, { label: "Storage rate" });
  const result = computeFbaStorage({
    units: units.value,
    cubicFeetPerUnit: Number.isFinite(cubicFeet) ? cubicFeet : 0,
    ratePerCubicFootMinor: rate.value,
    months: months.value,
  });
  const errors = [units.error, months.error, cubicFeetError, rate.error].filter(Boolean);

  function update<K extends keyof StorageForm>(key: K) {
    return (value: StorageForm[K]) => setForm((current) => ({ ...current, [key]: value }));
  }

  function buildPayload(): ReportPayload {
    const inputs: ReportRow[] = [
      { label: "Region", value: getMarketplaceRegion(form.region).label, section: "inputs" },
      { label: "Units", value: String(units.value), section: "inputs" },
      { label: "Cubic feet per unit", value: String(cubicFeet), section: "inputs" },
      { label: "Monthly rate per cubic foot", value: formatMoney(rate.value, currency), section: "inputs" },
      { label: "Months", value: String(months.value), section: "inputs" },
    ];
    return {
      calculator: "amazon-storage",
      calculatorName: "Amazon FBA Storage Fee Calculator",
      currency,
      generatedAt: new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }),
      feeDataVersion: MARKETPLACE_DEFAULTS_VERSION,
      inputs,
      results: [
        { label: "Monthly storage fee", value: formatMoney(result.monthlyFeeMinor, currency), section: "results" },
        { label: "Total storage fee", value: formatMoney(result.totalFeeMinor, currency), section: "results" },
        { label: "Per-unit monthly storage", value: formatMoney(result.perUnitMonthlyMinor, currency), section: "results" },
      ],
      disclaimer: CALCULATOR_DISCLAIMER,
    };
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-8" id="amazon-storage-calculator">
      <form className="no-print space-y-4 lg:col-span-7" onSubmit={(event) => event.preventDefault()} aria-label="Amazon storage fee calculator inputs">
        <ExampleBanner>
          {MARKETPLACE_DEFAULTS_NOTICE} Prepared {MARKETPLACE_DEFAULTS_PREPARED}. Storage rates change seasonally — read the{" "}
          <a className="underline underline-offset-2" href={MARKETPLACE_FEE_SOURCES.amazonStorage} target="_blank" rel="noopener noreferrer">
            official storage fee page
          </a>.
        </ExampleBanner>
        <Card>
          <CardHeader><CardTitle>Inventory volume</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <SelectField id="region" label="Seller region" value={form.region} onChange={(value) => update("region")(value as MarketplaceRegion)} options={MARKETPLACE_REGION_LIST.map((region) => ({ value: region.code, label: region.label }))} className="col-span-2" />
            <NumberField id="units" label="Units in storage" value={form.units} onChange={update("units")} error={units.error} />
            <NumberField id="months" label="Months in storage" value={form.months} onChange={update("months")} error={months.error} />
            <div>
              <label htmlFor="cubicFeet" className="text-sm font-medium text-ink">Cubic feet per unit</label>
              <input
                id="cubicFeet"
                type="text"
                inputMode="decimal"
                value={form.cubicFeet}
                onChange={(event) => update("cubicFeet")(event.target.value)}
                aria-invalid={cubicFeetError ? true : undefined}
                className="mt-1.5 h-10 w-full rounded-lg border border-line-strong bg-surface px-3 text-sm tabular-nums text-ink focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              />
              {cubicFeetError ? <p className="mt-1 text-xs font-medium text-danger">{cubicFeetError}</p> : null}
            </div>
            <MoneyField id="rate" label="Storage rate" perUnit="per cubic foot / month" currency={currency} value={form.ratePerCubicFoot} onChange={update("ratePerCubicFoot")} error={rate.error} hint="Enter the rate that applies to your product's season and size tier." />
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>How to measure volume</CardTitle></CardHeader>
          <CardContent className="text-sm leading-relaxed text-ink-soft">
            <p>Multiply the packaged unit&apos;s length × width × height in inches, then divide by 1,728 for cubic feet.</p>
            <p className="mt-2 text-xs text-ink-faint">
              Example: 10 × 8 × 4 in = 320 in³ ÷ 1,728 = 0.185 ft³. Enter that per-unit volume above. Amazon may measure
              dimensional weight and apply a minimum size tier.
            </p>
          </CardContent>
        </Card>
      </form>
      <div className="lg:col-span-5">
        <div className="space-y-4 lg:sticky lg:top-24">
          <Card>
            <CardHeader><CardTitle>Results</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {errors.length > 0 ? <p role="status" className="rounded-lg bg-danger-soft px-3 py-2 text-xs font-medium text-danger">{errors.length} field{errors.length > 1 ? "s" : ""} need attention.</p> : null}
              <ResultsGrid>
                <StatCard label="Monthly storage fee" value={formatMoney(result.monthlyFeeMinor, currency)} emphasis hint="Units × volume × monthly rate" />
                <StatCard label="Total storage fee" value={formatMoney(result.totalFeeMinor, currency)} />
                <StatCard label="Per-unit monthly fee" value={formatMoney(result.perUnitMonthlyMinor, currency)} />
                <StatCard label="Total cubic feet" value={units.value > 0 ? (units.value * Math.max(0, cubicFeet)).toFixed(2) : "0"} hint="Approximate inventory volume" />
              </ResultsGrid>
              <WarningsList warnings={result.warnings} />
              <CalculatorActions calculator="amazon-storage" payload={buildPayload} onReset={() => setForm(DEFAULTS)} resetLabel="Reset example inputs" />
              <Disclaimer text={CALCULATOR_DISCLAIMER} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
