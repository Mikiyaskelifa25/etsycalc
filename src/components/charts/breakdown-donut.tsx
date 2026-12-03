"use client";

import { formatMoney, type Minor } from "@/lib/money";
import type { CurrencyCode } from "@/config/currencies";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

export interface DonutSlice {
  name: string;
  amountMinor: Minor;
  color: string;
}

const PALETTE = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)", "var(--chart-6)", "var(--chart-8)", "var(--chart-7)"];

/**
 * "Where the money goes" donut. The legend doubles as an accessible text
 * alternative, so the chart carries role="img" with a descriptive label.
 */
export function BreakdownDonut({
  slices,
  currency,
  ariaLabel,
}: {
  slices: DonutSlice[];
  currency: CurrencyCode;
  ariaLabel: string;
}) {
  const data = slices
    .filter((s) => s.amountMinor > 0n)
    .map((s, i) => ({
      name: s.name,
      value: Number(s.amountMinor) / 10 ** (currency === "JPY" || currency === "VND" ? 0 : 2),
      color: s.color ?? PALETTE[i % PALETTE.length],
      amountMinor: s.amountMinor,
    }));

  if (data.length === 0) return null;

  return (
    <div>
      <div role="img" aria-label={ariaLabel} className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius="55%"
              outerRadius="85%"
              paddingAngle={2}
              strokeWidth={0}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value, name) => {
                const match = data.find((d) => d.name === name);
                return [formatMoney(match?.amountMinor ?? BigInt(Math.round(Number(value) * 100)), currency), name];
              }}
              contentStyle={{
                borderRadius: 12,
                border: "1px solid var(--line)",
                backgroundColor: "var(--surface)",
                color: "var(--ink)",
                fontSize: 12,
                boxShadow: "0 4px 12px rgb(0 0 0 / 0.08)",
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
        {data.map((entry) => (
          <li key={entry.name} className="flex items-center justify-between gap-2 text-sm">
            <span className="flex min-w-0 items-center gap-2 text-ink-soft">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: entry.color }} aria-hidden />
              <span className="truncate">{entry.name}</span>
            </span>
            <span className="shrink-0 font-semibold tabular-nums text-ink">
              {formatMoney(entry.amountMinor, currency)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
