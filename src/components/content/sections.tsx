import Link from "next/link";
import { CALCULATOR_DISCLAIMER, FEE_DATA_NOTE } from "@/lib/seo/schema";

interface ContentSectionProps {
  title: string;
  children: React.ReactNode;
  id?: string;
}

/** Shared prose section wrapper for calculator pages. */
export function ContentSection({ title, children, id }: ContentSectionProps) {
  return (
    <section className="mt-10" id={id}>
      <h2 className="text-xl font-bold text-ink sm:text-2xl">{title}</h2>
      <div className="prose-section mt-3 space-y-4 text-sm leading-relaxed text-ink-soft sm:text-base">
        {children}
      </div>
    </section>
  );
}

/** FAQ accordion with native details/summary (keyboard accessible, no JS). */
export function FaqList({ faqs }: { faqs: { question: string; answer: string }[] }) {
  return (
    <div className="mt-4 space-y-3">
      {faqs.map((faq) => (
        <details
          key={faq.question}
          className="group rounded-xl border border-line bg-surface open:border-brand-border"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 text-sm font-semibold text-ink marker:hidden">
            {faq.question}
            <Chevron />
          </summary>
          <p className="px-4 pb-4 text-sm leading-relaxed text-ink-soft">{faq.answer}</p>
        </details>
      ))}
    </div>
  );
}

function Chevron() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="h-4 w-4 shrink-0 text-ink-faint transition-transform group-open:rotate-180"
      aria-hidden
    >
      <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** The standing disclaimer shown under every calculator. */
export function DisclaimerNote({ text = CALCULATOR_DISCLAIMER }: { text?: string }) {
  return (
    <p className="mt-6 rounded-xl bg-background p-4 text-xs leading-relaxed text-ink-faint">
      {text}
    </p>
  );
}

export function FeeDataNote() {
  return (
    <p className="text-xs leading-relaxed text-ink-faint">
      {FEE_DATA_NOTE} Sources:{" "}
      <Link
        href="https://help.etsy.com/hc/en-us/articles/115014483627-What-are-the-Fees-and-Taxes-for-Selling-on-Etsy"
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-2 hover:text-brand"
      >
        fees &amp; taxes
      </Link>
      ,{" "}
      <Link
        href="https://help.etsy.com/hc/en-us/articles/115015628847-What-are-Payment-Processing-Fees-for-Selling-on-Etsy"
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-2 hover:text-brand"
      >
        processing rates
      </Link>
      ,{" "}
      <Link
        href="https://help.etsy.com/hc/en-us/articles/1500011073202-What-is-a-Regulatory-Operating-Fee"
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-2 hover:text-brand"
      >
        regulatory operating fee
      </Link>
      .
    </p>
  );
}
