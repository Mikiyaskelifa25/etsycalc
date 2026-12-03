"use client";

import { getCurrency, type CurrencyCode } from "@/config/currencies";
import { ETSY_FEES_VERSION, getCountryFees, listCountryOptions } from "@/config/etsy-fees";
import { CalculatorActions } from "@/components/calculator-results/calculator-actions";
import { Disclaimer, ExampleBanner, ResultsGrid, StatCard, WarningsList } from "@/components/calculator-results/results";
import { MoneyField, NumberField, SelectField } from "@/components/calculators/fields";
import { Toggle } from "@/components/ui/toggle";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trackEvent } from "@/lib/analytics/gtag";
import { computeBreakEven, countryRateSummary, parseMoneyField, parseIntField } from "@/lib/calculators";
import { usePersistentState } from "@/lib/hooks/use-persistent-state";
import { formatMoney } from "@/lib/money";
import { CALCULATOR_DISCLAIMER } from "@/lib/seo/schema";
import type { ReportPayload } from "@/types/calculator";
import { AlertTriangle, RouteOff } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";

const STORAGE_KEY = "etsycalc:break-even-calculator:v1";

interface BreakEvenForm {
  startupCost: string;
  fixedMonthlyCost: string;
  price: string;
  quantityPerOrder: string;
  shippingCharged: string;
  shippingActual: string;
  itemCosts: string;
  otherVariable: string;
  listingFee: string;
  countryCode: string;
  currency: CurrencyCode;
  offsiteEnabled: boolean;
  offsiteThresholdReached: boolean;
  expectedOrdersPerMonth: string;
}

const DEFAULTS: BreakEvenForm = {
  startupCost: "500.00",
  fixedMonthlyCost: "20.00",
  price: "25.00",
  quantityPerOrder: "1",
  shippingCharged: "4.50",
  shippingActual: "4.20",
  itemCosts: "7.00",
  otherVariable: "0",
  listingFee: "0.20",
  countryCode: "US",
  currency: "USD",
  offsiteEnabled: false,
  offsiteThresholdReached: false,
  expectedOrdersPerMonth: "40",
};

const countryOptions = listCountryOptions().map((c) => ({ value: c.code, label: `${c.name} (${c.currency})` }));

export function BreakEvenCalculator() {
  const [form, setForm] = usePersistentState<BreakEvenForm>(STORAGE_KEY, DEFAULTS);
  const startedRef = useRef(false);
  const completedRef = useRef(false);

  function handleFirstInteraction() {
    if (startedRef.current) return;
    startedRef.current = true;
    trackEvent("calculator_started", { calculator: "break-even" });
    trackEvent("calculator_used", { calculator: "break-even" });
  }

  function update<K extends keyof BreakEvenForm>(key: K) {
    return (value: BreakEvenForm[K]) => {
      handleFirstInteraction();
      setForm((f) => ({ ...f, [key]: value }));
    };
  }

  function handleCountryChange(code: string) {
    handleFirstInteraction();
    const country = getCountryFees(code);
    setForm((f) => ({ ...f, countryCode: code, currency: country ? country.currency : f.currency }));
    trackEvent("country_selected", { country: code });
  }

  const parsed = useMemo(() => {
    const errors: Record<string, string> = {};
    const put = <T,>(key: string, field: { value: T; error: string | null }): T => {
      if (field.error) errors[key] = field.error;
      return field.value;
    };
    const cur = form.currency;
    const startupCost = put("startupCost", parseMoneyField(form.startupCost, cur, { label: "Startup costs" }));
    const fixedMonthlyCost = put("fixedMonthlyCost", parseMoneyField(form.fixedMonthlyCost, cur, { label: "Fixed monthly costs" }));
    const price = put("price", parseMoneyField(form.price, cur, { label: "Price" }));
    const quantityPerOrder = put("quantityPerOrder", parseIntField(form.quantityPerOrder, { label: "Items per order", min: 1, max: 1000, defaultValue: 1 }));
    const shippingCharged = put("shippingCharged", parseMoneyField(form.shippingCharged, cur, { label: "Shipping charged" }));
    const shippingActual = put("shippingActual", parseMoneyField(form.shippingActual, cur, { label: "Actual shipping" }));
    const itemCosts = put("itemCosts", parseMoneyField(form.itemCosts, cur, { label: "Item costs" }));
    const otherVariable = put("otherVariable", parseMoneyField(form.otherVariable, cur, { label: "Other variable costs" }));
    const listingFee = put("listingFee", parseMoneyField(form.listingFee, cur, { label: "Listing fee" }));
    const expectedOrdersPerMonth = put("expectedOrdersPerMonth", parseIntField(form.expectedOrdersPerMonth, { label: "Expected orders per month", min: 0, max: 100000, defaultValue: 0 }));
    return { errors, cur, startupCost, fixedMonthlyCost, price, quantityPerOrder, shippingCharged, shippingActual, itemCosts, otherVariable, listingFee, expectedOrdersPerMonth };
  }, [form]);

  const computed = useMemo(() => {
    const rates = countryRateSummary({
      countryCode: form.countryCode,
      orderCurrency: form.currency,
      offsiteAdsEnabled: form.offsiteEnabled,
      offsiteThresholdReached: form.offsiteThresholdReached,
      listingFeesPerOrderMinor: parsed.listingFee,
    });
    if (parsed.price <= 0n) return null;
    const result = computeBreakEven({
      startupCostMinor: parsed.startupCost,
      fixedMonthlyCostMinor: parsed.fixedMonthlyCost,
      priceMinor: parsed.price,
      quantityPerOrder: parsed.quantityPerOrder,
      shippingChargedMinor: parsed.shippingCharged,
      shippingActualMinor: parsed.shippingActual,
      itemCostsMinor: parsed.itemCosts,
      otherVariableMinor: parsed.otherVariable,
      rateSumBp: rates.rateSumBp,
      flatFeesMinor: rates.flatFeesMinor,
      expectedOrdersPerMonth: parsed.expectedOrdersPerMonth > 0 ? parsed.expectedOrdersPerMonth : null,
    });
    const warnings: string[] = [];
    if (!rates.hasVerifiedFees) warnings.push("Fees for your country aren't verified in our dataset — the estimate omits processing fees.");
    return { rates, result, warnings };
  }, [form, parsed]);

  useEffect(() => {
    if (!completedRef.current && computed) {
      completedRef.current = true;
      trackEvent("calculator_completed", { calculator: "break-even" });
    }
  }, [computed]);

  const currency = form.currency;

  function buildPayload(): ReportPayload {
    return {
      calculator: "break-even",
      calculatorName: "Etsy Break-Even Calculator",
      currency,
      generatedAt: new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }),
      feeDataVersion: ETSY_FEES_VERSION,
      inputs: [
        { label: "Startup costs", value: formatMoney(parsed.startupCost, currency), section: "inputs" },
        { label: "Fixed monthly costs", value: formatMoney(parsed.fixedMonthlyCost, currency), section: "inputs" },
        { label: "Price per item", value: formatMoney(parsed.price, currency), section: "inputs" },
        { label: "Items per order", value: String(parsed.quantityPerOrder), section: "inputs" },
        { label: "Item costs", value: formatMoney(parsed.itemCosts, currency), section: "inputs" },
        { label: "Shipping charged / actual", value: `${formatMoney(parsed.shippingCharged, currency)} / ${formatMoney(parsed.shippingActual, currency)}`, section: "inputs" },
        { label: "Other variable costs", value: formatMoney(parsed.otherVariable, currency), section: "inputs" },
        { label: "Fee rates used", value: `${(computed?.rates.rateSumBp ?? 0) / 100}% + flat`, section: "inputs" },
        { label: "Expected orders per month", value: String(parsed.expectedOrdersPerMonth), section: "inputs" },
      ],
      results: computed
        ? [
            { label: "Contribution per order", value: formatMoney(computed.result.contributionPerOrderMinor, currency), section: "results" },
            { label: "Break-even orders (startup only)", value: computed.result.breakEvenOrders !== null ? String(computed.result.breakEvenOrders) : "—", section: "results" },
            { label: "Break-even revenue", value: computed.result.breakEvenRevenueMinor !== null ? formatMoney(computed.result.breakEvenRevenueMinor, currency) : "—", section: "results" },
            { label: "Break-even orders incl. monthly fixed costs", value: computed.result.breakEvenOrdersWithFixed !== null ? String(computed.result.breakEvenOrdersWithFixed) : "—", section: "results" },
            { label: "Estimated months to break even", value: computed.result.monthsToBreakEven !== null ? String(computed.result.monthsToBreakEven) : "—", section: "results" },
          ]
        : [],
      disclaimer: CALCULATOR_DISCLAIMER,
    };
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-8 xl:gap-10" id="break-even-calculator">
      <form
        className="no-print space-y-4 lg:col-span-7"
        onFocusCapture={handleFirstInteraction}
        onSubmit={(e) => e.preventDefault()}
        aria-label="Etsy break-even calculator inputs"
      >
        <ExampleBanner>
          Example: $500 of startup equipment and supplies, a $25.00 item with $7.00 costs, US fees, and an expected 40
          orders per month. Replace everything with your shop&apos;s numbers.
        </ExampleBanner>

        <Card>
          <CardHeader>
            <CardTitle>Costs to recover</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <MoneyField id="be-startup" label="Startup costs" perUnit="one-time" currency={currency} value={form.startupCost} onChange={update("startupCost")} error={parsed.errors.startupCost} hint="Equipment, initial supplies, branding, photography gear." />
            <MoneyField id="be-fixed" label="Fixed monthly costs" currency={currency} value={form.fixedMonthlyCost} onChange={update("fixedMonthlyCost")} error={parsed.errors.fixedMonthlyCost} hint="Etsy Plus, software, studio costs — anything you pay monthly regardless of sales." />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Per-order economics</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <MoneyField id="be-price" label="Price per item" currency={currency} value={form.price} onChange={update("price")} error={parsed.errors.price} />
            <NumberField id="be-qty" label="Items per order" value={form.quantityPerOrder} onChange={update("quantityPerOrder")} error={parsed.errors.quantityPerOrder} />
            <MoneyField id="be-item-costs" label="Item costs" perUnit="per item" currency={currency} value={form.itemCosts} onChange={update("itemCosts")} error={parsed.errors.itemCosts} hint="Product + materials + packaging per item." />
            <MoneyField id="be-other-var" label="Other variable costs" perUnit="per order" currency={currency} value={form.otherVariable} onChange={update("otherVariable")} error={parsed.errors.otherVariable} />
            <MoneyField id="be-ship-charged" label="Shipping charged" perUnit="per order" currency={currency} value={form.shippingCharged} onChange={update("shippingCharged")} error={parsed.errors.shippingCharged} />
            <MoneyField id="be-ship-actual" label="Actual shipping" perUnit="per order" currency={currency} value={form.shippingActual} onChange={update("shippingActual")} error={parsed.errors.shippingActual} />
            <SelectField id="be-country" label="Bank-account country" value={form.countryCode} onChange={handleCountryChange} options={countryOptions} hint="Applies the verified fee rates: 6.5% transaction + processing + regulatory." className="col-span-2" />
            <MoneyField id="be-listing" label="Listing fee" perUnit="per order" currency={currency} value={form.listingFee} onChange={update("listingFee")} error={parsed.errors.listingFee} />
            <div className="col-span-2 rounded-xl border border-line bg-background p-4">
              <Toggle id="be-offsite" label="Include Offsite Ads fee" checked={form.offsiteEnabled} onChange={update("offsiteEnabled")} hint="Adds 15% (or 12%) to the fee rate for attributed orders." />
              {form.offsiteEnabled ? (
                <div className="mt-3">
                  <Toggle id="be-threshold" label="Reached US$10,000 in sales (past 365 days)" checked={form.offsiteThresholdReached} onChange={update("offsiteThresholdReached")} />
                </div>
              ) : null}
            </div>
            <NumberField id="be-orders" label="Expected orders per month" value={form.expectedOrdersPerMonth} onChange={update("expectedOrdersPerMonth")} error={parsed.errors.expectedOrdersPerMonth} hint="Your realistic sales pace — used for the time-to-break-even estimate. 0 skips it." className="col-span-2" />
          </CardContent>
        </Card>
      </form>

      <div className="lg:col-span-5">
        <div className="space-y-4 lg:sticky lg:top-24" id="results">
          {!computed ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-sm font-semibold text-ink">Enter a price to compute your break-even point.</p>
                <p className="mt-2 text-xs text-ink-faint">Results update instantly as you type.</p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Break-even results
                  <span className="inline-flex items-center rounded-md bg-background px-2 py-0.5 text-xs font-semibold text-ink-soft">
                    {getCurrency(currency).symbol} {currency}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.keys(parsed.errors).length > 0 ? (
                  <p role="status" className="flex items-center gap-2 rounded-lg bg-danger-soft px-3 py-2 text-xs font-medium text-danger">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden />
                    Some fields need attention — the estimate uses the last valid values.
                  </p>
                ) : null}

                {computed.result.infeasibleReason ? (
                  <div role="alert" className="rounded-xl border border-danger/30 bg-danger-soft p-4">
                    <p className="flex items-center gap-2 text-sm font-semibold text-danger">
                      <RouteOff className="h-4 w-4 shrink-0" aria-hidden />
                      Break-even isn&apos;t possible with these numbers
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{computed.result.infeasibleReason}</p>
                  </div>
                ) : null}

                <ResultsGrid>
                  <StatCard label="Contribution per order" value={formatMoney(computed.result.contributionPerOrderMinor, currency)} emphasis tone={computed.result.contributionPerOrderMinor > 0n ? "positive" : "negative"} hint="What each order adds after fees and variable costs" />
                  <StatCard label="Break-even orders" value={computed.result.breakEvenOrders !== null ? `${computed.result.breakEvenOrders}` : "—"} emphasis hint="To recover startup costs" />
                  <StatCard label="Break-even revenue" value={computed.result.breakEvenRevenueMinor !== null ? formatMoney(computed.result.breakEvenRevenueMinor, currency) : "—"} />
                  <StatCard label="Orders incl. monthly fixed costs" value={computed.result.breakEvenOrdersWithFixed !== null ? `${computed.result.breakEvenOrdersWithFixed}` : "—"} hint={`At ${parsed.expectedOrdersPerMonth}/month pace`} />
                  <StatCard label="Estimated time to break even" value={computed.result.monthsToBreakEven !== null ? `${computed.result.monthsToBreakEven} months` : "—"} wide />
                </ResultsGrid>

                <WarningsList warnings={computed.warnings} />

                <CalculatorActions calculator="break-even" payload={buildPayload} onReset={() => setForm(DEFAULTS)} />
                <Disclaimer text={CALCULATOR_DISCLAIMER} />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
