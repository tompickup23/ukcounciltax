import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * The council spine written by scripts/build-registry.mjs: UK Places' 361
 * local authorities with the sister site links that passed both the identity
 * and the live sitemap test. Read from process.cwd().
 */

export const SISTER_SITES = {
  ukelections: "UK Elections",
  ukdemographics: "UK Demographics",
  aidoge: "AI DOGE",
  asylumstats: "Asylum Stats",
  ukfoodhygiene: "UK Food Hygiene",
} as const;
export type SisterSite = keyof typeof SISTER_SITES;

export interface Council {
  gss: string;
  slug: string;
  name: string;
  officialName: string;
  type: string;
  country: "England" | "Scotland" | "Wales" | "Northern Ireland";
  region: string;
  county: string | null;
  parentGss: string | null;
  reorganisation: { status: string; note: string; sourceUrl: string; sourceDate: string } | null;
  sisters: Record<SisterSite, string | null>;
}

export interface Registry {
  generated: string;
  source: {
    spine: string;
    mappings: string[];
    sitemaps: Record<SisterSite, { name: string; sitemap: string; urls: number }>;
    rule: string;
  };
  counts: Record<SisterSite, number>;
  councils: Record<string, Council>;
}

let cached: Registry | null = null;

export function registryPath(root = process.cwd()): string {
  return join(root, "data", "registry", "councils.json");
}

export function loadRegistry(root = process.cwd()): Registry {
  if (cached && root === process.cwd()) return cached;
  const path = registryPath(root);
  if (!existsSync(path)) throw new Error(`${path} is missing. Run npm run data:registry.`);
  const data = JSON.parse(readFileSync(path, "utf-8")) as Registry;
  if (root === process.cwd()) cached = data;
  return data;
}

export function councilByGss(gss: string): Council | undefined {
  return loadRegistry().councils[gss];
}

export function councilBySlug(slug: string): Council | undefined {
  return Object.values(loadRegistry().councils).find((c) => c.slug === slug);
}

/** The sister links a council has, in a fixed order, for a "more on this place" list. */
export interface SisterLink {
  site: SisterSite;
  name: string;
  url: string;
}

export function sisterLinks(council: Council): SisterLink[] {
  const links: SisterLink[] = [];
  for (const site of Object.keys(SISTER_SITES) as SisterSite[]) {
    // UK Food Hygiene is public, but council deep links to it are held: D7 of
    // 19 November 2026 (docs/DECISIONS-2026-11-19.md, section 1) took footers
    // only, so its home page is in the footer and no council page links deeper.
    if (site === "ukfoodhygiene") continue;
    // Asylum Stats has no bearing on a council tax bill (decision N2, 10 November 2026).
    if (site === "asylumstats") continue;
    const url = council.sisters[site];
    // Rendered only when the address is in the site's saved sitemap.
    if (typeof url === "string" && inSnapshot(site, url)) links.push({ site, name: SISTER_SITES[site], url });
  }
  return links;
}

/**
 * The saved sister sitemaps under data/ecosystem/, refreshed by
 * scripts/refresh-ecosystem.mjs. A deep link is rendered only when its exact
 * address is in one of these files.
 */
export interface EcosystemSnapshot {
  origin: string;
  checked: string | null;
  urls: string[];
  error?: string;
  files?: {url: string; accessed: string; status: number; sha256: string; urls: number}[];
}
export const ECOSYSTEM_KEYS = ["ukcouncils", "ukplaces", "ukelections", "ukdemographics", "ukfoodhygiene", "schoolholidays", "aidoge", "asylumstats"] as const;
export type EcosystemKey = (typeof ECOSYSTEM_KEYS)[number];
const snapshots = new Map<EcosystemKey, {snapshot: EcosystemSnapshot; urls: Set<string>}>();
function loadSnapshot(key: EcosystemKey) {
  let entry = snapshots.get(key);
  if (!entry) {
    const snapshot = JSON.parse(readFileSync(join(process.cwd(), "data/ecosystem", `${key}-sitemap.json`), "utf8")) as EcosystemSnapshot;
    entry = {snapshot, urls: new Set(snapshot.urls)};
    snapshots.set(key, entry);
  }
  return entry;
}
export const ecosystemSnapshot = (key: EcosystemKey): EcosystemSnapshot => loadSnapshot(key).snapshot;
export const inSnapshot = (key: EcosystemKey, url: string): boolean => loadSnapshot(key).urls.has(url);

/**
 * The UK Demographics pages under a council's place page: the population
 * pyramid and population change (added on UK Demographics in November 2026).
 * Only where the council has a verified UK Demographics place link and the
 * deeper address is in the saved sitemap.
 */
export function demographicsPages(council: Council): {name: string; url: string}[] {
  const base = council.sisters.ukdemographics;
  if (typeof base !== "string" || !inSnapshot("ukdemographics", base)) return [];
  return [
    {name: "Population pyramid", url: `${base}population-pyramid/`},
    {name: "Population change", url: `${base}population-change/`},
  ].filter((page) => inSnapshot("ukdemographics", page.url));
}

/**
 * Constituency pages on UK Elections and UK Demographics for a 2024 constituency
 * slug. The slugs are UK Places' (data/towns/constituencies.json); each address
 * is kept only when it is in that site's saved sitemap.
 */
export function constituencyLinks(slug: string): {site: "ukelections" | "ukdemographics"; name: string; url: string}[] {
  const candidates = [
    {site: "ukelections" as const, name: "UK Elections", url: `${ecosystemSnapshot("ukelections").origin}/seats/parliament/${slug}/`},
    {site: "ukdemographics" as const, name: "UK Demographics", url: `${ecosystemSnapshot("ukdemographics").origin}/constituencies/${slug}/`},
  ];
  return candidates.filter((c) => inSnapshot(c.site, c.url));
}

/** Matches use the shared registry slug and a fresh public sitemap. */
export function contextLinks(council:Council): {name:string;url:string}[] {
 const destinations=[{key:'ukcouncils' as const,name:'UK Councils',prefix:'/councils/'},{key:'ukplaces' as const,name:'UK Places',prefix:'/places/'}];
 return destinations.flatMap(d=>{const url=`${ecosystemSnapshot(d.key).origin}${d.prefix}${council.slug}/`;return inSnapshot(d.key,url)?[{name:d.name,url}]:[];});
}
