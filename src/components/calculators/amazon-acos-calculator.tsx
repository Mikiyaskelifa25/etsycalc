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
import { MoneyField, SelectField } from "@/components/calculators/fields";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { computeAcos, parseMoneyField } from "@/lib/calculators";
import { usePersistentState } from "@/lib/hooks/use-persistent-state";
import { formatMoney, formatPercent } from "@/lib/money";
import { CALCULATOR_DISCLAIMER } from "@/lib/seo/schema";
import type { ReportPayload, ReportRow } from "@/types/calculator";

interface AcosForm {
  region: MarketplaceRegion;
  adSpend: string;
  attributedSales: string;
  profitBeforeAds: string;
}

const DEFAULTS: AcosForm = {
  region: "US",
  adSpend: "50.00",
  attributedSales: "400.00",
  profitBeforeAds: "80.00",
};

export function AmazonAcosCalculator() {
  const [form, setForm] = usePersistentState<AcosForm>("etsycalc:amazon-acos:v1", DEFAULTS);
  const currency = getMarketplaceRegion(form.region).currency;
  const parsed = {
    adSpend: parseMoneyField(form.adSpend, currency, { label: "Ad spend" }),
    attributedSales: parseMoneyField(form.attributedSales, currency, { label: "Attributed sales" }),
    profitBeforeAds: parseMoneyField(form.profitBeforeAds, currency, { label: "Profit before ads" }),
  };
  const errors = Object.entries(parsed).filter(([, field]) => field.error);
  const result = computeAcos({
    adSpendMinor: parsed.adSpend.value,
    attributedSalesMinor: parsed.attributedSales.value,
    profitBeforeAdsMinor: parsed.profitBeforeAds.value,
  });

  function update<K extends keyof AcosForm>(key: K) {
    return (value: AcosForm[K]) => setForm((current) => ({ ...current, [key]: value }));
  }

  function buildPayload(): ReportPayload {
    const inputs: ReportRow[] = [
      { label: "Region", value: getMarketplaceRegion(form.region).label, section: "inputs" },
      { label: "Ad spend", value: formatMoney(parsed.adSpend.value, currency), section: "inputs" },
      { label: "Attributed sales", value: formatMoney(parsed.attributedSales.value, currency), section: "inputs" },
      { label: "Profit before ads", value: formatMoney(parsed.profitBeforeAds.value, currency), section: "inputs" },
    ];
    return {
      calculator: "amazon-acos",
      calculatorName: "Amazon ACoS Calculator",
      currency,
      generatedAt: new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }),
      feeDataVersion: MARKETPLACE_DEFAULTS_VERSION,
      inputs,
      results: [
        { label: "ACoS", value: result.acosPercent === null ? "—" : formatPercent(result.acosPercent), section: "results" },
        { label: "Break-even ACoS", value: result.breakEvenAcosPercent === null ? "—" : formatPercent(result.breakEvenAcosPercent), section: "results" },
        { label: "ROAS", value: result.roas === null ? "—" : `${result.roas.toFixed(2)}×`, section: "results" },
        { label: "Ad profit", value: formatMoney(result.adProfitMinor, currency), section: "results" },
      ],
      disclaimer: CALCULATOR_DISCLAIMER,
    };
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-8" id="amazon-acos-calculator">
      <form className="no-print space-y-4 lg:col-span-7" onSubmit={(event) => event.preventDefault()} aria-label="Amazon ACoS calculator inputs">
        <ExampleBanner>
          {MARKETPLACE_DEFAULTS_NOTICE} Prepared {MARKETPLACE_DEFAULTS_PREPARED}. Compare with the{" "}
          <a className="underline underline-offset-2" href={MARKETPLACE_FEE_SOURCES.amazonRevenueCalculator} target="_blank" rel="noopener noreferrer">
            Amazon Revenue Calculator
          </a>.
        </ExampleBanner>
        <Card>
          <CardHeader><CardTitle>Advertising results</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <SelectField id="region" label="Seller region" value={form.region} onChange={(value) => update("region")(value as MarketplaceRegion)} options={MARKETPLACE_REGION_LIST.map((region) => ({ value: region.code, label: region.label }))} className="col-span-2" />
            <MoneyField id="adSpend" label="Ad spend" currency={currency} value={form.adSpend} onChange={update("adSpend")} error={parsed.adSpend.error} hint="Total spend for the period you are measuring." />
            <MoneyField id="attributedSales" label="Attributed sales" currency={currency} value={form.attributedSales} onChange={update("attributedSales")} error={parsed.attributedSales.error} hint="Sales Amazon attributes to the ads." />
            <MoneyField id="profitBeforeAds" label="Profit before ads" perUnit="period" currency={currency} value={form.profitBeforeAds} onChange={update("profitBeforeAds")} error={parsed.profitBeforeAds.error} hint="Revenue minus product costs and Amazon fees, before ad spend. This is your break-even ad budget." className="col-span-2" />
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
                <StatCard label="ACoS" value={result.acosPercent === null ? "—" : formatPercent(result.acosPercent)} emphasis hint="Ad spend ÷ attributed sales" />
                <StatCard label="Break-even ACoS" value={result.breakEvenAcosPercent === null ? "—" : formatPercent(result.breakEvenAcosPercent)} hint="Your profit margin before ads" />
                <StatCard label="ROAS" value={result.roas === null ? "—" : `${result.roas.toFixed(2)}×`} hint="Attributed sales ÷ ad spend" />
                <StatCard label="Ad profit" value={formatMoney(result.adProfitMinor, currency)} tone={result.adProfitMinor > 0n ? "positive" : "negative"} hint="Profit before ads minus ad spend" />
                <StatCard label="Status" value={result.isAboveBreakEven ? "Above break-even" : "Within break-even"} tone={result.isAboveBreakEven ? "negative" : "positive"} wide />
              </ResultsGrid>
              <WarningsList warnings={result.warnings} />
              <CalculatorActions calculator="amazon-acos" payload={buildPayload} onReset={() => setForm(DEFAULTS)} resetLabel="Reset example inputs" />
              <Disclaimer text={CALCULATOR_DISCLAIMER} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
