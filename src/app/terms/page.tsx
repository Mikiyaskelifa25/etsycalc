import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { JsonLd } from "@/components/seo/json-ld";
import { site } from "@/config/site";
import { breadcrumbSchema } from "@/lib/seo/schema";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "EtsyCalc's terms of use: what the calculators are for, the limits of the estimates, intellectual property, and limitations of liability.",
  alternates: { canonical: "/terms" },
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

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Terms of Use", path: "/terms" },
        ]}
      />
      <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Terms of Use</h1>
      <p className="mt-3 text-sm text-ink-faint">Last updated: {UPDATED}</p>

      <Section title="1. What EtsyCalc is">
        <p>
          EtsyCalc provides free, browser-based calculators and educational guides for Etsy sellers. The site is an
          independent project and is not affiliated with, endorsed by, sponsored by, or operated by Etsy, Inc. &quot;Etsy&quot; is a trademark of Etsy, Inc.; references are for identification and description of the tools&apos; purpose only.
        </p>
      </Section>

      <Section title="2. Estimates, not advice">
        <p>
          All calculations are estimates for planning purposes. Actual Etsy charges depend on your seller location, order
          details, applicable taxes, currency conversion, and Etsy&apos;s policies, which can change at any time. Nothing
          on this site is financial, accounting, tax, or legal advice, and no calculator output should be treated as a
          guarantee of what Etsy will charge or what you will earn. Always verify figures in your Etsy Payments account
          and the official Etsy Help Center, and consult a qualified professional for your specific situation.
        </p>
      </Section>

      <Section title="3. No warranty">
        <p>
          The site and its contents are provided &quot;as is&quot; and &quot;as available&quot; without warranties of any
          kind, express or implied, including accuracy, completeness, merchantability, or fitness for a particular
          purpose. Fee data is verified against Etsy&apos;s official documentation as of the dated dataset version shown
          on the site, but rates may change without notice.
        </p>
      </Section>

      <Section title="4. Limitation of liability">
        <p>
          To the maximum extent permitted by law, EtsyCalc&apos;s operators are not liable for any losses, decisions,
          missed profits, tax outcomes, or damages arising from use of — or reliance on — the calculators, guides, or
          downloadable resources. Using the site means accepting that you remain responsible for your own business
          decisions.
        </p>
      </Section>

      <Section title="5. Acceptable use">
        <p>
          You may use and share the tools freely, including linking to any page. You may not misrepresent the site&apos;s
          output as official Etsy figures, scrape or resell the site as a service, attempt to disrupt its availability,
          or use it in violation of applicable law.
        </p>
      </Section>

      <Section title="6. Intellectual property">
        <p>
          The EtsyCalc name, design, code, written guides, and downloadable resources are the property of the
          site&apos;s operators unless otherwise stated. Etsy-related figures cited from Etsy&apos;s public Help Center
          remain the property of Etsy, Inc. and are cited with attribution.
        </p>
      </Section>

      <Section title="7. Your data">
        <p>
          Calculator inputs stay in your browser&apos;s local storage on your device. Our data practices are described in
          the{" "}
          <a href="/privacy-policy" className="font-medium text-brand underline underline-offset-2">
            Privacy Policy
          </a>
          .
        </p>
      </Section>

      <Section title="8. Changes and contact">
        <p>
          We may update these terms as the site evolves; the date above reflects the current version. Questions and
          requests can be sent to{" "}
          <a href={`mailto:${site.email}`} className="font-medium text-brand underline underline-offset-2">
            {site.email}
          </a>
          .
        </p>
      </Section>

      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Terms of Use", path: "/terms" },
        ])}
      />
    </div>
  );
}
