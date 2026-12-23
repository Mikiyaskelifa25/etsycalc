export type NexusStateContent = {
  /** Short, state-specific summary shown near top. */
  summary: string;
  /** What counts toward the threshold / measurement details. */
  whatCounts: string[];
  /** How marketplace facilitator sales (e.g. Etsy) are treated. */
  marketplaceSales: string[];
  /** Practical registration / next steps. */
  registrationSteps: string[];
  /** Worked example using the state's rule. */
  example: { title: string; lines: string[] };
  /** State-specific FAQs. */
  faqs: { question: string; answer: string }[];
  /** Official sources used for this page's state-specific claims. */
  sources: { label: string; url: string }[];
  /** Date the state-specific facts were checked against official sources (YYYY-MM-DD). */
  lastChecked: string;
};

type ContentMap = Record<string, NexusStateContent>;

const LAST_CHECKED = "2026-12-23";

export const STATE_CONTENT: ContentMap = {
  texas: {
    summary:
      "Texas uses a revenue-based economic nexus safe harbor for remote sellers. If your total Texas revenue is below $500,000 in the preceding 12 calendar months, Texas says you are not required to obtain a Texas tax permit or collect Texas tax under that remote-seller rule. Once you exceed the safe harbor, you must obtain a permit and begin collecting and remitting Texas tax by the first day of the fourth month after the month you exceed it.",
    whatCounts: [
      "The Texas Comptroller's remote-seller rule looks at total Texas revenue in the preceding 12 calendar months.",
      "Texas states that the amount includes sales of taxable products and services, including sales for resale and sales to exempt entities.",
      "Texas also states the amount includes separately stated handling, transportation, installation, and other similar fees you collect.",
      "Texas does not use a transaction-count threshold for this remote-seller safe harbor.",
    ],
    marketplaceSales: [
      "If you only sell through a marketplace provider that certifies it is collecting and reporting Texas sales and use tax on your behalf, Texas says you are not required to hold a Texas tax permit for those marketplace sales.",
      "Even when a marketplace provider collects for marketplace sales, keep records of all marketplace sales for at least four years as Texas requires.",
      "Sales you make through your own website or other direct channels are your responsibility to evaluate against the Texas threshold.",
    ],
    registrationSteps: [
      "Track total Texas revenue on a rolling preceding-12-calendar-month basis.",
      "If you exceed $500,000, apply for a Texas tax permit (Texas Online Tax Registration Application or Form AP-201). Remote sellers located outside the United States can submit Form AP-201 by email or fax as instructed by the Comptroller.",
      "Begin collecting and remitting Texas state and local use tax no later than the first day of the fourth month after the month you exceeded the safe harbor.",
      "Choose how you will handle local use tax. Texas allows eligible remote sellers to elect the single local use tax rate instead of destination local rates; review the Comptroller's rules before electing.",
    ],
    example: {
      title: "Worked example — Texas safe harbor",
      lines: [
        "A Washington-based Etsy seller makes $38,000/month in Texas sales through their own Shopify store for 12 months: $456,000 total Texas revenue. Result: below the $500,000 safe harbor (about 91% of threshold).",
        "In month 13 they make another $50,000 in Texas sales. Rolling 12-month Texas revenue becomes $506,000, so the safe harbor is exceeded in that month.",
        "The seller must obtain a Texas permit and begin collecting/remitting no later than the first day of the fourth month after the month the threshold was exceeded.",
        "If the same seller also made $20,000 on Etsy and Etsy certified it collects Texas tax as marketplace provider, those marketplace-only sales still need to be reviewed carefully: Texas counts total Texas revenue for the safe harbor test and requires records; confirm treatment with the Comptroller for your exact mix of channels.",
      ],
    },
    faqs: [
      {
        question: "Does Texas have a transaction-count threshold?",
        answer:
          "No. Texas's remote-seller safe harbor is based on total Texas revenue of $500,000 in the preceding 12 calendar months. Texas does not use a separate transaction-count test for this rule.",
      },
      {
        question: "Do marketplace sales count toward the Texas $500,000 amount?",
        answer:
          "Texas measures the safe harbor using total Texas revenue and includes sales for resale and exempt-entity sales in that total. If a marketplace provider certifies it collects and remits Texas tax for marketplace sales, Texas says the remote seller is not required to hold a Texas permit for those marketplace-only sales, but records are still required. Confirm how your specific sales mix is treated with the Texas Comptroller.",
      },
      {
        question: "When do I need to start collecting Texas tax after crossing the threshold?",
        answer:
          "Texas says a remote seller who exceeds the $500,000 safe harbor must obtain a permit and begin collecting and remitting state and local use tax on Texas sales no later than the first day of the fourth month after the month the safe harbor was exceeded.",
      },
      {
        question: "What is Texas single local use tax rate?",
        answer:
          "Texas allows eligible remote sellers to elect a single local use tax rate instead of collecting the local rate for each destination. The Comptroller publishes the rate (currently 1.75% on the remote-seller page). Businesses located in Texas and marketplace providers collecting on behalf of marketplace sellers cannot use this option.",
      },
    ],
    sources: [
      { label: "Texas Comptroller — Remote Sellers", url: "https://comptroller.texas.gov/taxes/sales/remote-sellers.php" },
      { label: "Texas Comptroller — Sales Tax", url: "https://comptroller.texas.gov/taxes/sales/" },
    ],
    lastChecked: LAST_CHECKED,
  },

  "new-york": {
    summary:
      "New York uses an economic nexus test for businesses with no physical presence. You must register as a New York sales tax vendor if, in the immediately preceding four sales tax quarters, you had more than $500,000 in gross receipts from sales of tangible personal property delivered into New York AND made more than 100 sales of tangible personal property delivered into New York.",
    whatCounts: [
      "Both parts of the test must be met: more than $500,000 in gross receipts AND more than 100 sales transactions.",
      "The lookback period is the immediately preceding four sales tax quarters. New York sales tax quarters are March 1–May 31, June 1–August 31, September 1–November 30, and December 1–February 28/29.",
      "Gross receipts means the amount received for all sales of tangible personal property delivered into New York, whether taxable or exempt, without any deductions for expenses.",
      "Sales transactions means each invoice, sales slip, contract, or other memorandum of sale for tangible personal property delivered into New York, whether taxable or exempt, including sales for resale.",
    ],
    marketplaceSales: [
      "New York's FAQ says sales made through an online marketplace should be included when determining if you meet the registration requirements.",
      "Meeting the threshold means you must register as a New York sales tax vendor. Confirm with the New York Tax Department how marketplace-facilitator collection affects your specific filing obligations.",
      "If you are already registered because you have physical presence in New York, this remote-seller rule does not change that obligation.",
    ],
    registrationSteps: [
      "Review New York-delivered sales for the immediately preceding four sales tax quarters (gross receipts and number of transactions).",
      "If you meet both thresholds, register as a New York sales tax vendor. New York says you must file a certificate of registration within 30 days after the day you met the thresholds and begin to collect tax 20 days thereafter.",
      "Register through New York Business Express / the Tax Department's sales tax registration process.",
      "If you later fall below both thresholds for the most recent four sales tax quarters and have no other New York vendor connections, New York says you can file a final return and stop collecting New York State sales tax (or remain registered if you prefer).",
    ],
    example: {
      title: "Worked example — New York AND test",
      lines: [
        "An Etsy seller ships 180 orders of handmade goods to New York customers over the immediately preceding four sales tax quarters, totaling $420,000 in gross receipts. Result: transaction count is over 100, but gross receipts are not over $500,000, so the New York economic nexus test is not met.",
        "In the next quarter they ship 40 more New York orders totaling $95,000. Looking at the new immediately preceding four sales tax quarters, they now have 210 transactions and $505,000 gross receipts. Both parts are met.",
        "The seller must register within 30 days after meeting the thresholds and begin collecting New York sales tax 20 days thereafter.",
        "Because New York counts gross receipts from sales of tangible personal property delivered into New York including taxable/exempt/resale sales, the seller should use gross delivered sales totals, not just taxable totals.",
      ],
    },
    faqs: [
      {
        question: "Is New York an OR or AND threshold?",
        answer:
          "AND. New York requires both: more than $500,000 in gross receipts from sales of tangible personal property delivered into New York AND more than 100 sales transactions in the immediately preceding four sales tax quarters.",
      },
      {
        question: "What counts as a New York sales transaction?",
        answer:
          "New York defines sales transactions as each invoice, sales slip, contract, or other memorandum of sale issued for the sale of tangible personal property delivered into New York State, whether taxable or exempt, including sales for resale.",
      },
      {
        question: "Do Etsy marketplace sales count when checking the threshold?",
        answer:
          "New York's FAQ states that sales made through an online marketplace should be included in the calculation when determining if you meet the requirements.",
      },
      {
        question: "When do I start collecting New York sales tax?",
        answer:
          "New York guidance says you must file a certificate of registration within 30 days after the day you met the thresholds and begin to collect tax 20 days thereafter.",
      },
    ],
    sources: [
      { label: "New York Tax Department — Sales tax nexus obligations", url: "https://www.tax.ny.gov/pubs_and_bulls/publications/sales/nexus.htm" },
      { label: "NY TSB-M-19(4)S — Registration requirement for businesses with no physical presence", url: "https://www.tax.ny.gov/pdf/memos/sales/m19_4s.pdf" },
    ],
    lastChecked: LAST_CHECKED,
  },

  pennsylvania: {
    summary:
      "Pennsylvania uses an economic nexus sales threshold for remote sellers and marketplace facilitators with no physical presence. If you have more than $100,000 in Pennsylvania gross sales in the prior calendar year, Pennsylvania requires you to be licensed and collect/remit Pennsylvania sales tax. There is no transaction-count threshold.",
    whatCounts: [
      "The threshold is measured by calendar year: more than $100,000 in Pennsylvania gross sales in the previous calendar year.",
      "Pennsylvania measures economic presence by sales threshold only. There is no transactional count requirement.",
      "Sales are the gross amount on all channels, including taxable and nontaxable sales.",
      "A marketplace facilitator with no physical presence should use both facilitated and direct sales to determine whether it exceeded the threshold. A marketplace seller with no physical presence should use only its direct sales and sales made through a marketplace facilitator that does not collect sales tax on its behalf.",
    ],
    marketplaceSales: [
      "Marketplace facilitators that have Pennsylvania economic nexus must collect Pennsylvania sales tax on sales into Pennsylvania, including sales made on behalf of marketplace sellers.",
      "A marketplace seller should exclude sales made through a marketplace facilitator that collects sales tax on its behalf when determining its own economic nexus threshold.",
      "If a marketplace facilitator does not collect or remit tax for your sales, you may still have a Pennsylvania collection obligation.",
    ],
    registrationSteps: [
      "Review prior calendar-year Pennsylvania gross sales (all channels, taxable and nontaxable).",
      "If you exceed $100,000 in the prior calendar year, register for a Pennsylvania Sales, Use and Hotel Occupancy Tax License through myPATH.",
      "Pennsylvania states collection begins in the second quarter after the first year to allow time to compile sales. For example, calendar-year 2019 sales drove the April 1, 2020–March 31, 2021 collection period; subsequent years follow the same April 1–March 31 pattern based on the prior calendar year.",
      "If you have no physical or economic presence in Pennsylvania, Pennsylvania says you have no Pennsylvania sales tax obligations under this rule.",
    ],
    example: {
      title: "Worked example — Pennsylvania calendar-year threshold",
      lines: [
        "An out-of-state seller makes $8,000/month in direct Pennsylvania sales through their own website in calendar year 2026, totaling $96,000. Result: no economic nexus for the next collection period because gross sales did not exceed $100,000.",
        "In calendar year 2027 they make $110,000 in Pennsylvania gross sales (including taxable and nontaxable sales). That exceeds $100,000.",
        "Under Pennsylvania's stated collection-period rule, the seller uses the prior calendar year to determine economic presence and begins collecting in the next collection period (April 1 through March 31 pattern) as directed by Pennsylvania guidance.",
        "If $40,000 of that total came through a marketplace facilitator that collects Pennsylvania tax on the seller's behalf, a marketplace seller would count only the remaining direct/non-collected sales toward its own threshold; a marketplace facilitator would count both facilitated and direct sales.",
      ],
    },
    faqs: [
      {
        question: "Does Pennsylvania have a transaction threshold?",
        answer:
          "No. Pennsylvania states that economic presence is measured by sales threshold only, with no transactional count requirement.",
      },
      {
        question: "Do nontaxable or exempt sales count toward Pennsylvania's $100,000 threshold?",
        answer:
          "Yes for the threshold calculation. Pennsylvania says sales are the gross amount on all channels, including taxable and nontaxable sales.",
      },
      {
        question: "How do Etsy or other marketplace sales count in Pennsylvania?",
        answer:
          "A marketplace facilitator with no physical presence uses both facilitated and direct sales to determine the threshold. A marketplace seller with no physical presence uses only direct sales and sales made through a marketplace facilitator that does not collect sales tax on its behalf.",
      },
      {
        question: "When does Pennsylvania collection start after crossing the threshold?",
        answer:
          "Pennsylvania says the sales threshold is measured by calendar year and, after the first year, collection begins in the second quarter to allow taxpayers time to compile calendar-year sales. The stated collection period runs April 1 through March 31 using the prior calendar year's sales.",
      },
    ],
    sources: [
      { label: "Pennsylvania Department of Revenue — Online Retailers", url: "https://www.pa.gov/agencies/revenue/resources/tax-types-and-information/sales-use-and-hotel-occupancy-tax/online-retailers" },
      { label: "Pennsylvania Sales and Use Tax Bulletin 2019-01 (PDF)", url: "https://www.pa.gov/content/dam/copapwp-pagov/en/revenue/documents/taxlawpoliciesbulletinsnotices/taxbulletins/sut/documents/st_bulletin_2019-01.pdf" },
    ],
    lastChecked: LAST_CHECKED,
  },

  illinois: {
    summary:
      "Illinois uses an economic nexus threshold for remote retailers based on gross receipts. For periods beginning on or after January 1, 2026, the only threshold is $100,000 or more in cumulative gross receipts from sales of tangible personal property to Illinois purchasers in the applicable 12-month lookback period. Illinois removed the 200-transaction threshold effective January 1, 2026.",
    whatCounts: [
      "Current rule (on or after January 1, 2026): $100,000 or more in cumulative gross receipts from sales of tangible personal property to purchasers in Illinois.",
      "The 200-transaction threshold no longer applies on or after January 1, 2026 (Public Act 104-0006).",
      "Remote retailers determine the threshold on a quarterly basis, ending on the last day of March, June, September, and December, using the preceding 12-month period.",
      "If a remote retailer meets the threshold, Illinois says it is liable for applicable State and local retailers' occupation taxes and must begin collecting on the first day of the quarter immediately following the end of the 12-month lookback period, then file for the required period and re-evaluate.",
    ],
    marketplaceSales: [
      "Illinois treats marketplace facilitators separately. A remote retailer's threshold determination excludes sales made through a marketplace facilitator when the remote retailer has certification that the marketplace facilitator is legally responsible for tax on those sales (per Illinois statute/rules).",
      "Marketplace facilitators have their own $100,000 gross-receipts threshold for sales made through the marketplace.",
      "If you sell both through a marketplace and through your own channels, separate marketplace-facilitated sales from direct sales before evaluating your remote-retailer obligation.",
    ],
    registrationSteps: [
      "Review cumulative gross receipts from direct Illinois sales of tangible personal property for the preceding 12-month lookback period each quarter (March 31, June 30, September 30, December 31).",
      "If you meet the $100,000 gross-receipts threshold, register and begin collecting Illinois tax on the first day of the quarter immediately following the end of that lookback period.",
      "File the applicable Illinois returns for the required period, then re-evaluate at the end of the period. Illinois guidance explains continuing or discontinuing obligations based on the next lookback.",
      "If you previously met only the old 200-transaction threshold but not $100,000, Illinois guidance says to review sales for the 12-month lookback ending December 31, 2025 and discontinue remitting State and local ROT for remote sales on/after January 1, 2026 if you did not meet $100,000 (confirm your registration status with IDOR).",
    ],
    example: {
      title: "Worked example — Illinois quarterly lookback",
      lines: [
        "A remote seller ships $28,000 per quarter of handmade products directly to Illinois customers from their own website. Over the preceding 12 months that is $112,000, so the $100,000 gross-receipts threshold is met.",
        "Because the seller met the threshold in the 12-month lookback period ending June 30, Illinois requires collection to begin on the first day of the next quarter (July 1).",
        "The same seller also made $60,000 in Illinois sales through Etsy, where the marketplace facilitator certifies it is responsible for tax. Those marketplace-certified sales are not counted toward the remote retailer's own threshold determination; the seller still counts their $112,000 direct sales.",
        "A seller with $95,000 direct Illinois gross receipts and 250 separate transactions in 2026 does not meet the current Illinois remote-retailer threshold because the transaction-count test no longer applies.",
      ],
    },
    faqs: [
      {
        question: "Does Illinois still use the 200-transaction threshold?",
        answer:
          "No. Illinois removed the 200-transaction threshold effective January 1, 2026. On or after January 1, 2026, the remote-retailer threshold is $100,000 or more in cumulative gross receipts from sales of tangible personal property to Illinois purchasers in the lookback period.",
      },
      {
        question: "What is Illinois's lookback period?",
        answer:
          "Illinois remote retailers determine on a quarterly basis, ending on the last day of March, June, September, and December, whether they met the threshold for the preceding 12-month period.",
      },
      {
        question: "Do marketplace-facilitated sales count toward my Illinois remote-retailer threshold?",
        answer:
          "Illinois law excludes sales made through a marketplace facilitator from a remote retailer's threshold determination when the remote retailer has certification that the marketplace facilitator is legally responsible for payment of tax on those sales. Marketplace facilitators have their own threshold obligations.",
      },
      {
        question: "When do I start collecting Illinois tax after meeting the threshold?",
        answer:
          "Illinois guidance says a remote retailer that meets the threshold must begin collecting applicable Illinois tax on the first day of the quarter immediately following the end of the 12-month lookback period.",
      },
    ],
    sources: [
      { label: "Illinois Department of Revenue — FY 2026-12 Destination-Based ROT Changes", url: "https://tax.illinois.gov/research/publications/bulletins/fy-2026-12.html" },
      { label: "Illinois Department of Revenue — Sales and Use Tax Definitions", url: "https://tax.illinois.gov/research/taxinformation/sales/sales-and-use-tax-definitions.html" },
      { label: "35 ILCS 120/2 (Retailers' Occupation Tax Act)", url: "https://www.ilga.gov/legislation/ilcs/documents/003501200K2.htm" },
    ],
    lastChecked: LAST_CHECKED,
  },

  washington: {
    summary:
      "Washington uses a $100,000 economic nexus threshold based on combined gross receipts sourced or attributed to Washington in the current or prior year. Remote sellers must register to report Business & Occupation (B&O) tax and must collect Washington sales tax if they meet the threshold. There is no transaction-count threshold.",
    whatCounts: [
      "The threshold is more than $100,000 in combined gross receipts sourced or attributed to Washington in the current or prior year.",
      "The gross receipts threshold applies to all Washington income, including retailing, wholesaling, service and other activities, and other apportionable activities.",
      "When applying retail sales to the threshold, Washington says to include all retail sales to Washington customers, including direct sales, exempt sales, and sales made through a marketplace facilitator, through your own website or otherwise.",
      "Exempt sales must also be included when calculating the threshold.",
    ],
    marketplaceSales: [
      "A marketplace seller is not required to collect Washington sales tax on sales made through a marketplace facilitator if the seller has documentation proving the facilitator is collecting and reporting sales tax on their behalf.",
      "If the marketplace seller does not obtain that documentation, they may be held liable for uncollected sales tax on those sales.",
      "Marketplace sellers who meet Washington nexus criteria must still report and pay B&O tax, even if sales are only made through marketplace facilitators. They also report sales on their excise tax return and may claim the retail sales tax deduction for gross sales collected by a facilitator when appropriate.",
    ],
    registrationSteps: [
      "Track combined Washington gross receipts in the current and prior year, including direct, exempt, and marketplace sales.",
      "If you meet the $100,000 threshold, register with Washington Department of Revenue to report B&O tax and collect/report sales tax as required.",
      "If you did not meet the threshold in the previous year but cross it in the current year, Washington says begin collecting sales tax on the first day of the month that starts at least 30 days from the date you met the threshold.",
      "Use Washington's tax rate/location tools for destination-based sales tax sourcing and keep documentation from marketplace facilitators if they collect tax on your behalf.",
    ],
    example: {
      title: "Worked example — Washington current/prior-year threshold",
      lines: [
        "A remote seller has $70,000 of Washington gross receipts in 2025. In 2026, by October 15 they reach $130,000 in combined Washington gross receipts (including direct website sales and exempt sales). The $100,000 threshold is met on October 15.",
        "Because the seller did not meet the threshold in the previous year, Washington says they must begin collecting sales tax on the first day of the month that starts at least 30 days from the date they met the threshold (December 1 in this example).",
        "The seller must also register and report B&O tax on Washington income as required once nexus is established.",
        "If part of those sales were made through a marketplace facilitator that collected Washington sales tax and the seller has documentation, the seller still counts those sales toward the threshold but may not need to collect sales tax on those specific marketplace-facilitated sales.",
      ],
    },
    faqs: [
      {
        question: "Is Washington's threshold based on the current year or previous year?",
        answer:
          "Washington's economic nexus threshold is based on more than $100,000 in combined gross receipts sourced or attributed to Washington in the current or prior year.",
      },
      {
        question: "Do marketplace-facilitated sales count toward the $100,000 Washington threshold?",
        answer:
          "Yes. Washington says to include all retail sales to Washington customers when applying retail sales to the threshold, including direct sales, exempt sales, and sales made through a marketplace facilitator. Marketplace sellers may still need B&O reporting even when a facilitator collects sales tax.",
      },
      {
        question: "Does Washington have a transaction-count threshold?",
        answer:
          "No. Washington's remote-seller threshold is based on combined gross receipts, not a number of transactions.",
      },
      {
        question: "What taxes apply after Washington nexus?",
        answer:
          "Remote sellers must register to report Business & Occupation (B&O) tax and, if the threshold is met, collect/submit applicable Washington sales tax. Confirm your tax classifications and sourcing with Washington Department of Revenue guidance.",
      },
    ],
    sources: [
      { label: "Washington DOR — Remote sellers", url: "https://dor.wa.gov/taxes-rates/retail-sales-tax/marketplace-fairness-leveling-playing-field/remote-sellers" },
      { label: "Washington DOR — Out-of-state businesses reporting thresholds and nexus", url: "https://dor.wa.gov/education/industry-guides/out-state-businesses-reporting-thresholds-and-nexus" },
      { label: "RCW 82.04.067 — Substantial nexus", url: "https://app.leg.wa.gov/RCW/default.aspx?cite=82.04.067" },
    ],
    lastChecked: LAST_CHECKED,
  },
};

export function getStateContent(slug: string): NexusStateContent | undefined {
  return STATE_CONTENT[slug];
}

export function hasStateContent(slug: string): boolean {
  return slug in STATE_CONTENT;
}

export function stateContentLastChecked(slug: string): string | undefined {
  return STATE_CONTENT[slug]?.lastChecked;
}
