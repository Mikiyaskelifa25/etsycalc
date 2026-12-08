"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CALCULATORS, calculatorPath } from "@/config/calculators";
import { STATES, formatMoney } from "@/lib/nexus/nexus-data";
import NexusCore from "@/lib/nexus/nexus-core";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { TrendingUp, Receipt, Wallet, PieChart, MapPin, AlertTriangle, Calculator, ArrowRight, History } from "lucide-react";

type NumPair = { s: string; o: string };
type Numbers = Record<string, NumPair>;

export function SellerDashboard() {
  const [mounted, setMounted] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const [nexusSelected, setNexusSelected] = useState<Record<string, boolean>>({});
  const [nexusNumbers, setNexusNumbers] = useState<Numbers>({});
  const [marketplace, setMarketplace] = useState("Mixed channels");
  const [profit, setProfit] = useState({ price: "", qty: "", cost: "", shipping: "", labor: "", hourly: "" });

  useEffect(() => {
    try {
      const raw = localStorage.getItem("etsycalc:nexus:v1");
      if (raw) { const v = JSON.parse(raw) as { selected?: string[]; numbers?: Numbers; marketplace?: string }; setNexusSelected(Object.fromEntries((v.selected ?? []).map((c) => [c, true]))); setNexusNumbers(v.numbers ?? {}); if (v.marketplace) setMarketplace(({mixed:"Mixed channels",etsy:"Etsy",amazon:"Amazon",shopify:"Shopify / own website",other:"Other marketplace"} as Record<string,string>)[v.marketplace] ?? "Mixed channels"); }
      const pr = localStorage.getItem("etsycalc:profit-calculator:v1");
      if (pr) { const v = JSON.parse(pr) as Record<string, string>; setProfit({ price: v.price ?? "", qty: v.qty ?? "", cost: v.productCost ?? "", shipping: v.shippingActual ?? "", labor: v.laborMinutes ?? "", hourly: v.hourlyRate ?? "" }); }
      setRecent(JSON.parse(localStorage.getItem("etsycalc:recent-tools") ?? "[]") as string[]);
    } catch {}
    setMounted(true);
  }, []);

  const nexusRows = useMemo(() => STATES.filter((s) => nexusSelected[s.code]).map((s) => {
    const n = nexusNumbers[s.code] ?? { s: "", o: "" };
    const sales = Number((n.s ?? "").replace(/\D/g, "")) || 0;
    const orders = Number((n.o ?? "").replace(/\D/g, "")) || 0;
    const res = NexusCore.evaluateState(s, sales, orders) as { status: string };
    return { st: s, sales, orders, status: res.status };
  }), [nexusSelected, nexusNumbers]);

  const totalNexusSales = nexusRows.reduce((a, r) => a + r.sales, 0);
  const likely = nexusRows.filter((r) => r.status === "nexus").length;
  const approaching = nexusRows.filter((r) => r.status === "approaching").length;

  const parseStoredMinor = (v: string) => {
    const cleaned = v.replace(/[^0-9.]/g, "");
    const n = Number(cleaned) || 0;
    return v.includes(".") || cleaned.includes(".") ? n * 100 : n;
  };
  const qty = Number(profit.qty) || 1;
  const estRevenue = parseStoredMinor(profit.price) * qty;
  const estCost = parseStoredMinor(profit.cost) * qty + parseStoredMinor(profit.shipping) + ((Number(profit.labor) || 0) / 60) * parseStoredMinor(profit.hourly);
  const estProfit = estRevenue - estCost;
  const margin = estRevenue > 0 ? (estProfit / estRevenue) * 100 : 0;

  const chartData = nexusRows.slice(0, 8).map((r) => ({ name: r.st.code.toUpperCase(), sales: r.sales }));
  const profitBreakdown = estRevenue > 0 ? [
    { name: "Revenue", value: Math.round(estRevenue / 100) },
    { name: "Costs", value: Math.round(estCost / 100) },
    { name: "Net profit", value: Math.round(estProfit / 100) },
  ] : [];

  const cards = [
    { label: "Sales channel", value: mounted ? marketplace : "—", hint: "Etsy, Amazon, Shopify, WooCommerce, own site", icon: Calculator, tone: "text-brand" },
    { label: "Total estimated sales", value: mounted && totalNexusSales ? formatMoney(totalNexusSales) : "—", hint: "from nexus tool inputs", icon: TrendingUp, tone: "text-brand" },
    { label: "Estimated net profit", value: mounted && estRevenue ? formatMoney(Math.round(estProfit)) : "—", hint: "from profit/pricing inputs on this device", icon: Wallet, tone: estProfit >= 0 ? "text-green-700" : "text-red-600" },
    { label: "Product expenses", value: mounted && estCost ? formatMoney(Math.round(estCost)) : "—", hint: "your entered costs only", icon: Receipt, tone: "text-ink" },
    { label: "Profit margin", value: mounted && estRevenue ? `${margin.toFixed(1)}%` : "—", hint: "revenue minus your costs", icon: PieChart, tone: "text-ink" },
    { label: "States requiring nexus review", value: mounted ? String(likely) : "—", hint: "likely nexus from your inputs", icon: MapPin, tone: "text-red-600" },
    { label: "States approaching threshold", value: mounted ? String(approaching) : "—", hint: "80%+ of threshold", icon: AlertTriangle, tone: "text-amber-600" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand">Seller workspace</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Seller Profit &amp; Sales Tax Nexus Dashboard</h1>
          <p className="mt-2 max-w-2xl text-ink-soft">A private dashboard for Etsy, Amazon, Shopify, and ecommerce sellers. It uses only numbers you entered in EtsyCalc tools — no invented data and no marketplace account connection.</p>
        </div>
        <Link href="/#calculators" className="inline-flex h-10 items-center rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-strong"><Calculator className="mr-2 h-4 w-4" />Open tools</Link>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.label}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3"><div><p className="text-sm text-ink-soft">{c.label}</p><p className={`mt-2 text-2xl font-bold tabular-nums ${c.tone}`}>{c.value}</p><p className="mt-1 text-xs text-ink-faint">{c.hint}</p></div><c.icon className="h-5 w-5 text-ink-faint" /></div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Sales by state</CardTitle><CardDescription>From your nexus checker inputs</CardDescription></CardHeader>
          <CardContent className="h-72">
            {chartData.length ? <ResponsiveContainer width="100%" height="100%"><BarChart data={chartData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis /><Tooltip /><Bar dataKey="sales" fill="#2563eb" radius={[4,4,0,0]} /></BarChart></ResponsiveContainer> : <p className="pt-16 text-center text-sm text-ink-soft">Enter states and sales in the <Link className="text-brand underline" href="/sales-tax-nexus">nexus checker</Link> to see a chart.</p>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Revenue vs costs</CardTitle><CardDescription>From your profit calculator inputs (this device)</CardDescription></CardHeader>
          <CardContent className="h-72">
            {profitBreakdown.length ? <ResponsiveContainer width="100%" height="100%"><BarChart data={profitBreakdown}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis /><Tooltip /><Bar dataKey="value" radius={[4,4,0,0]}>{profitBreakdown.map((e, i) => <Cell key={e.name} fill={["#2563eb","#f59e0b","#16a34a"][i]} />)}</Bar></BarChart></ResponsiveContainer> : <p className="pt-16 text-center text-sm text-ink-soft">Enter values in a <Link className="text-brand underline" href="/etsy-profit-calculator">profit</Link> or <Link className="text-brand underline" href="/etsy-pricing-calculator">pricing</Link> calculator to see this chart.</p>}
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Quick access tools</CardTitle><CardDescription>All free, no account</CardDescription></CardHeader>
          <CardContent>
            <div className="grid gap-2 sm:grid-cols-2">
              {CALCULATORS.map((c) => <Link key={c.slug} href={calculatorPath(c.slug)} className="flex items-center justify-between rounded-lg border border-line px-3 py-2 text-sm text-ink hover:bg-brand-soft"><span>{c.shortName}</span><ArrowRight className="h-3.5 w-3.5 text-ink-faint" /></Link>)}
              <Link href="/sales-tax-nexus" className="flex items-center justify-between rounded-lg border border-line px-3 py-2 text-sm text-ink hover:bg-brand-soft"><span>Sales Tax Nexus</span><ArrowRight className="h-3.5 w-3.5 text-ink-faint" /></Link>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Tool activity</CardTitle><CardDescription>Recently used calculators on this device</CardDescription></CardHeader>
          <CardContent>
            {recent.length ? <ul className="space-y-2">{recent.map((r) => <li key={r} className="flex items-center gap-2 text-sm text-ink-soft"><History className="h-4 w-4 text-ink-faint" />{r}</li>)}</ul> : <p className="text-sm text-ink-soft">No recent tools recorded yet. Visit a calculator and it will appear here.</p>}
            <p className="mt-4 text-xs text-ink-faint">Saved calculations and accounts are not enabled — no data leaves your device.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
