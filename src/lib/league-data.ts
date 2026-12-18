/**
 * The ranked Band D pages as Estate Kit leagues (kit 0.9.2, the `league` part). One league per
 * council type, as the site has always ranked: a council is ranked only against councils of the
 * same type (rankingRule). The rows, figures and order come from rankingPage(), the same
 * function the pages used before; this adapter maps them to the kit's data contract and changes
 * no value. tests/league-ranks.test.ts holds every rank the part prints to the site's own.
 *
 * Scopes (Tom's brief, 17 December 2026): the type itself (the class page), region within the
 * type (billing types outside London), and the councils either side of one council. Movement
 * compares with the previous edition as the site holds it. Share images: the first ten on the
 * type and region pages, and each council's own place and figure on its page; no bottom images.
 */
import { assertLeague, leaguePages, longDate, scopesFor, type Cell, type LeagueHtmlOptions, type LeagueColumn, type LeagueRow, type LeagueImageRule, type LeaguePage, type LeagueTableData, type ScopeDecl } from "../vendor/estate-kit/dist/src/league/index.js";
import { CURRENT_YEAR, PREVIOUS_YEAR, loadYear, yearLabel, type YearFile } from "./council-tax";
import { rankingClasses, rankingPage } from "./ranking-page";
import { COUNTY_CLASS, type RankingClass } from "./rankings";

export type LeagueClass = RankingClass;

/** The previous edition's figures for one council, as the site holds them, or null. */
function previous(prev: YearFile, gss: string, county: boolean): { area: number | null; own: number | null } | null {
  if (county) {
    const c = prev.counties[gss];
    return c && typeof c.bandD === "number" ? { area: null, own: c.bandD } : null;
  }
  const a = prev.authorities[gss];
  if (!a) return null;
  return { area: typeof a.bands?.D === "number" ? a.bands.D : null, own: typeof a.own?.bandD === "number" ? a.own.bandD : null };
}

const MHCLG = "Ministry of Housing, Communities and Local Government";

/** The league for one council type, or null where the edition does not rank it (an incomplete year). */
export function classLeague(cls: LeagueClass, year = CURRENT_YEAR, prevYear = PREVIOUS_YEAR): LeagueTableData | null {
  const now = loadYear(year);
  const page = rankingPage(now, cls);
  if (!page.rows) return null;
  const prev = loadYear(prevYear);
  const label = yearLabel(year);
  const county = page.county;
  const london = cls.slug === "london-boroughs";
  const ownTable = county ? "Table 8b" : ("ownTable" in cls ? cls.ownTable.replace("_", " ") : "");
  const columns: LeagueColumn[] = [];
  if (!county) columns.push({
    key: "area", label: `Area Band D, ${label} (£)`, short: "Area Band D", sub: `£, ${label}`, kind: "money", unit: "£", decimals: 2, better: "lower", priority: 1,
    noun: "area Band D", period: label,
    counts: "The whole Band D bill averaged across the council's area, including county, police, fire, combined authority or GLA precepts, average parish precepts and adult social care (MHCLG Table 9). It is not the bill for any address.",
    // Share images draw one sentence (the kit's contract); the table's notes keep the full wording.
    cardCounts: "The whole Band D bill averaged across the area, every precept included (MHCLG Table 9).",
    basis: { basis: "published" },
  });
  columns.push({
    key: "own", label: `Own Band D, ${label} (£)`, short: "Own Band D", sub: `£, ${label}`, kind: "money", unit: "£", decimals: 2, better: "lower", priority: county ? 1 : 2,
    noun: county ? "Band D precept" : "own Band D", period: label,
    counts: county
      ? `The county council's own Band D precept, charged in every shire district in its county (MHCLG ${ownTable}).`
      : `The council's own share, including adult social care where it has it, excluding parish precepts (MHCLG ${ownTable}).`,
    cardCounts: county ? `The county council's own Band D precept (MHCLG ${ownTable}).` : `The council's own share, without parish precepts (MHCLG ${ownTable}).`,
    basis: { basis: "published" },
  });
  if (london) columns.push({ key: "type", label: "Type", kind: "category", priority: 3, counts: "Inner or Outer London, as MHCLG classes the authority.", basis: { basis: "published" } });
  columns.push({ key: "note", label: "MHCLG note", short: "Note", kind: "note", priority: 3, counts: "An MHCLG note on the council's figures: an area note in full, an own share note by its letter; every note is listed under the table.", basis: { basis: "published" }, nullReasons: { none: "No MHCLG note" } });

  const rows: LeagueRow[] = page.rows.map((row) => {
    const p = previous(prev, row.gss, county);
    const noteIds = [...new Set([...row.areaNotes, ...row.ownNotes].map((n) => n.id))];
    // The row keeps what the page printed before the league part: an area note's text in full,
    // and the letter of an own share note, whose text is in the notes under the table.
    const noteText = [...row.areaNotes.map((n) => `Note ${n.id}: ${n.text.replace(/\.\s*$/, "")}`), ...row.ownNotes.filter((n) => !row.areaNotes.some((a) => a.id === n.id)).map((n) => `Note ${n.id}`)].join(". ");
    const cells: Record<string, Cell> = { own: row.own, note: noteText || null };
    if (!county) cells.area = row.area;
    if (london) cells.type = row.londonType;
    const out: LeagueRow = {
      // The league is "council" and the part draws a row as id="council-<row id>", the page's
      // anchors before the league part: the council's slug, or the GSS code for a county.
      id: row.slug ?? row.gss,
      name: row.name,
      cells,
      ...(noteIds.length ? {} : { why: { note: "none" } }),
    };
    // A county council has no page on this site: its name links to its own either side view.
    out.href = row.slug ? `/councils/${row.slug}/` : nearPathFor(cls, row.name, row.gss);
    if (!county && !london) out.groups = { region: now.authorities[row.gss].region };
    if (london && row.londonType) out.groups = { type: row.londonType };
    if (p) out.prev = county ? { own: p.own } : { area: p.area, own: p.own };
    return out;
  });
  // Band D figures sit close together far from zero (the shire districts run from about £1,900 to
  // £2,600), so bars from zero all look the same length. Each money measure is drawn instead as a
  // dot on the whole league's scale, the kit's `range: "league"` (section 4.15): its ends are the
  // type's lowest and highest figure rounded outward to a round step, so a council's dot sits at
  // the same place on the type, region and either side pages. Display only: no figure or rank changes.
  for (const col of columns) if (col.kind === "money") col.range = "league";
  const data: LeagueTableData = {
    id: "council",
    site: "ukcounciltax",
    unit: { one: "council", many: cls.label },
    counts: county
      ? `Each county council's own Band D precept for ${label}, as MHCLG published it. Lowest first: position 1 is the lowest.`
      : `Each council's Band D council tax for ${label}, as MHCLG published it, ranked against councils of the same type. Lowest first: position 1 is the lowest.`,
    rankBy: county ? "own" : "area",
    ...(!county && !london ? { filters: [{ key: "region", label: "Region", all: "All regions" }] } : {}),
    ...(london ? { filters: [{ key: "type", label: "Inner or Outer London", all: "Inner and Outer London" }] } : {}),
    columns,
    rows,
    sources: [
      { id: "mhclg", publisher: MHCLG, title: now.source.title, table: page.table, edition: now.source.published!, published: now.source.published!, url: now.source.url, licence: "Open Government Licence v3.0", short: `MHCLG, council tax levels set by local authorities in England ${label}, ${page.table}` },
      { id: "mhclg-prev", publisher: MHCLG, title: prev.source.title, table: county ? "Table 8b" : `Table 9 and ${ownTable}`, edition: prev.source.published!, published: prev.source.published!, url: prev.source.url, licence: "Open Government Licence v3.0" },
    ],
    previous: { edition: prev.source.published!, label: yearLabel(prevYear) },
    notes: [
      { term: "Previous edition", text: `Movement compares ${label} with ${yearLabel(prevYear)} as this site holds it: ${prev.source.title}, published ${longDate(prev.source.published!)}.` },
      { term: "Ranking rule", text: "The site ranks councils only against councils of the same type, and only for a year in which every council of that type has a published figure." },
    ],
    // rankingPath() in src/lib/paths.ts, written out here because paths.ts lists these pages.
    path: `/council-tax/ranked/${cls.slug}/`,
  };
  assertLeague(data);
  return data;
}

const nearSlug = (name: string) => name.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/** Where the kit puts a council's either side page; checked against the kit's own scopes in tests/league-ranks.test.ts. */
function nearPathFor(cls: LeagueClass, name: string, _id: string): string {
  return `/council-tax/ranked/${cls.slug}/near/${nearSlug(name)}/`;
}

/** The either side page of one council in its type, from the kit's scopes, or null. */
const nearPaths = new Map<string, Map<string, string>>();
export function nearPath(cls: LeagueClass, id: string): string | null {
  if (!nearPaths.has(cls.slug)) {
    const data = classLeague(cls);
    nearPaths.set(cls.slug, new Map(data ? scopesFor(data, classScopes(cls)).filter((s) => s.kind === "near").map((s) => [s.focus!, s.path]) : []));
  }
  return nearPaths.get(cls.slug)!.get(id) ?? null;
}

/** The scopes each type declares: the type, its regions (billing types outside London), and either side of each council. */
export function classScopes(cls: LeagueClass): ScopeDecl[] {
  const region = cls.slug !== COUNTY_CLASS.slug && cls.slug !== "london-boroughs";
  return [{ kind: "all" }, ...(region ? [{ kind: "group" as const, key: "region", min: 2 }] : []), { kind: "near", n: 5 }];
}

/** Share images: top, place and stat; the bottom template stays off (Tom's decision 13). */
export const LEAGUE_IMAGES: LeagueImageRule[] = [
  { template: "top", formats: ["og", "square"], themes: ["dark", "light"], scopes: ["all", "group"] },
  { template: "place", formats: ["og", "square"], themes: ["dark"], scopes: ["near"] },
  { template: "stat", formats: ["square"], themes: ["dark"], scopes: ["near"] },
];

const cache = new Map<string, { data: LeagueTableData; pages: LeaguePage[] } | null>();

/** Every page of one type's league, with its images, built once per build. */
export function classLeaguePages(cls: LeagueClass): { data: LeagueTableData; pages: LeaguePage[] } | null {
  if (!cache.has(cls.slug)) {
    const data = classLeague(cls);
    cache.set(cls.slug, data ? { data, pages: leaguePages(data, classScopes(cls), { images: LEAGUE_IMAGES }) } : null);
  }
  return cache.get(cls.slug)!;
}

/** Every scope page beyond the type's own page (region and either side), for the sitemap: addresses only, no images drawn. */
export function leagueScopePaths(): { cls: LeagueClass; path: string }[] {
  return rankingClasses.flatMap((cls) => {
    const data = classLeague(cls);
    return data ? scopesFor(data, classScopes(cls)).filter((s) => s.kind !== "all").map((s) => ({ cls, path: s.path })) : [];
  });
}

/** The scope pages with everything drawn, for getStaticPaths. */
export function leagueScopePages(): { cls: LeagueClass; page: LeaguePage }[] {
  return rankingClasses.flatMap((cls) => (classLeaguePages(cls)?.pages ?? []).filter((p) => p.scope.kind !== "all").map((page) => ({ cls, page })));
}

/**
 * The kit options a page draws its league with. On a type page the site's desk band holds the
 * page's H1 and the league head's title is an H2 (or H3). On a region or either side page
 * (`pageTitle`) the league head opens the page directly beneath the header band: its scope title
 * is the page's one H1 and the head joins the band with data-ek-under-band (one dark band per
 * screen, decision of 18 December 2026). Kit 0.9.2 types `level` as 2 or 3, but its markup writes
 * `h${level}`, so 1 is passed through a cast; the kit change that would end the cast is
 * `level?: 1 | 2 | 3`. tests/league-text.test.ts and check-dist fail if a page has no H1 or two.
 */
export function leagueBlockOptions({ pageTitle = false, level = 2 }: { pageTitle?: boolean; level?: 2 | 3 } = {}): LeagueHtmlOptions {
  return pageTitle ? { level: 1 as 2, underBand: true, cut: 10 } : { level, cut: 10 };
}
