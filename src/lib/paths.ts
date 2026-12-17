import {freezePilots} from './budget-freeze-data';
import { national, PARISH_YEAR } from './national-data';
import { RANK_CLASSES, COUNTY_CLASS } from './rankings';
import {devolvedPaths} from './devolved';
import { BANDS, CURRENT_YEAR, loadYear, type Authority, type Band } from "./council-tax";
import { loadRegistry, type Council } from "./registry";
import { townPaths } from "./towns-pages";
import { townPartPaths } from "./towns-parts";
import { leagueScopePaths } from "./league-data";

/**
 * Every programmatic page and the data behind it, in one place, so the pages'
 * getStaticPaths and the sitemap cannot disagree about what exists.
 */

export const REGIONS = [
  "North East",
  "North West",
  "Yorkshire and the Humber",
  "East Midlands",
  "West Midlands",
  "East of England",
  "London",
  "South East",
  "South West",
] as const;
export type Region = (typeof REGIONS)[number];

export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export const regionSlug = (region: string) => slugify(region);
export const bandSlug = (band: Band) => `band-${band.toLowerCase()}`;

export function regionPath(region: string): string {
  return `/council-tax/${regionSlug(region)}/`;
}

export function bandPath(band: Band): string {
  return `/council-tax/${bandSlug(band)}/`;
}

export function councilPath(council: Council): string {
  return `/councils/${council.slug}/`;
}

/**
 * Councils with a budget scenario game built from their own published papers.
 * The game is copied in by scripts/sync-burnley-game.sh; see docs/RELEASE.md.
 */
export const SCENARIO_GAME_SLUGS = ["burnley"] as const;

export function scenarioGamePath(slug: string): string {
  return `/councils/${slug}/budget-game/`;
}

export interface CouncilPage {
  council: Council;
  tax: Authority;
}

/**
 * One page per council with a published council tax row this year. A council
 * without one has no page yet: an empty page would be a placeholder.
 */
export function councilPages(): CouncilPage[] {
  const tax = loadYear(CURRENT_YEAR).authorities;
  return Object.values(loadRegistry().councils)
    .filter((council) => tax[council.gss])
    .map((council) => ({ council, tax: tax[council.gss] }))
    .sort((a, b) => a.tax.name.localeCompare(b.tax.name, "en-GB"));
}

export const budgetSetPath = (slug: string) => `/tools/budget/${slug}/set/`;
let setPages: ReturnType<typeof freezePilots> | undefined;
/** The public set pages. Hashing the inputs once per build is enough. A pilot whose
 * parish figures still need source review is never published: the build stops. */
export function budgetSetPages() {
  if (!setPages) {
    const pilots = freezePilots();
    const held = pilots.filter(pilot => pilot.reconciliation.componentReviewRequired).map(pilot => pilot.slug);
    if (held.length) throw new Error(`C2 set pages need source review first: ${held.join(', ')}`);
    setPages = pilots;
  }
  return setPages;
}

export function programmaticPaths(): string[] {
  return [
    ...devolvedPaths(),
    ...budgetSetPages().map(pilot => budgetSetPath(pilot.slug)),
    ...rankingPaths(),
    ...leagueScopePaths().map(({path}) => path),
    ...townPaths(),
    ...townPartPaths(),
    ...parishPages().map(parishPath),
    ...BANDS.map(bandPath),
    ...REGIONS.map(regionPath),
    ...councilPages().map(({ council }) => councilPath(council)),
    ...councilPages().map(({ council }) => `/tools/budget/${council.slug}/`),
    ...SCENARIO_GAME_SLUGS.map(scenarioGamePath),
  ];
}

export const rankingPath = (slug: string) => `/council-tax/ranked/${slug}/`;
export const rankingPaths = () => [...RANK_CLASSES, COUNTY_CLASS].map(cls => rankingPath(cls.slug));

export const parishPath = (council: Council) => `/precepts/parishes/${council.slug}/`;
export function parishPages(): Council[] {
  const registry = loadRegistry();
  const authorities = loadYear(PARISH_YEAR).authorities;
  return [...new Set(national.parishes.map(row => row.gss))].map(gss => {
    const council = registry.councils[gss];
    if (!council) throw new Error(`No council slug for parish area ${gss}`);
    return council;
  }).sort((a,b) => authorities[a.gss].name.localeCompare(authorities[b.gss].name,'en-GB'));
}
