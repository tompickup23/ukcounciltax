import type { SourceRef } from "./sources";

/**
 * The Household Energy Payment of 2027: the official pages behind
 * /help/household-energy-payment/ and the sentences that link to it.
 *
 * Every page was read on ENERGY_PAYMENT_ACCESSED. The page is worded to stay
 * true after each of the scheme's dates passes, so nothing here switches on the
 * clock; docs/STATE.md lists what to read again, and when. Reread the pages and
 * move the date when the words are revised.
 */
export const ENERGY_PAYMENT_PATH = "/help/household-energy-payment/";
export const ENERGY_PAYMENT_ACCESSED = "2026-12-25";

const MHCLG = "MHCLG";
const PUBLICATIONS = "https://www.gov.uk/government/publications";

export const ENERGY_PAYMENT_SOURCES = {
  guidance: {
    publisher: MHCLG,
    title: "Household Energy Payment 2027: guidance for billing authorities",
    url: `${PUBLICATIONS}/household-energy-payment-2027-guidance-for-billing-authorities/household-energy-payment-2027-guidance-for-billing-authorities`,
    date: "2026-12-02",
  },
  factsheet: {
    publisher: MHCLG,
    title: "Household Energy Payment 2027: factsheet for households",
    url: `${PUBLICATIONS}/household-energy-payment-2027-factsheet-for-households/household-energy-payment-2027-factsheet-for-households`,
    date: "2026-11-24",
  },
  questions: {
    publisher: "HM Treasury, DESNZ and MHCLG",
    title: "£100 Household Energy Payment factsheet",
    url: "https://www.gov.uk/government/news/100-household-energy-payment-factsheet",
    date: "2026-11-25",
  },
  letter10: {
    publisher: MHCLG,
    title: "Council tax information letter 10/2026",
    url: `${PUBLICATIONS}/council-tax-information-letter-102026-household-energy-payment-and-council-tax-reduction-schemes/council-tax-information-letter-102026-household-energy-payment-and-council-tax-reduction-schemes`,
    date: "2026-12-11",
  },
  letter11: {
    publisher: MHCLG,
    title: "Council tax information letter 11/2026",
    url: `${PUBLICATIONS}/council-tax-information-letter-112026-household-energy-payment-2027/council-tax-information-letter-112026-household-energy-payment-2027`,
    date: "2026-12-23",
  },
  exemptOrder: {
    publisher: "legislation.gov.uk",
    title: "Council Tax (Exempt Dwellings) Order 1992",
    url: "https://www.legislation.gov.uk/uksi/1992/558/article/3",
    date: null,
  },
  scotlandNews: {
    publisher: "Scottish Government",
    title: "Support with energy costs",
    url: "https://www.gov.scot/news/support-with-energy-costs-2/",
    date: "2026-11-30",
  },
  scotlandCircular: {
    publisher: "Scottish Government",
    title: "Local government finance circular 11/2026: £100 energy payment guidance for local authorities",
    url: "https://www.gov.scot/publications/local-government-finance-circular-11-2026-gbp100-energy-payment-guidance-for-local-authorities/",
    date: "2026-12-17",
  },
  wales: {
    publisher: "Welsh Government",
    title: "Household Energy Payment Scheme for Wales 2026",
    url: "https://www.gov.wales/household-energy-payment-scheme-wales-2026",
    date: "2026-11-25",
  },
  northernIrelandOil: {
    publisher: "Department for Communities",
    title: "Home Heating Oil Support Scheme FAQs",
    url: "https://www.communities-ni.gov.uk/articles/home-heating-oil-support-scheme-faqs",
    date: null,
  },
  northernIrelandElectricity: {
    publisher: "Department for the Economy",
    title: "Household Electricity Discount Scheme",
    url: "https://www.economy-ni.gov.uk/topics/household-electricity-discount-scheme",
    date: null,
  },
} as const satisfies Record<string, SourceRef>;

export type EnergyPaymentSource = keyof typeof ENERGY_PAYMENT_SOURCES;
