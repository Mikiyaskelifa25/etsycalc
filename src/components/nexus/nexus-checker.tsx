"use client";

import { useEffect, useMemo, useState } from "react";
import { STATES, STATE_BY_CODE, NO_SALES_TAX_STATES, formatMoney, formatInt, thresholdSummary, statusLabel, isVerified, type NexusStatus } from "@/lib/nexus/nexus-data";
import NexusCore from "@/lib/nexus/nexus-core";
import dynamic from "next/dynamic";
import type { MapStatus } from "@/components/nexus/us-nexus-map";

const UsNexusMap = dynamic(() => import("@/components/nexus/us-nexus-map").then((m) => m.UsNexusMap), {
  ssr: false,
  loading: () => <div className="flex h-[320px] items-center justify-center rounded-xl border border-line bg-surface text-sm text-ink-soft">Loading map…</div>,
});
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { AlertTriangle, Download, Printer, Search, Upload, X } from "lucide-react";

type NumPair = { s: string; o: string };
type Numbers = Record<string, NumPair>;
const LS_KEY = "etsycalc:nexus:v1";

const STATUS_TONE: Record<NexusStatus, { badge: "danger" | "warning" | "brand" | "neutral"; bar: string; label: string }> = {
  nexus: { badge: "danger", bar: "bg-red-500", label: "Nexus likely" },
  approaching: { badge: "warning", bar: "bg-amber-500", label: "Approaching threshold" },
  below: { badge: "brand", bar: "bg-green-600", label: "Below threshold" },
  "no-data": { badge: "neutral", bar: "bg-gray-400", label: "Needs verification" },
};

function digits(v: string) { return v.replace(/[^0-9]/g, ""); }
function parseNum(v: string | undefined) { const n = parseInt(digits(v ?? ""), 10); return Number.isFinite(n) ? n : 0; }
function fmtDisplay(v: string | undefined) { const d = digits(v ?? ""); return d ? Number(d).toLocaleString("en-US") : ""; }

export function NexusChecker() {
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [numbers, setNumbers] = useState<Numbers>({});
  const [filter, setFilter] = useState("");
  const [mapFilter, setMapFilter] = useState<"all" | NexusStatus>("all");
  const [activeState, setActiveState] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [marketplace, setMarketplace] = useState("mixed");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as { selected?: string[]; numbers?: Numbers; marketplace?: string };
        if (saved.selected?.length) {
          const sel: Record<string, boolean> = {};
          saved.selected.forEach((c) => { if (STATE_BY_CODE[c]) sel[c] = true; });
          setSelected(sel);
          setNumbers(saved.numbers ?? {});
          setActiveState(saved.selected[0] ?? null);
          if (saved.marketplace) setMarketplace(saved.marketplace);
        }
      }
    } catch {}
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const codes = Object.keys(selected).filter((c) => selected[c]);
    localStorage.setItem(LS_KEY, JSON.stringify({ v: 1, selected: codes, numbers, marketplace }));
  }, [selected, numbers, mounted, marketplace]);

  const selectedCodes = useMemo(() => STATES.filter((s) => selected[s.code]).map((s) => s.code), [selected]);

  const rows = useMemo(() => selectedCodes.flatMap((code) => {
    const st = STATE_BY_CODE[code];
    if (!st) return [];
    const n = numbers[code] ?? { s: "", o: "" };
    const sales = parseNum(n.s);
    const orders = parseNum(n.o);
    const res = NexusCore.evaluateState(st, sales, orders) as { status: NexusStatus; pctSales: number | null; pctTx: number | null; estMonths: number | null; unverified: boolean };
    return [{ st, sales, orders, res }];
  }), [selectedCodes, numbers]);

  const counts = useMemo(() => {
    const c = { nexus: 0, approaching: 0, below: 0, "no-data": 0 } as Record<NexusStatus, number>;
    rows.forEach((r) => { c[r.res.status]++; });
    return c;
  }, [rows]);

  const statusByCode = useMemo(() => {
    const map: Record<string, MapStatus> = {};
    NO_SALES_TAX_STATES.forEach((s) => { map[s.code] = "no-sales-tax"; });
    STATES.forEach((s) => {
      if (!selected[s.code]) { map[s.code] = "no-data"; return; }
      if (s.status === "VERIFY") { map[s.code] = "no-data"; return; }
      const n = numbers[s.code] ?? { s: "", o: "" };
      const res = NexusCore.evaluateState(s, parseNum(n.s), parseNum(n.o)) as { status: NexusStatus };
      map[s.code] = res.status;
    });
    return map;
  }, [selected, numbers]);

  const toggle = (code: string) => setSelected((p) => { const n = { ...p }; if (n[code]) delete n[code]; else n[code] = true; return n; });
  const setNum = (code: string, field: "s" | "o", val: string) => setNumbers((p) => ({ ...p, [code]: { ...(p[code] ?? { s: "", o: "" }), [field]: digits(val) } }));

  const importCsv = async (file: File) => {
    const text = await file.text();
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) return;
    const header = (lines[0] ?? "").split(",").map((h) => h.trim().toLowerCase());
    const si = header.findIndex((h) => ["state", "state_code", "code"].includes(h));
    const salesI = header.findIndex((h) => ["sales", "amount", "sales_amount", "total_sales"].includes(h));
    const ordersI = header.findIndex((h) => ["orders", "transactions", "order_count", "transaction_count"].includes(h));
    if (si < 0) { alert("CSV must include a 'state' column (state name or 2-letter code)."); return; }
    const nextSel2 = { ...selected }; const nextNum2 = { ...numbers };
    for (const line of lines.slice(1)) {
      const cols = line.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
      const raw = (cols[si] ?? "").toLowerCase();
      const st = STATES.find((s) => s.code === raw || s.slug === raw || s.state.toLowerCase() === raw);
      if (!st) continue;
      nextSel2[st.code] = true;
      const prev = nextNum2[st.code] ?? { s: "", o: "" };
      nextNum2[st.code] = {
        s: salesI >= 0 ? digits(cols[salesI] ?? "") : prev.s,
        o: ordersI >= 0 ? digits(cols[ordersI] ?? "") : prev.o,
      };
    }
    setSelected(nextSel2); setNumbers(nextNum2);
  };

  const exportCsv = () => {
    const header = ["state", "code", "sales", "orders", "status", "threshold", "last_verified"];
    const lines = rows.map(({ st, sales, orders, res }) => [st.state, st.code.toUpperCase(), sales, orders, statusLabel(res.status), thresholdSummary(st), st.lastVerified ?? "Needs verification"].join(","));
    const blob = new Blob([[header.join(","), ...lines].join("\n")], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "etsycalc-nexus-report.csv"; a.click();
  };

  const printReport = () => window.print();

  const active = activeState ? STATE_BY_CODE[activeState] : null;
  const activeRow = rows.find((r) => r.st.code === activeState);

  const q = filter.trim().toLowerCase();
  const visibleStates = STATES.filter((s) => !q || s.state.toLowerCase().includes(q) || s.code.includes(q));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {([
          ["nexus", "Nexus likely", counts.nexus, "text-red-600"],
          ["approaching", "Approaching", counts.approaching, "text-amber-600"],
          ["below", "Below threshold", counts.below, "text-green-700"],
          ["no-data", "Needs verification/data", counts["no-data"], "text-gray-600"],
        ] as const).map(([k, label, val, color]) => (
          <Card key={k}><CardContent className="p-5"><p className="text-sm text-ink-soft">{label}</p><p className={cn("mt-1 text-3xl font-bold", color)}>{val}</p><p className="mt-1 text-xs text-ink-faint">selected states</p></CardContent></Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>US sales tax nexus map</CardTitle>
          <CardDescription>Click a state to review thresholds, enter sales, and see a status. Colors reflect your entered numbers and published thresholds.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex flex-wrap gap-2">
            {([["all","All states"],["nexus","Likely nexus"],["approaching","Approaching"],["below","Below threshold"],["no-data","Needs verification"]] as const).map(([v,l]) => (
              <button key={v} onClick={() => setMapFilter(v)} className={cn("rounded-full border px-3 py-1.5 text-xs font-medium", mapFilter===v?"border-brand bg-brand-soft text-brand-strong":"border-line bg-surface text-ink-soft hover:bg-brand-soft")}>{l}</button>
            ))}
          </div>
          <UsNexusMap statusByCode={statusByCode} selectedCode={activeState} onSelect={(code) => { setActiveState(code); setSelected((p)=>({...p,[code]:true})); }} filter={mapFilter} />
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_.8fr]">
        <Card>
          <CardHeader>
            <CardTitle>Check states where you sell</CardTitle>
            <CardDescription>Add your last-12-month sales and order counts. Calculations stay in your browser.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <label className="block flex-1">
                <span className="text-sm font-medium text-ink">Find a state</span>
                <div className="relative mt-1.5">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
                  <input value={filter} onChange={(e)=>setFilter(e.target.value)} placeholder="Filter states, e.g. Texas or TX" className="h-10 w-full rounded-lg border border-line-strong bg-surface pl-9 pr-3 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand" />
                </div>
              </label>
              <label className="block sm:w-56">
                <span className="text-sm font-medium text-ink">Sales channel</span>
                <select value={marketplace} onChange={(e)=>setMarketplace(e.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-line-strong bg-surface px-3 text-sm text-ink">
                  <option value="mixed">Mixed channels</option>
                  <option value="etsy">Mostly Etsy</option>
                  <option value="amazon">Mostly Amazon</option>
                  <option value="shopify">Shopify / own website</option>
                  <option value="other">Other marketplace</option>
                </select>
              </label>
            </div>

            <div className="flex flex-wrap gap-2">
              {visibleStates.map((s) => {
                const on = !!selected[s.code];
                return (
                  <button key={s.code} type="button" onClick={()=>toggle(s.code)} className={cn("rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors", on?"border-brand bg-brand text-white":"border-line bg-surface text-ink hover:bg-brand-soft")}>
                    <span className="mr-1.5 font-bold opacity-80">{s.code.toUpperCase()}</span>{s.state}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-ink-faint">No-state-sales-tax states (no general state sales tax): {NO_SALES_TAX_STATES.map((s)=>s.name).join(", ")}. Local Alaska rules may still apply.</p>

            <div className="flex flex-wrap gap-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-sm font-medium text-ink hover:bg-brand-soft">
                <Upload className="h-4 w-4" /> Import CSV
                <input type="file" accept=".csv,text/csv" className="hidden" onChange={(e)=>{ const f=e.target.files?.[0]; if(f) void importCsv(f); e.currentTarget.value=""; }} />
              </label>
              <Button variant="outline" onClick={exportCsv}><Download className="mr-2 h-4 w-4" />Export CSV</Button>
              <Button variant="outline" onClick={printReport}><Printer className="mr-2 h-4 w-4" />Print / Save PDF</Button>
              <Button variant="ghost" onClick={()=>{ setSelected({}); setNumbers({}); localStorage.removeItem(LS_KEY); }}>Clear</Button>
            </div>
            <p className="text-xs text-ink-faint">CSV format: <code className="rounded bg-background px-1">state,sales,orders</code>. State can be a name or 2-letter code. Imported locally in your browser; no upload.</p>

            <div className="space-y-3">
              {rows.length === 0 ? <p className="rounded-xl border border-dashed border-line p-6 text-sm text-ink-soft">Select states above to see thresholds and enter your numbers.</p> : rows.map(({ st, sales, orders, res }) => {
                const n = numbers[st.code] ?? { s: "", o: "" };
                const tone = STATUS_TONE[res.status];
                const salesPct = Math.min(100, (res.pctSales ?? 0) * 100);
                const txPct = Math.min(100, (res.pctTx ?? 0) * 100);
                return (
                  <div key={st.code} className={cn("rounded-xl border p-4", activeState===st.code?"border-brand bg-brand-soft/30":"border-line bg-surface")}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button className="text-left text-base font-semibold text-ink hover:text-brand" onClick={()=>setActiveState(st.code)}>{st.state}</button>
                          <Badge tone={tone.badge}>{tone.label}</Badge>
                          {!isVerified(st) && <Badge tone="neutral">Needs verification</Badge>}
                        </div>
                        <p className="mt-1 text-xs text-ink-faint">Threshold: {thresholdSummary(st)} · {st.measurementPeriod}</p>
                      </div>
                      <button aria-label={`Remove ${st.state}`} className="rounded-md p-1 text-ink-faint hover:bg-background hover:text-ink" onClick={()=>toggle(st.code)}><X className="h-4 w-4" /></button>
                    </div>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <label className="block"><span className="text-xs font-medium text-ink-soft">Sales into {st.state} (last 12 months)</span>
                        <input inputMode="numeric" value={fmtDisplay(n.s)} onChange={(e)=>setNum(st.code,"s",e.target.value)} placeholder="0" className="mt-1 h-10 w-full rounded-lg border border-line-strong bg-background px-3 text-sm tabular-nums" />
                      </label>
                      <label className="block"><span className="text-xs font-medium text-ink-soft">Transactions/orders {st.transactionThreshold ? "" : "(no order-count test)"}</span>
                        <input inputMode="numeric" value={fmtDisplay(n.o)} onChange={(e)=>setNum(st.code,"o",e.target.value)} placeholder="0" disabled={!st.transactionThreshold} className="mt-1 h-10 w-full rounded-lg border border-line-strong bg-background px-3 text-sm tabular-nums disabled:opacity-50" />
                      </label>
                    </div>
                    <div className="mt-3 space-y-2">
                      <div>
                        <div className="mb-1 flex justify-between text-[11px] text-ink-faint"><span>Sales progress</span><span>{st.salesThreshold ? `${formatMoney(sales)} / ${formatMoney(st.salesThreshold)}` : "No verified threshold"}</span></div>
                        <div className="h-2 rounded-full bg-line"><div className={cn("h-2 rounded-full", tone.bar)} style={{ width: `${salesPct}%` }} /></div>
                      </div>
                      {st.transactionThreshold ? (
                        <div>
                          <div className="mb-1 flex justify-between text-[11px] text-ink-faint"><span>Transaction progress</span><span>{formatInt(orders)} / {formatInt(st.transactionThreshold)}</span></div>
                          <div className="h-2 rounded-full bg-line"><div className={cn("h-2 rounded-full", tone.bar)} style={{ width: `${txPct}%` }} /></div>
                        </div>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>State details</CardTitle>
              <CardDescription>{active ? `${active.state} economic nexus details.` : "Select a state to see details."}</CardDescription>
            </CardHeader>
            <CardContent>
              {!active ? <p className="text-sm text-ink-soft">No state selected.</p> : (
                <div className="space-y-3 text-sm">
                  <div className="flex flex-wrap gap-2">
                    {activeRow && <Badge tone={STATUS_TONE[activeRow.res.status].badge}>{STATUS_TONE[activeRow.res.status].label}</Badge>}
                    {isVerified(active) ? <Badge tone="brand">Verified {active.lastVerified}</Badge> : <Badge tone="warning">Needs verification</Badge>}
                  </div>
                  <dl className="grid grid-cols-2 gap-3">
                    <div><dt className="text-xs text-ink-faint">Sales threshold</dt><dd className="font-medium text-ink">{formatMoney(active.salesThreshold)}</dd></div>
                    <div><dt className="text-xs text-ink-faint">Transaction threshold</dt><dd className="font-medium text-ink">{active.transactionThreshold ? formatInt(active.transactionThreshold) : "None"}</dd></div>
                    <div><dt className="text-xs text-ink-faint">Rule</dt><dd className="font-medium text-ink">{active.thresholdCombination === "and" ? "Both required (AND)" : active.thresholdCombination === "or" ? "Either triggers (OR)" : "Sales only / verify"}</dd></div>
                    <div><dt className="text-xs text-ink-faint">Measurement period</dt><dd className="font-medium text-ink">{active.measurementPeriod}</dd></div>
                    <div><dt className="text-xs text-ink-faint">Your sales</dt><dd className="font-medium text-ink">{formatMoney(activeRow?.sales ?? 0)}</dd></div>
                    <div><dt className="text-xs text-ink-faint">Your orders</dt><dd className="font-medium text-ink">{formatInt(activeRow?.orders ?? 0)}</dd></div>
                    <div><dt className="text-xs text-ink-faint">Last verified</dt><dd className="font-medium text-ink">{active.lastVerified ?? "Not verified"}</dd></div>
                    <div><dt className="text-xs text-ink-faint">Official source</dt><dd className="font-medium text-ink"><a className="text-brand underline underline-offset-2" href={active.sourceUrl} target="_blank" rel="noopener noreferrer">State source</a></dd></div>
                  </dl>
                  <p className="text-ink-soft">{active.notes || "No additional notes."}</p>
                  <div className="flex flex-wrap gap-2">
                    <a className="inline-flex h-9 items-center rounded-lg bg-brand px-3 text-sm font-semibold text-white hover:bg-brand-strong" href={active.registrationUrl} target="_blank" rel="noopener noreferrer">Registration portal</a>
                    <a className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-sm font-medium text-ink hover:bg-brand-soft" href={`/sales-tax-nexus/${active.slug}`}>State guide</a>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Marketplace facilitator note</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-ink-soft">
              <p><strong className="text-ink">Etsy/Amazon:</strong> In many states, marketplace facilitators collect and remit sales tax on marketplace-facilitated sales. That does not automatically mean you can ignore nexus rules; states differ on whether facilitated sales count toward thresholds and what registration/filing duties remain.</p>
              <p><strong className="text-ink">Shopify / your own website:</strong> Sales through your own store usually count toward your economic nexus thresholds and you may be responsible for collecting/remitting where you have nexus.</p>
              <p className="rounded-lg border border-warning/30 bg-warning-soft p-3 text-warning"><AlertTriangle className="mr-1 inline h-4 w-4" />This tool is for planning only. Confirm with the state Department of Revenue or a qualified tax professional before registering, collecting, or filing.</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Report summary</CardTitle>
              <CardDescription>Use for internal planning. Not tax advice.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              {rows.length === 0 ? <p className="text-ink-soft">No states selected.</p> : rows.map(({st,res,sales,orders}) => (
                <div key={st.code} className="flex items-center justify-between gap-3 border-b border-line py-2 last:border-0">
                  <div><p className="font-medium text-ink">{st.state}</p><p className="text-xs text-ink-faint">{formatMoney(sales)} · {formatInt(orders)} orders</p></div>
                  <Badge tone={STATUS_TONE[res.status].badge}>{STATUS_TONE[res.status].label}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
