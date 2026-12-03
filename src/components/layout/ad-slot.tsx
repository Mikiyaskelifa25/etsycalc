"use client";

import { Megaphone } from "lucide-react";
import { useEffect } from "react";

const SLOT_ENV: Record<"home" | "article" | "calculator", string | undefined> = {
  home: process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME,
  article: process.env.NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE,
  calculator: process.env.NEXT_PUBLIC_ADSENSE_SLOT_CALCULATOR,
};

/**
 * Advertising areas for EtsyCalc.
 *
 * - When Google AdSense is fully configured (NEXT_PUBLIC_ADSENSE_CLIENT plus
 *   the matching NEXT_PUBLIC_ADSENSE_SLOT_* ID), a real responsive ad unit
 *   renders here.
 * - Otherwise a clean, clearly-labeled "reserved ad space" placeholder is
 *   shown — it never fabricates ad content, products or partners, and it sits
 *   only between content sections, never beside calculator inputs or results.
 *
 * `variant` only shapes the placeholder preview:
 *   leaderboard → wide horizontal band (hero/blog breaks)
 *   panel       → tall band for page-bottom placements
 */
export function AdSlot({
  placement,
  variant = "panel",
  className,
}: {
  placement: "home" | "article" | "calculator";
  variant?: "leaderboard" | "panel";
  className?: string;
}) {
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
  const slot = SLOT_ENV[placement];

  useEffect(() => {
    if (!client || !slot) return;
    try {
      const w = window as unknown as { adsbygoogle?: unknown[] };
      w.adsbygoogle = w.adsbygoogle || [];
      w.adsbygoogle.push({});
    } catch {
      /* AdSense script blocked — the slot stays empty */
    }
  }, [client, slot]);

  const minHeight = variant === "leaderboard" ? 128 : 168;

  if (client && slot) {
    return (
      <aside aria-label="Advertisement" className={className}>
        <ins
          className="adsbygoogle block"
          style={{ display: "block", minHeight }}
          data-ad-client={client}
          data-ad-slot={slot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </aside>
    );
  }

  return (
    <aside aria-label="Reserved advertising space" className={className}>
      <div
        className="relative flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-line-strong bg-surface/70 px-6 py-8 text-center"
        style={{ minHeight }}
      >
        <span className="absolute left-5 top-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-faint">
          Advertisement
        </span>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-soft">
          <Megaphone className="h-4 w-4 text-brand" aria-hidden />
        </span>
        <p className="text-sm font-semibold text-ink-soft">Reserved ad space</p>
        <p className="max-w-md text-xs leading-relaxed text-ink-faint">
          A clean, dedicated monetization spot between content sections — never beside calculator inputs or results.
          Connect Google AdSense with{" "}
          <code className="rounded bg-background px-1 py-0.5 font-mono text-[10px]">NEXT_PUBLIC_ADSENSE_CLIENT</code> to
          go live.
        </p>
        <p className="text-[11px] text-ink-faint/80">
          {variant === "leaderboard"
            ? "Ideal for a responsive leaderboard unit"
            : "Ideal for an in-content responsive unit"}
        </p>
      </div>
    </aside>
  );
}
