"use client";

import { DOWNLOADS, type DownloadableResource } from "@/config/downloads";
import { trackEvent } from "@/lib/analytics/gtag";
import { FileText } from "lucide-react";

/**
 * Downloadable seller resources. Renders nothing when the config is empty —
 * only real files that exist in /public/downloads are ever listed.
 */
export function DownloadsSection({ className }: { className?: string }) {
  if (DOWNLOADS.length === 0) return null;
  return (
    <section aria-labelledby="downloads-heading" className={className}>
      <h2 id="downloads-heading" className="text-2xl font-bold text-ink sm:text-3xl">
        Free seller resources
      </h2>
      <p className="mt-2 max-w-2xl text-ink-soft">
        Printable companions to the calculators. No email required — download and use them.
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {DOWNLOADS.map((item: DownloadableResource) => (
          <div key={item.slug} className="flex flex-col rounded-2xl border border-line bg-surface p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <FileText className="h-5 w-5" aria-hidden />
            </span>
            <h3 className="mt-3 text-base font-semibold text-ink">{item.title}</h3>
            <p className="mt-1.5 flex-1 text-sm leading-relaxed text-ink-soft">{item.description}</p>
            <p className="mt-2 text-xs text-ink-faint">{item.sizeLabel} · Free</p>
            <a
              href={item.fileName}
              download
              onClick={() => trackEvent("worksheet_downloaded", { resource: item.slug })}
              className="mt-4 inline-flex h-10 items-center justify-center rounded-lg bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
            >
              Download the worksheet
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}
