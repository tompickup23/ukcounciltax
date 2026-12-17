/**
 * The sister sites the footer links (W5, decisions D7 and D8 of 19 November 2026). Since kit
 * 0.9.0 the footer draws the kit's family block (Tom's decisions of 17 December 2026: two
 * groups, one order on every site), less Asylum Stats (decision N2). This table is that list
 * in that order, with the day each home page was checked: tests/sister-sites.test.ts holds it
 * to the kit's register, and scripts/check-dist.mjs checks every built footer carries exactly
 * these links. The blurbs are no longer drawn: the kit prints its own line for each site.
 *
 * Only destinations verified live belong here. Each entry records the day its
 * home page was last checked and returned 200. A site that stops answering is
 * removed, not left in with an old date.
 *
 * Home pages only. D7 of 19 November 2026 (docs/DECISIONS-2026-11-19.md) took
 * footers for UK Food Hygiene, not council deep links, so registry.ts drops them.
 */
export interface SisterSiteLink {
  /** Key in the Estate Kit token registry, or null for a site the kit does not list. */
  key: string;
  name: string;
  url: string;
  /** One line, no figures. */
  blurb: string;
  /** ISO date the home page returned 200. */
  checked: string;
}

export const SISTER_SITE_LINKS: readonly SisterSiteLink[] = [
  { key: "ukelections", name: "UK Elections", url: "https://ukelections.co.uk/", blurb: "Results and seats for every council", checked: "2026-12-17" },
  { key: "ukcouncils", name: "UK Councils", url: "https://ukcouncils.co.uk/", blurb: "The wider picture of your local council: its finances, services and elections", checked: "2026-12-17" },
  { key: "aidoge", name: "AI DOGE", url: "https://aidoge.co.uk/", blurb: "What public bodies publish about their spending", checked: "2026-12-17" },
  { key: "ukplaces", name: "UK Places", url: "https://ukplaces.co.uk/", blurb: "Explore places and their local context", checked: "2026-12-17" },
  { key: "ukdemographics", name: "UK Demographics", url: "https://ukdemographics.co.uk/", blurb: "Population and census for every place", checked: "2026-12-17" },
  { key: "ukfoodhygiene", name: "UK Food Hygiene", url: "https://ukfoodhygiene.co.uk/", blurb: "Food hygiene ratings from the FSA register", checked: "2026-12-17" },
  { key: "ukschoolholidaydates", name: "UK School Holiday Dates", url: "https://ukschoolholidaydates.co.uk/", blurb: "Term dates for every education authority", checked: "2026-12-17" },
];
