"use client";

import { ComposableMap, Geographies, Geography, ZoomableGroup } from "react-simple-maps";
import { useState } from "react";
import type { NexusStatus } from "@/lib/nexus/nexus-data";

const GEO_URL = "https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json";

const FIPS_TO_CODE: Record<string, string> = {
  "01":"AL","02":"AK","04":"AZ","05":"AR","06":"CA","08":"CO","09":"CT","10":"DE","11":"DC","12":"FL","13":"GA","15":"HI","16":"ID","17":"IL","18":"IN","19":"IA","20":"KS","21":"KY","22":"LA","23":"ME","24":"MD","25":"MA","26":"MI","27":"MN","28":"MS","29":"MO","30":"MT","31":"NE","32":"NV","33":"NH","34":"NJ","35":"NM","36":"NY","37":"NC","38":"ND","39":"OH","40":"OK","41":"OR","42":"PA","44":"RI","45":"SC","46":"SD","47":"TN","48":"TX","49":"UT","50":"VT","51":"VA","53":"WA","54":"WV","55":"WI","56":"WY"
};

const STATUS_FILL: Record<NexusStatus | "no-sales-tax", { base: string; hover: string; label: string }> = {
  nexus: { base: "#dc2626", hover: "#b91c1c", label: "Nexus likely" },
  approaching: { base: "#f59e0b", hover: "#d97706", label: "Approaching threshold" },
  below: { base: "#16a34a", hover: "#15803d", label: "Below threshold" },
  "no-data": { base: "#9ca3af", hover: "#6b7280", label: "Needs verification / no data" },
  "no-sales-tax": { base: "#d1d5db", hover: "#9ca3af", label: "No state sales tax" },
};

export type MapStatus = NexusStatus | "no-sales-tax";

export function UsNexusMap({
  statusByCode,
  selectedCode,
  onSelect,
  filter,
}: {
  statusByCode: Record<string, MapStatus>;
  selectedCode: string | null;
  onSelect: (code: string) => void;
  filter: "all" | NexusStatus | "no-data";
}) {
  const [zoom, setZoom] = useState(1);
  const [center, setCenter] = useState<[number, number]>([-96, 38]);

  const visible = (code: string) => {
    if (filter === "all") return true;
    const st = statusByCode[code.toLowerCase()] ?? "no-data";
    return st === filter;
  };

  return (
    <div className="w-full">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <button type="button" className="rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:bg-brand-soft" onClick={() => setZoom((z) => Math.min(4, z + 0.5))}>Zoom in</button>
        <button type="button" className="rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:bg-brand-soft" onClick={() => setZoom((z) => Math.max(1, z - 0.5))}>Zoom out</button>
        <button type="button" className="rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:bg-brand-soft" onClick={() => { setZoom(1); setCenter([-96, 38]); }}>Reset</button>
        <span className="text-xs text-ink-faint">Click a state for details. Use filters above to highlight.</span>
      </div>
      <div className="overflow-hidden rounded-2xl border border-line bg-[#f8fafc] dark:bg-[#0f172a]">
        <ComposableMap projection="geoAlbersUsa" projectionConfig={{ scale: 1000 }} width={980} height={560} style={{ width: "100%", height: "auto" }}>
          <ZoomableGroup zoom={zoom} center={center} onMoveEnd={(position: { coordinates: [number, number]; zoom: number }) => { setCenter(position.coordinates); setZoom(position.zoom); }} minZoom={1} maxZoom={6}>
            <Geographies geography={GEO_URL}>
              {({ geographies }: { geographies: Array<{ id: string | number; rsmKey: string; properties: { name: string } }> }) =>
                geographies.map((geo) => {
                  const fips = String(geo.id).padStart(2, "0");
                  const code = FIPS_TO_CODE[fips];
                  if (!code) return null;
                  const lower = code.toLowerCase();
                  const st = statusByCode[lower] ?? "no-data";
                  const isSelected = selectedCode?.toLowerCase() === lower;
                  const dimmed = !visible(lower);
                  const fill = STATUS_FILL[st];
                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      onClick={() => onSelect(lower)}
                      tabIndex={0}
                      onKeyDown={(event: React.KeyboardEvent<SVGPathElement>) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onSelect(lower); } }}
                      aria-label={`${geo.properties.name} ${fill.label}`}
                      style={{
                        default: { fill: fill.base, stroke: isSelected ? "#111827" : "#ffffff", strokeWidth: isSelected ? 1.6 : 0.75, opacity: dimmed ? 0.25 : 1, outline: "none", cursor: "pointer" },
                        hover: { fill: fill.hover, stroke: "#111827", strokeWidth: 1.2, opacity: dimmed ? 0.35 : 1, outline: "none", cursor: "pointer" },
                        pressed: { fill: fill.hover, stroke: "#111827", strokeWidth: 1.6, outline: "none" },
                      }}
                    />
                  );
                })
              }
            </Geographies>
          </ZoomableGroup>
        </ComposableMap>
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-ink-soft">
        {(Object.keys(STATUS_FILL) as MapStatus[]).map((k) => (
          <span key={k} className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-sm border border-black/10" style={{ background: STATUS_FILL[k].base }} />
            {STATUS_FILL[k].label}
          </span>
        ))}
      </div>
      <p className="mt-2 text-[11px] leading-relaxed text-ink-faint">Map shows your entered sales against published economic-nexus thresholds. &ldquo;Needs verification&rdquo; means the threshold data has not been confirmed against the official state source. This is an informational planning view, not tax advice.</p>
    </div>
  );
}
