/**
 * Every Estate Kit chart the site draws, by name, so the page and the PNG route draw
 * the same chart from the same options. The page renders it inline in css paint mode
 * (it follows the theme); the BUILD_OG=1 pass renders it once per theme in hex mode
 * and rasterises it, and the chart's actions link to those files (A5 brief, 6.2).
 */
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { Resvg } from "@resvg/resvg-js";
import { areaMap, type AreaMapOptions, rankedBars, type RankedBarsOptions, billAnatomy, formatValue, zeroBar, positionStrip, locatorMap, tokens, type BillAnatomyOptions, type ZeroBarOptions, type PositionStripOptions, type LocatorMapOptions, type ChartOutput, type Theme } from "../vendor/estate-kit/dist/src/index.js";
import {palettePng} from "../vendor/estate-kit/dist/src/output/pngPalette.js";
import {increaseGroups, increaseFigureKey, INCREASE_GROUP_IDS, type IncreaseGroupId} from "./increase-groups";
import { AREA_TYPE_LABEL, CURRENT_YEAR, loadYear, yearLabel } from "./council-tax";
import { loadRegistry } from "./registry";
import { COUNTY_CLASS, RANK_CLASSES, classFor, rankClass, rankCounties } from "./rankings";
import {profilePrecepts} from "./profile-precepts";
import { national } from "./national-data";
import { neighbourAreas, boundarySource } from "./boundaries";
import { BURNLEY_PARTS, siteFigures } from "./figures";
import {AREA_BAND_D_REGISTRY, englandMapData} from "./england-map";

export const CHART_THEMES = ["light"] as const satisfies readonly Theme[];

export const KIT_CHARTS = {
  "home-bill": {
    kind: "billAnatomy",
    options: (): BillAnatomyOptions => ({
      set: siteFigures(),
      parts: BURNLEY_PARTS.map((k) => `burnley.bandd.${k}`),
      total: "burnley.bandd.total",
      title: "Four bodies charge a Burnley Band D bill",
    }),
  },
} as const;

export const PROFILE_CHARTS = ["bands", "bill", "position", "map"] as const;
export type ProfileChart = typeof PROFILE_CHARTS[number];
export type ProfileChartName = `councils/${string}/${ProfileChart}`;
export type ClassChartName = `ranked-${string}`;
export type IncreaseChartName = `increases-${IncreaseGroupId}`;
export type KitChartName = "england-area-band-d" | keyof typeof KIT_CHARTS | ProfileChartName | ClassChartName | IncreaseChartName;
export function englandMapOptions(): Extract<AreaMapOptions, {modeData: "fixed"}> {
  return {
    ...englandMapData(), set: siteFigures(), id: "england-area-band-d", modeData: "fixed",
    registry: AREA_BAND_D_REGISTRY, indicator: "areaBandD",
    title: `Area Band D council tax in England, ${yearLabel(CURRENT_YEAR)}`,
    description: "Area Band D, including adult social care and average parish precepts. Select an area to open its council page.",
    boundaryCredit: `Boundaries: ${boundarySource.publisher}, ${boundarySource.title}, simplified for drawing. ${boundarySource.attribution} Licensed under OGL v3.0.`,
    notDrawn: "Scotland and Wales because their council tax systems differ; Northern Ireland uses domestic rates.",
  };
}

const isIncreaseChart = (name: string): name is IncreaseChartName => name.startsWith("increases-");

export function increaseChartNames(): IncreaseChartName[] {
  return INCREASE_GROUP_IDS.map(id => `increases-${id}` as IncreaseChartName);
}

export function increaseChartOptions(name: IncreaseChartName): RankedBarsOptions {
  const group = increaseGroups(CURRENT_YEAR).find(group => name === `increases-${group.id}`);
  if (!group) throw new Error(`No increases group for ${name}`);
  const year = yearLabel(CURRENT_YEAR);
  return {
    set: siteFigures(),
    rows: group.rows.map(row => ({figure: increaseFigureKey(CURRENT_YEAR, group.id, row.gss)})),
    classLabel: group.label,
    basis: `Published percentage change in the council's own Band D share, England, ${year}. Excludes parish precepts and other bodies' shares`,
    title: `Own share percentage change, ${year}`,
    // Kit 0.6.3: the 164 district rows take one measured line each (name, bar and value).
    // Kit 0.9.1 draws only the first 24 rows of a long compact phone drawing; NV14 holds every
    // council in both drawings with scripts off, so the district chart keeps all its rows.
    ...(group.id === "district" ? {density: "compact" as const, phoneRows: "all" as const} : {}),
  };
}
const isClassChart = (name: string): name is ClassChartName => name.startsWith("ranked-");

/** One strip per ranked class on /council-tax/ranked/: the class's published values with its published average marked. */
export function classChartNames(): ClassChartName[] {
  return [...RANK_CLASSES, COUNTY_CLASS].map(cls => `ranked-${cls.slug}` as ClassChartName);
}

export function classChartOptions(name: ClassChartName): PositionStripOptions {
  const slug = name.slice("ranked-".length);
  const data = loadYear(CURRENT_YEAR);
  const year = yearLabel(CURRENT_YEAR);
  const common = {set: siteFigures(), figure: `class.${slug}.average`};
  if (slug === COUNTY_CLASS.slug) {
    const rows = rankCounties(data);
    if (!rows) throw new Error("D6: county precepts are incomplete");
    return {...common, distribution: `class.${slug}.own_bandd`, classLabel: COUNTY_CLASS.label,
      basis: "Each county council's own Band D precept, including adult social care, MHCLG Table 8b; the average is MHCLG Table 2",
      title: `Own Band D across the ${rows.length} ${COUNTY_CLASS.label}, ${year}, with their published average`};
  }
  const cls = RANK_CLASSES.find(cls => cls.slug === slug);
  const rows = cls && rankClass(data, cls);
  if (!cls || !rows) throw new Error(`D6: no complete class ${slug}`);
  return {...common, distribution: `class.${slug}.area_bandd`, classLabel: cls.label,
    basis: "Area Band D, including adult social care and average parish precepts, MHCLG Table 9; the average is MHCLG Table 7",
    title: `Area Band D across the ${rows.length} ${cls.label}, ${year}, with the published average for ${AREA_TYPE_LABEL[cls.areaType]}`};
}

// One set of options per council for the lifetime of this build. All callers
// pass fresh outer drawing options, so theme and paint mode remain independent.
const profileOptionsCache = new Map<string, ReturnType<typeof makeProfileChartOptions>>();
export function profileChartOptions(slug: string) {
  let options = profileOptionsCache.get(slug);
  if (!options) {
    options = makeProfileChartOptions(slug);
    profileOptionsCache.set(slug, options);
  }
  return options;
}

function makeProfileChartOptions(slug: string) {
  const data = loadYear(CURRENT_YEAR);
  const council = Object.values(loadRegistry().councils).find(council => council.slug === slug);
  if (!council || !data.authorities[council.gss]) throw new Error(`A3: no billing authority ${slug}`);
  const tax = data.authorities[council.gss];
  const cls = classFor(tax.classCode)!;
  const rows = rankClass(data, cls)!;
  const key = `council.${slug}`;
  const year = yearLabel(CURRENT_YEAR);
  const common = {set: siteFigures()};
  const components = national.components[council.gss];
  const kept = profilePrecepts(tax.classCode, components.parts);
  const areas = neighbourAreas(council.gss);
  return {
    bands: {...common, figure: `${key}.bands`, orientation: "horizontal", highlight: "D",
      title: `Bands A to H in ${tax.name}, ${year}, Band D marked`} satisfies ZeroBarOptions,
    bill: {...common, parts: ["own", ...kept.filter(part => part.bandDPence !== 0).map(part => part.kind)].map(part => `${key}.bill.${part}`),
      total: `${key}.bill.total`, title: `Where a Band D bill in ${tax.name} goes, ${year}, council part including average local precepts`} satisfies BillAnatomyOptions,
    position: {...common, figure: `${key}.area_bandd`, distribution: `class.${cls.slug}.area_bandd`, place: tax.name,
      classLabel: cls.label, basis: "Area Band D, including adult social care and average parish precepts, MHCLG Table 9",
      title: `Area Band D in ${tax.name} within the ${rows.length} ${cls.label}, ${year}`} satisfies PositionStripOptions,
    map: {...common, areas, focus: council.gss,
      values: Object.fromEntries(areas.map(area => [area.properties.code, `council.${loadRegistry().councils[area.properties.code].slug}.area_bandd`])),
      breaks: [2250, 2350, 2450, 2550], boundaryCredit: `${boundarySource.attribution} Licensed under OGL v3.0`,
      title: `Area Band D in ${tax.name} and neighbouring council areas, ${year}`} satisfies LocatorMapOptions,
  };
}

export function profileChartNames(): ProfileChartName[] {
  const registry = loadRegistry();
  return Object.keys(loadYear(CURRENT_YEAR).authorities).flatMap(gss => PROFILE_CHARTS.map(chart => `councils/${registry.councils[gss].slug}/${chart}` as ProfileChartName));
}

export function drawProfileChart(name: ProfileChartName, theme?: Theme): ChartOutput {
  const [, slug, chart] = name.split("/") as [string, string, ProfileChart];
  const options = profileChartOptions(slug);
  const mode = theme ? {kind: "hex" as const, theme, site: "ukcounciltax" as const} : undefined;
  // Kit 0.8.0: a PNG is one picture, so a themed (hex) draw is the desk drawing alone.
  const drawing = theme ? {drawing: "desk" as const} : {};
  switch (chart) {
    case "bands": return zeroBar({...options.bands, mode, ...drawing});
    case "bill": return billAnatomy({...options.bill, mode, ...drawing});
    case "position": return positionStrip({...options.position, mode, ...drawing});
    case "map": return locatorMap({...options.map, mode, ...drawing});
  }
}

/** The figure keys a chart draws, for its source line. */
export function chartKeys(name: KitChartName): string[] {
  if (name === "england-area-band-d") return Object.values(englandMapData().values);
  if (isIncreaseChart(name)) return increaseChartOptions(name).rows.map(row => row.figure);
  if (isClassChart(name)) { const o = classChartOptions(name); return [o.figure, o.distribution]; }
  if (name !== "home-bill") {
    const [, slug, chart] = name.split("/") as [string, string, ProfileChart];
    const opts = profileChartOptions(slug);
    switch (chart) {
      case "bands": return [opts.bands.figure];
      case "bill": return [...opts.bill.parts, opts.bill.total];
      case "position": return [opts.position.figure, opts.position.distribution];
      case "map": return Object.values(opts.map.values);
    }
  }
  const o = KIT_CHARTS[name].options();
  return [...o.parts, o.total];
}

/** The public path of a chart's 1200 by 630 share card. */
export function chartCardPath(name: KitChartName): string {
  return `/og/charts/${name}-card.png`;
}

/** The share card's alt text: the chart's own story bearing alt, which names no person. */
export function chartAlt(name: keyof typeof KIT_CHARTS): string {
  return billAnatomy(KIT_CHARTS[name].options()).alt;
}

/**
 * One chart as the kit's 1200 by 630 card (post card grammar, gated by the kit's
 * cardErrors before it returns). The card module rasterises with fonts it finds beside
 * its own file, so it is loaded from the vendored copy on disk rather than bundled.
 */
export async function chartCard(name: keyof typeof KIT_CHARTS): Promise<Buffer> {
  const at = (rel: string) => pathToFileURL(join(process.cwd(), "src", "vendor", "estate-kit", "dist", "src", rel)).href;
  const { card } = (await import(/* @vite-ignore */ at("output/card.js"))) as typeof import("../vendor/estate-kit/dist/src/output/card.js");
  const kit = (await import(/* @vite-ignore */ at("index.js"))) as typeof import("../vendor/estate-kit/dist/src/index.js");
  return card(kit.billAnatomy, { ...KIT_CHARTS[name].options(), site: "ukcounciltax" }, "og").png;
}

/**
 * The ranking card (C6, I028): one council's area Band D within its class, as the
 * kit's 1200 by 630 card with the council's point as the card's focus. The class
 * and basis are the profile's position strip; only the format differs.
 */
export async function rankingCard(slug: string): Promise<Buffer> {
  const at = (rel: string) => pathToFileURL(join(process.cwd(), "src", "vendor", "estate-kit", "dist", "src", rel)).href;
  const { card } = (await import(/* @vite-ignore */ at("output/card.js"))) as typeof import("../vendor/estate-kit/dist/src/output/card.js");
  const kit = (await import(/* @vite-ignore */ at("index.js"))) as typeof import("../vendor/estate-kit/dist/src/index.js");
  const position = profileChartOptions(slug).position;
  return card(kit.positionStrip, { ...position, site: "ukcounciltax" }, "og", { focus: position.place, year: Number(CURRENT_YEAR.slice(0, 4)) }).png;
}

/** The ranking card's alt text: the strip's own alt, which names no person. */
export function rankingCardAlt(slug: string): string {
  return positionStrip(profileChartOptions(slug).position).alt;
}

/** The public path of a chart's PNG in one theme. */
export function chartPngPath(name: KitChartName, theme: Theme): string {
  return `/og/charts/${name}-${theme}.png`;
}

/** One chart in one theme as one picture: the desk drawing (kit 0.8.0), 640 wide. */
function draw(name: KitChartName, theme: Theme): ChartOutput {
  if (name === "england-area-band-d") return areaMap({...englandMapOptions(), mode: {kind: "hex", theme, site: "ukcounciltax"}, drawing: "desk"});
  if (isIncreaseChart(name)) return rankedBars({...increaseChartOptions(name), mode: {kind: "hex", theme, site: "ukcounciltax"}, drawing: "desk"});
  if (isClassChart(name)) return positionStrip({ ...classChartOptions(name), mode: { kind: "hex", theme, site: "ukcounciltax" }, drawing: "desk" });
  if (name !== "home-bill") return drawProfileChart(name, theme);
  return billAnatomy({ ...KIT_CHARTS[name].options(), mode: { kind: "hex", theme, site: "ukcounciltax" }, drawing: "desk" });
}

// The kit's own TrueType faces, read from the vendored copy by the working directory:
// the kit's toPng finds them from its own module URL, which a bundled build moves.
const FONT_DIR = join(process.cwd(), "src", "vendor", "estate-kit", "fonts");

/** One chart in one theme as a PNG at twice its drawn width, source line included. */
export function chartPng(name: KitChartName, theme: Theme): Buffer {
  const out = draw(name, theme);
  const fontFiles = readdirSync(FONT_DIR).filter((f) => f.endsWith(".ttf")).map((f) => join(FONT_DIR, f));
  const svg = new Resvg(out.svg, {
    fitTo: { mode: "width", value: out.width * 2 },
    font: { fontFiles, loadSystemFonts: false, defaultFontFamily: tokens.font.sans.family },
  });
  const rendered = svg.render();
  // W4: new increase and England map downloads are light, 2x and palette compressed.
  return (isIncreaseChart(name) || name === "england-area-band-d")
    ? palettePng(rendered.pixels, rendered.width, rendered.height, {colours: 256})
    : rendered.asPng();
}

/** Sum the shares exactly as the kit prints them, in tenths of one percent. */
export function billShareRounding(options: BillAnatomyOptions): string | null {
  const set = options.set ?? siteFigures();
  const total = Math.round(set.value(options.total).value * 100);
  const tenths = options.parts.reduce((sum, key) => {
    const part = Math.round(set.value(key).value * 100);
    return sum + Math.round(parseFloat(formatValue((part / total) * 100, "percent", 1)) * 10);
  }, 0);
  return tenths === 1000 ? null : `Each share is rounded to one decimal place, so together they add to ${(tenths / 10).toFixed(1)}%.`;
}
