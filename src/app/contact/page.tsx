import { ContactForm } from "@/components/contact/contact-form";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { JsonLd } from "@/components/seo/json-ld";
import { site } from "@/config/site";
import { breadcrumbSchema } from "@/lib/seo/schema";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact EtsyCalc",
  description:
    "Contact the EtsyCalc team: fee-data corrections, bug reports, calculator suggestions and business inquiries.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ]}
      />
      <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Contact us</h1>
      <p className="mt-4 leading-relaxed text-ink-soft">
        Questions, bug reports, calculator suggestions, or a fee-data correction backed by your own Etsy statement —
        all of it is welcome. We read everything and fee-data fixes take priority.
      </p>
      <div className="mt-8">
        <ContactForm email={site.email} />
      </div>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ])}
      />
    </div>
  );
}
