import Link from "next/link";
import { CALCULATORS, calculatorPath } from "@/config/calculators";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center">
      <p className="text-sm font-semibold uppercase tracking-wide text-brand">404</p>
      <h1 className="mt-2 text-3xl font-bold text-ink">This page took an unexpected fee</h1>
      <p className="mt-3 text-ink-soft">
        The page you&apos;re looking for doesn&apos;t exist. Jump back into a calculator or read the seller guides.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex h-11 items-center rounded-lg bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-strong"
        >
          Back to the homepage
        </Link>
        <Link
          href="/blog"
          className="inline-flex h-11 items-center rounded-lg border border-line-strong bg-surface px-5 text-sm font-semibold text-ink transition-colors hover:bg-brand-soft"
        >
          Browse guides
        </Link>
      </div>
      <div className="mt-12 grid gap-3 text-left sm:grid-cols-2">
        {CALCULATORS.slice(0, 4).map((calc) => (
          <Link
            key={calc.slug}
            href={calculatorPath(calc.slug)}
            className="rounded-xl border border-line bg-surface p-4 text-sm font-medium text-ink transition-colors hover:border-brand-border hover:bg-brand-soft"
          >
            {calc.name}
          </Link>
        ))}
      </div>
    </div>
  );
}
