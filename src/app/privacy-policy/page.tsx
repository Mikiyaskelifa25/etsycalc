import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { JsonLd } from "@/components/seo/json-ld";
import { site } from "@/config/site";
import { breadcrumbSchema } from "@/lib/seo/schema";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "EtsyCalc's privacy policy: what we store (almost nothing), how calculator inputs stay in your browser, and what happens if analytics or advertising are enabled.",
  alternates: { canonical: "/privacy-policy" },
};

const UPDATED = "December 1, 2026";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="text-xl font-bold text-ink">{title}</h2>
      <div className="mt-3 space-y-3 leading-relaxed text-ink-soft">{children}</div>
    </section>
  );
}

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Privacy Policy", path: "/privacy-policy" },
        ]}
      />
      <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Privacy Policy</h1>
      <p className="mt-3 text-sm text-ink-faint">Last updated: {UPDATED}</p>

      <Section title="The short version">
        <p>
          EtsyCalc&apos;s calculators run entirely in your browser. We don&apos;t have accounts, we don&apos;t ask
          for your name or shop name, and your calculator inputs and results are stored only on your own device. We
          don&apos;t receive, process, or transmit your prices, costs, or any other financial inputs you type into the
          tools.
        </p>
      </Section>

      <Section title="What we store on your device">
        <p>
          Calculator form values are saved in your browser&apos;s <strong>localStorage</strong> so you can come back and
          pick up where you left off. This data stays on your device, never leaves it, and you can remove it any time by
          clearing your browser storage for this site.
        </p>
      </Section>

      <Section title="What we never collect">
        <ul className="list-disc space-y-1.5 pl-6">
          <li>Prices, costs, margins, or any other calculator inputs or results</li>
          <li>Account details — there are no accounts</li>
          <li>Shop names, email addresses via the calculators, or payment details</li>
        </ul>
        <p>
          The contact form composes a message in <em>your own</em> email client; we never store messages on this site.
          If you email us, we use your message only to respond and improve the tools.
        </p>
      </Section>

      <Section title="Analytics (only when configured)">
        <p>
          If analytics is enabled, we use Google Analytics 4 to count anonymous usage events — for example that a
          calculator was started or that a guide was opened. These events contain interaction labels such as the
          calculator type or country selected, <strong>never your financial inputs or results</strong>. IP addresses are
          anonymized where GA4 supports it. If the analytics ID is not configured, no analytics scripts load at all.
        </p>
      </Section>

      <Section title="Advertising (only when configured)">
        <p>
          If display advertising is enabled, Google AdSense may set cookies or use device identifiers to show and
          measure ads in designated slots. Ad slots only activate when the site operator has configured them, and they
          are never placed between calculator inputs and results. You can manage ad personalization in your Google
          settings. Without the AdSense configuration, no ad scripts load.
        </p>
      </Section>

      <Section title="Third-party links">
        <p>
          Our guides link to Etsy&apos;s official Help Center and other resources. Those sites have their own privacy
          practices; we encourage you to read them. We are not responsible for third-party content or policies.
        </p>
      </Section>

      <Section title="Your choices">
        <p>
          You can use every calculator with analytics and ads entirely unconfigured — they are optional integrations. To
          delete locally saved calculator data, clear your browser&apos;s site data. To ask us anything about privacy,
          email{" "}
          <a href={`mailto:${site.email}`} className="font-medium text-brand underline underline-offset-2">
            {site.email}
          </a>
          .
        </p>
      </Section>

      <Section title="Changes to this policy">
        <p>
          If we change this policy, we&apos;ll update the date at the top of the page. Material changes to how data is
          handled will be described clearly here.
        </p>
      </Section>

      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Privacy Policy", path: "/privacy-policy" },
        ])}
      />
    </div>
  );
}
