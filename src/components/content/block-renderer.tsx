import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import { ArrowRight, Lightbulb, TriangleAlert } from "lucide-react";
import type { Block } from "@/types/content";
import type { ReactNode } from "react";

/** Render **bold** and [label](href) inside content strings as React nodes. */
export function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*)|(\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let key = 0;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) nodes.push(text.slice(lastIndex, match.index));
    const token = match[0];
    if (token.startsWith("**")) {
      nodes.push(
        <strong key={key++} className="font-semibold text-ink">
          {token.slice(2, -2)}
        </strong>,
      );
    } else {
      const closeBracket = token.indexOf("]");
      const label = token.slice(1, closeBracket);
      const href = token.slice(closeBracket + 2, -1);
      nodes.push(
        <Link
          key={key++}
          href={href}
          className="font-medium text-brand underline underline-offset-2 transition-colors hover:text-brand-strong"
        >
          {label}
        </Link>,
      );
    }
    lastIndex = match.index + token.length;
  }
  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return nodes;
}

const calloutStyles = {
  info: { wrap: "border-info/25 bg-info-soft", icon: null, title: "text-info" },
  tip: { wrap: "border-brand-border bg-brand-soft", icon: <Lightbulb className="h-4 w-4 text-brand" aria-hidden />, title: "text-brand-strong" },
  warn: { wrap: "border-warning/30 bg-warning-soft", icon: <TriangleAlert className="h-4 w-4 text-warning" aria-hidden />, title: "text-warning" },
} as const;

export function BlockRenderer({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-5">
      {blocks.map((block, index) => (
        <BlockRendererItem key={index} block={block} />
      ))}
    </div>
  );
}

function BlockRendererItem({ block }: { block: Block }) {
  switch (block.type) {
    case "p":
      return <p className="leading-relaxed text-ink-soft">{renderInline(block.text)}</p>;
    case "h2":
      return (
        <h2 className="pt-3 text-xl font-bold text-ink sm:text-2xl">{block.text}</h2>
      );
    case "h3":
      return <h3 className="pt-1 text-lg font-semibold text-ink">{block.text}</h3>;
    case "ul":
      return (
        <ul className="list-disc space-y-1.5 pl-6 leading-relaxed text-ink-soft">
          {block.items.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol className="list-decimal space-y-1.5 pl-6 leading-relaxed text-ink-soft">
          {block.items.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </ol>
      );
    case "table":
      return (
        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[480px] border-collapse text-sm">
            {block.caption ? (
              <caption className="bg-background px-4 py-2 text-left text-xs font-medium text-ink-faint">
                {block.caption}
              </caption>
            ) : null}
            <thead>
              <tr className="border-b border-line bg-brand-soft/60">
                {block.head.map((h) => (
                  <th key={h} scope="col" className="px-4 py-2.5 text-left font-semibold text-ink">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, i) => (
                <tr key={i} className="border-b border-line last:border-0">
                  {row.map((cell, j) => (
                    <td key={j} className={cn("px-4 py-2.5 align-top text-ink-soft", j === 0 && "font-medium text-ink")}>
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "callout": {
      const style = calloutStyles[block.tone];
      return (
        <div className={cn("rounded-xl border p-4", style.wrap)}>
          <p className={cn("flex items-center gap-2 text-sm font-semibold", style.title)}>
            {style.icon}
            {block.title ?? (block.tone === "warn" ? "Watch out" : block.tone === "tip" ? "Tip" : "Good to know")}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{renderInline(block.text)}</p>
        </div>
      );
    }
    case "formula":
      return (
        <figure className="rounded-xl border border-line bg-surface p-4">
          <code className="block whitespace-pre-wrap font-mono text-sm leading-relaxed text-ink">{block.text}</code>
          {block.caption ? (
            <figcaption className="mt-2 text-xs text-ink-faint">{block.caption}</figcaption>
          ) : null}
        </figure>
      );
    case "example":
      return (
        <figure className="rounded-xl border border-brand-border bg-brand-soft p-4">
          <figcaption className="text-sm font-semibold text-ink">{block.title}</figcaption>
          <dl className="mt-2 space-y-1">
            {block.lines.map((line) => (
              <div key={line.label} className="flex items-baseline justify-between gap-3 text-sm">
                <dt className="text-ink-soft">{line.label}</dt>
                <dd
                  className={cn(
                    "shrink-0 font-semibold tabular-nums",
                    line.tone === "pos" && "text-brand-strong",
                    line.tone === "neg" && "text-danger",
                    (!line.tone || line.tone === "muted") && "text-ink",
                  )}
                >
                  {line.value}
                </dd>
              </div>
            ))}
          </dl>
        </figure>
      );
    case "cta":
      return (
        <div className="rounded-xl border border-line bg-surface p-5 text-center">
          <p className="text-sm text-ink-soft">{block.text}</p>
          <Link
            href={block.href}
            className="mt-3 inline-flex h-10 items-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
          >
            {block.label}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      );
  }
}
