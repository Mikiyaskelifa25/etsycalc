import { site } from "@/config/site";
import { ETSY_FEES_LAST_VERIFIED, ETSY_FEES_VERSION, FEE_SOURCES } from "@/config/etsy-fees";

/** The standing disclaimer shown on every calculator. */
export const CALCULATOR_DISCLAIMER =
  "These calculations are estimates for planning purposes. Your actual Etsy charges may differ depending on your seller location, order details, applicable taxes, currency conversion, and Etsy policy changes. Always check your Etsy Payment account and official fee documentation.";

export const FEE_DATA_NOTE = `Fee dataset v${ETSY_FEES_VERSION}, verified ${ETSY_FEES_LAST_VERIFIED} against Etsy's official Help Center.`;

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.name,
    url: site.url,
    description: site.description,
    logo: { "@type": "ImageObject", url: `${site.url}/icon.svg` },
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.name,
    url: site.url,
    description: site.description,
    inLanguage: "en",
    publisher: { "@type": "Organization", name: site.name, url: site.url },
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${site.url}${item.path}`,
    })),
  };
}

export function webApplicationSchema(name: string, path: string, description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name,
    url: `${site.url}${path}`,
    description,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Any (web browser)",
    browserRequirements: "Requires JavaScript",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };
}

export function faqPageSchema(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

export function articleSchema(meta: {
  title: string;
  description: string;
  path: string;
  publishedOn: string;
  updatedOn: string;
  authorName: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: meta.title,
    description: meta.description,
    mainEntityOfPage: `${site.url}${meta.path}`,
    datePublished: meta.publishedOn,
    dateModified: meta.updatedOn,
    image: [`${site.url}/opengraph-image`],
    inLanguage: "en",
    author: { "@type": "Organization", name: meta.authorName },
    publisher: {
      "@type": "Organization",
      name: site.name,
      url: site.url,
      logo: { "@type": "ImageObject", url: `${site.url}/icon.svg` },
    },
  };
}

export { FEE_SOURCES };
