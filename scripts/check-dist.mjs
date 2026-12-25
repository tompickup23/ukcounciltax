/**
 * Checks the built tree after `npm run build`. Run by `npm run test:dist`.
 *
 * The unit suite reads source; this reads what ships. It fails on:
 *   * a page title that is not the site name, or does not end " | UK Council Tax"
 *   * a title that uses a hyphen separator or a dash
 *   * an em or en dash anywhere in dist (the vendored Pagefind bundle is
 *     excluded: its mark.js licence line carries one and the licence requires it;
 *     Estate Kit's own dash guard pattern is set aside in built scripts)
 *   * a sitemap URL with no built page behind it, or on another host
 *   * a missing, duplicate or incorrect canonical against the reviewed map
 *   * dist/_headers missing a hash for an inline script the tree carries
 *   * a figure (data-figure) that is not inside a fact with a source line
 *   * a band page or the national table that does not list every authority
 *     in the band table, or a council page count that does not match it
 *   * a council page with no MHCLG source line or no parish precept caveat
 *   * any built file carrying the held registry reorganisation text
 *   * a link to a sister site whose address is not in its saved sitemap, or any
 *     link to Asylum Stats or UK Public Contracts
 *   * the F1 gates in scripts/lib/foundation.mjs: a record line with no Sources
 *     entry, two desk bands, an unresolved group row with an amount, a page over
 *     its weight ceiling, or one full citation repeated past its ceiling
 *   * the W5 navigation gates in scripts/lib/chrome-nav.mjs (D8 option B): one
 *     header and footer on every page, no route dropped, the sister link table,
 *     and scripts/lib/link-graph.mjs: no indexable page left with no inbound link
 *
 * Exits non-zero naming each failure.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { requireImages } from "./lib/og-policy.mjs";
import { edition, FIRST_LEVELS_PAGE_YEAR } from "../src/lib/edition.mjs";
import { hashesIn, scriptSrcOf } from "./inject_csp_hashes.mjs";
import {profileProblems} from "./lib/profile.mjs";
import { unsourcedFigures } from "./lib/figures.mjs";
import { deskProblems, recordLineProblems, repeatCap, repeatedCitations, unresolvedAmountProblems, weightCap } from "./lib/foundation.mjs";
import { chartProblems, chromeProblems, headerProblems, homeProblems } from "./lib/face.mjs";

import {budgetGameProblems,gameHeaderProblem,publishedText} from './lib/budget-game.mjs';
import { chromeParts, pageProblems, referenceProblems, sisterTable } from "./lib/chrome-nav.mjs";
import { orphans } from "./lib/link-graph.mjs";
import {JSDOM} from 'jsdom';
const gameCounts={available:0,absent:0};
// C6: the years the built pages must carry come from the data present, as the build's do.
const YEAR_STATE = edition();
const slash = (year) => year.replace("-", "/");
const CURRENT_LABEL = slash(YEAR_STATE.current);
const NEXT_LABEL = slash(YEAR_STATE.next);
const DEVOLVED = JSON.parse(readFileSync("data/devolved/council-tax.json", "utf-8")).editions;
const nationYear = (nation) => DEVOLVED.filter((e) => e.nation === nation).map((e) => e.year).sort().at(-1);
const followingYear = (year) => { const start = Number(year.slice(0, 4)) + 1; return `${start}-${String((start + 1) % 100).padStart(2, "0")}`; };
// Scottish and Welsh pages carry their own edition's year, which can lag England's after the switch.
const PAGE_YEARS = {
  england: { year: CURRENT_LABEL, next: NEXT_LABEL },
  scotland: { year: slash(nationYear("Scotland")), next: slash(followingYear(nationYear("Scotland"))) },
  wales: { year: slash(nationYear("Wales")), next: slash(followingYear(nationYear("Wales"))) },
};
const WALES_LABEL = PAGE_YEARS.wales.year;
// C6: the levels day page and precept day are the two pages the switch adds from 2027-28.
const LEVELS_EXTRA = YEAR_STATE.current >= FIRST_LEVELS_PAGE_YEAR ? 2 : 0;
const beforeGameText=JSON.parse(readFileSync('tests/fixtures/a6-published-text.json','utf8'));
const DIST = resolve(process.cwd(), "dist");
const SITE_NAME = "UK Council Tax";
const SITE_URL = "https://ukcounciltax.co.uk";
const canonicalMap = JSON.parse(readFileSync(join(process.cwd(), "data", "canonical-map.json"), "utf8"));
const seenMapped = new Set();
const seenUnique = new Set();
// The Web Analytics site token, the same value as CF_BEACON_TOKEN in src/lib/site.ts.
const BEACON_TOKEN = "11f6f11ed6cf428d9dd7e1d688f8a64b";
// Built from parts so this file does not carry the entity names it looks for.
const DASH = new RegExp(`[\\u2013\\u2014]|&${"m"}dash;|&${"n"}dash;`);
// The registry reorganisation field is held: see "Held data" in CLAUDE.md.
const HELD_PHRASES = ["government-decided", "four-unitary", "Structural Change Order"];

if (!existsSync(DIST)) {
  console.error("dist/ is not there. Run npm run build first.");
  process.exit(1);
}

function* files(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "pagefind") continue;
      yield* files(path);
    } else yield path;
  }
}

const failures = [];
const rel = (path) => path.slice(DIST.length) || "/";
// W5: the homepage's header and footer are the reference every page is held to.
const homeChrome = chromeParts(readFileSync(join(DIST, "index.html"), "utf-8"));
for (const problem of referenceProblems(homeChrome, { years: YEAR_STATE, sisters: sisterTable() })) failures.push(`navigation: ${problem}`);
let chromePages = 0;
let pages = 0;
let profiles = 0;
let paymentLinks = 0, paymentAbsent = 0;
let networkPopulation = 0, networkElection = 0, parishPagesChecked = 0;
const SISTER_SNAPSHOTS = readdirSync('data/ecosystem').filter(f => f.endsWith('-sitemap.json')).map(f => JSON.parse(readFileSync(join('data/ecosystem', f), 'utf8')));
const SISTER_ORIGINS = new Set(SISTER_SNAPSHOTS.map(s => s.origin));
const SISTER_URLS = new Set(SISTER_SNAPSHOTS.flatMap(s => s.urls));
let sisterLinksChecked = 0;
const linksChecked = JSON.parse(readFileSync('data/council-links.json', 'utf8')).source.checkedOn;
const linksExpiry = Date.parse(`${linksChecked}T00:00:00Z`) + 91 * 86400000;
if (Date.now() >= linksExpiry) throw new Error('A3 stop: council payment links are stale. Rerun UK Places local links and import the reviewed data commit here.');
if (Date.now() >= linksExpiry-(15 * 86400000)) console.warn(`Council payment links expire on ${new Date(linksExpiry).toISOString().slice(0, 10)}. Rerun UK Places local links, review the new hash and import-council-links.mjs before then.`);
let parishSource;
const chartPngLinks = [];
let homeChecked = false;

for (const path of files(DIST)) {
  if (!/\.(html|xml|txt|json|js|css|svg|webmanifest)$|_headers$|_redirects$/.test(path)) continue;
  const text = readFileSync(path, "utf-8");
  for (const phrase of HELD_PHRASES) if (text.includes(phrase)) failures.push(`held reorganisation text "${phrase}" in ${rel(path)}`);
  if (path.endsWith(".html") && /href=["\']\/downloads\/|data-(?:export-view|table-export|download-scenario)/.test(text)) failures.push(`download control in ${rel(path)}`);
  if (DASH.test(text)) failures.push(`dash in ${rel(path)}`);
  // D7 (19 November 2026): the footer links UK Food Hygiene's home page. Council deep links stay held.
  for (const m of text.matchAll(/https?:\/\/(?:www\.)?ukfoodhygiene\.co\.uk[^"'\s<>)]*/g)) if (m[0] !== "https://ukfoodhygiene.co.uk/") failures.push(`UK Food Hygiene deep link ${m[0]} in ${rel(path)}`);
  if (!path.endsWith(".html")) continue;
  pages += 1;
  if (text.includes('asylumstats.co.uk')) failures.push(`Asylum Stats domain on ${rel(path)}`);
  if (text.includes('ukpubliccontracts.co.uk')) failures.push(`UK Public Contracts domain on ${rel(path)}`);
  // Every link to a sister site must be an address in its saved sitemap (data/ecosystem/).
  for (const m of text.matchAll(/<a\b[^>]*?\shref="(https:\/\/[^"]+)"/gi)) {
    const href = m[1].replace(/&amp;/g, '&');
    const url = new URL(href);
    if (!SISTER_ORIGINS.has(url.origin)) continue;
    // A data file cited as a source (/data/registry/places.json) is not a page; sitemaps list pages only.
    if (/\.[a-z0-9]+$/i.test(url.pathname)) continue;
    sisterLinksChecked++;
    if (!SISTER_URLS.has(href)) failures.push(`sister link not in a saved sitemap: ${href} on ${rel(path)}`);
  }
  if (/^\/tools\/budget\/[^/]+\/index\.html$/.test(rel(path))) {
    const slug=rel(path).split('/')[3];
    if (text.includes('data-network-strip')) failures.push(`budget route contains a network strip: ${slug}`);
    const result=budgetGameProblems(text,slug,DIST);
    failures.push(...result.problems);gameCounts[result.available?'available':'absent']++;
    if(beforeGameText[slug]&&JSON.stringify(publishedText(text))!==JSON.stringify(beforeGameText[slug]))failures.push(`${slug}: pre-A6 published text changed`);
    await new Promise(resolve=>setImmediate(resolve));
  }
  const readerHtml = text.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  if (/£\d{4,}/.test(readerHtml)) failures.push(`currency lacks thousands separators on ${rel(path)}`);

  // W5: one header and one footer on every page, each the same as the homepage's.
  for (const problem of pageProblems(chromeParts(text), homeChrome)) failures.push(`navigation: ${problem} on ${rel(path)}`);
  chromePages += 1;

  // The A5 face (docs/A5-FACE-BRIEF.md, section 8).
  if (!rel(path).startsWith("/pagefind/") && /<footer\b/.test(text)) {
    for (const problem of chromeProblems(text)) failures.push(`${problem} on ${rel(path)}`);
    const charts = chartProblems(text);
    for (const problem of charts.problems) failures.push(`${problem} on ${rel(path)}`);
    chartPngLinks.push(...charts.pngs.map((png) => [png, rel(path)]));
  }
  if (rel(path) === "/index.html") {
    homeChecked = true;
    for (const problem of homeProblems(text)) failures.push(`homepage: ${problem}`);
  }

  const title = /<title>([^<]*)<\/title>/.exec(text)?.[1];
  const queryTitles = {
    '/findings/index.html': 'Council tax findings: parish precepts and Band D since 1993/94',
    '/changes/index.html': 'What changed: council tax data updates',
    '/tools/future-cost/index.html': 'Council tax future cost calculator',
  };
  if (queryTitles[rel(path)] && title !== `${queryTitles[rel(path)]} | ${SITE_NAME}`) failures.push(`incorrect query title on ${rel(path)}`);
  if (!title) failures.push(`no title on ${rel(path)}`);
  else {
    if (title !== SITE_NAME && !title.endsWith(` | ${SITE_NAME}`)) {
      failures.push(`title without the pipe and site name on ${rel(path)}: ${title}`);
    }
    if (/\s-\s/.test(title)) failures.push(`hyphen separator in title on ${rel(path)}: ${title}`);
  }

  if (/\/(?:councils|scotland|wales)\/[^/]+\/index\.html$/.test(rel(path))) {
    const pagePath = rel(path);
    const own = PAGE_YEARS[pagePath.includes('/scotland/') ? 'scotland' : pagePath.includes('/wales/') ? 'wales' : 'england'];
    if (pagePath.includes('/scotland/')) {
      if (!title?.includes('council tax only, water and sewerage excluded')) failures.push(`Scottish basis absent from title on ${pagePath}`);
    } else if (pagePath.includes('/wales/')) {
      if (!title?.includes(`council tax Band D ${WALES_LABEL}, Wales`)) failures.push(`Welsh Band D nation title absent on ${pagePath}`);
    } else if (!title?.includes(`council tax bands and charges ${CURRENT_LABEL}`)) {
      failures.push(`council task/year absent from title on ${pagePath}`);
    }
    const description = /<meta name="description" content="([^"]+)"/.exec(text)?.[1] ?? '';
    if (!description.startsWith('Band D is ')) failures.push(`council description must lead with the figure sentence on ${pagePath}`);
    for (const phrase of [own.year]) {
      if (!description.includes(phrase)) failures.push(`${phrase} missing from council description on ${pagePath}`);
    }
    if (description.includes('Source extract checked')) failures.push(`internal check date still in council description on ${pagePath}`);
    if (description.length > 160) failures.push(`council description over 160 characters on ${pagePath} (${description.length})`);
    if (!text.includes('data-next-edition') || !text.includes(`${own.next} charges: not yet published`)) failures.push(`next edition status missing on ${pagePath}`);
  }

  if (path.endsWith('.html')) {
    const description = /<meta name="description" content="([^"]+)"/.exec(text)?.[1] ?? '';
    if (description.length > 160) failures.push(`description over 160 characters on ${rel(path)} (${description.length})`);
  }

  if (rel(path) === '/council-tax/index.html') {
    const body = /<main\b[^>]*>([\s\S]*?)<\/main>/.exec(text)?.[1] ?? '';
    for (const href of ['/help/', '/increases/', '/precepts/', '/scotland/', '/wales/', `/council-tax-${YEAR_STATE.next}/`]) {
      if (!body.includes(`href="${href}"`)) failures.push(`England hub lacks body link ${href}`);
    }
  }
  if (/^\/councils\/[^/]+\/index\.html$/.test(rel(path))) {
    profiles += 1;
    networkPopulation += (text.match(/data-network-population/g) ?? []).length;
    networkElection += (text.match(/data-network-election/g) ?? []).length;
    if (/data-council-payment/.test(text)) paymentLinks++;
    if (/We do not hold a checked link to/.test(text)) paymentAbsent++;
    for (const problem of profileProblems(text, rel(path).split("/")[2])) failures.push(`${rel(path)}: ${problem}`);
    const body = /<main\b[^>]*>([\s\S]*?)<\/main>/.exec(text)?.[1] ?? '';
    for (const href of ['/help/', '/help/#what-council-tax-band-am-i', `/tools/budget/${rel(path).split('/')[2]}/`]) {
      if (!body.includes(`href="${href}"`)) failures.push(`council profile lacks body link ${href}: ${rel(path)}`);
    }
    // Release the previous profile's detached DOM before parsing the next one.
    await new Promise(resolve=>setImmediate(resolve));
  }

  if (/^\/precepts\/parishes\/[^/]+\/index\.html$/.test(rel(path))) {
    parishPagesChecked++;
    parishSource ??= JSON.parse(readFileSync('data/national/england.json', 'utf8')).sources.parishes;
    const lines = [...text.matchAll(/<p\b[^>]*class="source-line record-line"[^>]*>[\s\S]*?<\/p>/g)]
      .filter(match => match[0].includes(parishSource.fileUrl) && match[0].includes('href="#source-parishes"'));
    const entry = /<li id="source-parishes">([\s\S]*?)<\/li>/.exec(text)?.[1] ?? '';
    if (lines.length !== 2 || !entry.includes(parishSource.fileUrl) || !entry.includes(parishSource.title) || !entry.includes('Parish_Level_Data and Notes')) {
      failures.push(`parish source requires two record lines and its full Sources entry on ${rel(path)}`);
    }
  }
  const devolvedPage = /^\/(scotland|wales)\/([^/]+)\/index\.html$/.exec(rel(path));
  if (devolvedPage) {
    const image = /<meta property="og:image" content="([^"]+)"/.exec(text)?.[1];
    const expectedPath = `/og/${devolvedPage[1]}/${devolvedPage[2]}.png`;
    if (!image || new URL(image).pathname !== expectedPath) failures.push(`devolved page lacks its own share card: ${rel(path)}`);
    if (existsSync(join(DIST, 'og')) && !existsSync(join(DIST, expectedPath))) failures.push(`missing devolved card: ${expectedPath}`);
  }

  const schemaNodes = [];
  for (const match of text.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try { schemaNodes.push(JSON.parse(match[1])); }
    catch { failures.push(`invalid JSON-LD on ${rel(path)}`); }
  }
  for (const type of ['WebPage', 'Organization', 'BreadcrumbList']) {
    if (schemaNodes.filter(node => node['@type'] === type).length !== 1) failures.push(`expected one ${type} on ${rel(path)}`);
  }
  const schemaTypes = [];
  const collectTypes = value => {
    if (!value || typeof value !== 'object') return;
    if (value['@type']) schemaTypes.push(...[value['@type']].flat());
    for (const child of Object.values(value)) if (typeof child === 'object') collectTypes(child);
  };
  schemaNodes.forEach(collectTypes);
  // Dataset is allowed on the towns pages only, once each, where the table is the dataset.
  const townsPage = rel(path).startsWith('/council-tax/towns/');
  // A later part of a long region table (src/lib/towns-parts.ts) belongs to its region page's Dataset.
  const townPart = /^\/council-tax\/towns\/region\/[^/]+\/part-\d+\//.test(rel(path));
  if (schemaTypes.some(type => ['FAQPage', 'GovernmentService', ...(townsPage ? [] : ['Dataset'])].includes(type))) failures.push(`unsupported schema type on ${rel(path)}`);
  if (townsPage && schemaTypes.filter(type => type === 'Dataset').length !== (townPart ? 0 : 1)) failures.push(`towns page needs one Dataset on ${rel(path)}`);
  const trail = schemaNodes.find(node => node['@type'] === 'BreadcrumbList')?.itemListElement;
  if (!Array.isArray(trail) || !trail.length || trail.some((item, index) => item.position !== index + 1 || !item.name || !item.item?.startsWith(SITE_URL + '/'))) failures.push(`invalid breadcrumb trail on ${rel(path)}`);

  const { problems } = unsourcedFigures(text);
  for (const problem of new Set(problems)) failures.push(`${problem} on ${rel(path)}`);

  // F1 gates (plan section 11.5): record lines resolve, one desk, page weight, repeated citations, unresolved rows.
  for (const problem of new Set([...recordLineProblems(text), ...deskProblems(text), ...unresolvedAmountProblems(text)])) failures.push(`${problem} on ${rel(path)}`);
  const bytes = Buffer.byteLength(text);
  if (bytes > weightCap(rel(path))) failures.push(`${rel(path)} is ${bytes} bytes of HTML, over its ${weightCap(rel(path))} byte ceiling`);
  const repeats = repeatedCitations(text);
  if (repeats.max > repeatCap(rel(path))) failures.push(`${rel(path)} repeats one full citation ${repeats.max} times (ceiling ${repeatCap(rel(path))}): ${repeats.line.slice(0, 80)}`);

  // A gate that checks the CSP would allow the beacon is not a gate that checks
  // the beacon is there. Exactly one, carrying this site's token.
  const beacons = [...text.matchAll(/<script[^>]*static\.cloudflareinsights\.com\/beacon\.min\.js[^>]*>/g)];
  const isBudgetSet = /^\/tools\/budget\/[^/]+\/set\/index.html$/.test(rel(path));
  if (beacons.length !== (BEACON_TOKEN && !isBudgetSet ? 1 : 0)) failures.push(`${beacons.length} analytics beacons on ${rel(path)}`);
  else if (BEACON_TOKEN && !isBudgetSet && !beacons[0][0].includes(BEACON_TOKEN)) failures.push(`beacon on ${rel(path)} carries another token`);

  const pagePath = rel(path) === "/404.html" ? "/404/" : rel(path).replace(/index\.html$/, "");
  const ownUrl = new URL(pagePath, SITE_URL).href;
  const expectedCanonical = canonicalMap.mappings[ownUrl] ?? ownUrl;
  const canonicals = [...text.matchAll(/<link\b[^>]*>/gi)]
    .map(match => match[0])
    .filter(tag => /\brel\s*=\s*["']canonical["']/i.test(tag));
  if (canonicals.length !== 1) failures.push(`expected one canonical on ${rel(path)}, found ${canonicals.length}`);
  const canonical = /\bhref\s*=\s*["']([^"']+)["']/i.exec(canonicals[0] ?? "")?.[1];
  if (canonical !== expectedCanonical) {
    failures.push(`incorrect canonical on ${rel(path)}: expected ${expectedCanonical}, found ${canonical ?? "none"}`);
  }
  if (canonicalMap.mappings[ownUrl]) seenMapped.add(ownUrl);
  if (canonicalMap.selfCanonicalUrls.includes(ownUrl)) seenUnique.add(ownUrl);
}

// Main retired this route; the existing redirect and absent page checks below remain mandatory.
const retiredCanonicalUrl = `${SITE_URL}/council-tax/rises-2026-27/`;
for (const url of Object.keys(canonicalMap.mappings)) {
  if (url === retiredCanonicalUrl) continue;
  if (!seenMapped.has(url)) failures.push(`mapped page was not built: ${url}`);
}
for (const url of canonicalMap.selfCanonicalUrls) {
  if (!seenUnique.has(url)) failures.push(`unique page was not built: ${url}`);
}
if (seenMapped.size !== 318) failures.push(`expected 318 built mapped canonicals, found ${seenMapped.size}`);
if (seenUnique.size !== 69) failures.push(`expected 69 listed self canonical pages, found ${seenUnique.size}`);
// A4 adds exactly 221 routes: six ranking pages and 215 parish pages.
// The Burnley budget scenario game adds one route, /councils/burnley/budget-game/.
// C2 adds exactly 197 audited set pages to the existing 910 HTML pages.
// C6 adds two from 2027-28: the levels day page and precept day.
// The town league table adds 642: the hub, 9 regions, 91 counties and 541 constituencies.
// The league tables (18 November 2026) split seven long region tables into parts: 11 more pages.
// Kit 0.9.0's league part (17 December 2026) adds 335 ranked Band D scope pages: 18 regions within
// the three billing types outside London, and either side of each of the 317 ranked councils.
const TOWN_PARTS = 11;
const LEAGUE_SCOPES = 335;
if (pages !== 1750 + LEVELS_EXTRA + TOWN_PARTS + LEAGUE_SCOPES) failures.push(`expected ${1750 + LEVELS_EXTRA + TOWN_PARTS + LEAGUE_SCOPES} HTML pages, found ${pages}`);
if (parishPagesChecked !== 214) failures.push(`A3 stop: ${parishPagesChecked} parish pages, expected 214`);
if (networkPopulation !== 294 || networkElection !== 71) failures.push(`A3 stop: network figure counts ${networkPopulation} and ${networkElection}, expected 294 and 71`);
if (paymentLinks !== 263 || paymentAbsent !== 33) failures.push(`A3 stop: payment coverage ${paymentLinks} linked and ${paymentAbsent} absent, expected 263 and 33`);
const helpHtml = readFileSync(join(DIST, 'help/index.html'), 'utf8');
for (const id of ['check-discounts-and-reductions','check-the-payment-schedule','if-paying-is-difficult']) if ((helpHtml.match(new RegExp(`id="${id}"`, 'g')) ?? []).length !== 1) failures.push(`help anchor ${id} must appear once`);
if (profiles !== 296) failures.push(`expected 296 English council profiles, found ${profiles}`);
console.log(`dist check: ${seenMapped.size} mapped canonicals and ${seenUnique.size} unique self canonicals checked`);

// Every budget page exposes its audited decision, including missing returns.
const c2 = JSON.parse(readFileSync('data/pilots/budget-freeze-eligibility.json', 'utf8'));
for (const council of c2.councils) {
  const budgetHtml = readFileSync(join(DIST, 'tools/budget', council.slug, 'index.html'), 'utf8');
  const entry = /<p[^>]*data-budget-set-entry[^>]*>([\s\S]*?)<\/p>/.exec(budgetHtml)?.[1];
  const budgetDoc = JSDOM.fragment(budgetHtml);
  const entries = budgetDoc.querySelectorAll('[data-budget-set-entry]');
  if (entries.length !== 1) failures.push(`C2 entry count: ${council.slug}`);
  if (council.eligible) {
    // W1 moves the exact entry text inside a full-card link, with no nested anchor.
    const door = entries[0]?.closest('a[data-budget-door="set"]');
    if (entries[0]?.textContent !== 'Set the budget yourself' || door?.getAttribute('href') !== `/tools/budget/${council.slug}/set/`) failures.push(`missing C2 entry: ${council.slug}`);
    const setHtml = readFileSync(join(DIST, 'tools/budget', council.slug, 'set/index.html'), 'utf8');
    if (!setHtml.includes('data-pagefind-body') || /<meta name="robots" content="noindex/.test(setHtml)) failures.push(`C2 indexing: ${council.slug}`);
    const card = `/og/budget-set/${council.slug}.png`;
    if (!setHtml.includes(card) || (requireImages(DIST) && !existsSync(join(DIST, card)))) failures.push(`C2 share card: ${council.slug}`);
  } else {
    // Astro escapes text as html-escaper does, quotes included.
    const escaped = council.reason.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
    if (entry !== escaped) failures.push(`C2 exclusion wording: ${council.slug}`);
    if (budgetDoc.querySelector(`a[href="/tools/budget/${council.slug}/set/"]`)) failures.push(`excluded C2 link: ${council.slug}`);
    if (existsSync(join(DIST, 'tools/budget', council.slug, 'set/index.html'))) failures.push(`excluded C2 route: ${council.slug}`);
  }
}

// A top-level 404 prevents Cloudflare Pages from treating this static site as an SPA.
const notFound = join(DIST, '404.html');
if (!existsSync(notFound)) failures.push('missing top-level 404.html');
else if (!/<meta name="robots" content="[^"]*noindex/.test(readFileSync(notFound, 'utf8'))) failures.push('404.html must be noindex');
if (existsSync(join(DIST, '404', 'index.html'))) failures.push('404 must be a top-level file, not a directory route');
for (const missing of ['council-tax/burnley', 'this-page-does-not-exist']) {
  if (existsSync(join(DIST, missing, 'index.html'))) failures.push(`unexpected static route: ${missing}`);
}
const redirects = join(DIST, '_redirects');
if (existsSync(redirects)) for (const line of readFileSync(redirects, 'utf8').split('\n')) {
  const [from, , status] = line.trim().split(/\s+/);
  if (from?.includes('*') && status === '200') failures.push('wildcard 200 rewrite masks unknown routes');
}

// C6: the pages that wait for the first levels day page exist exactly when the
// data has one, and the not yet set page always exists for the year after.
{
  const levelsPage = YEAR_STATE.current >= FIRST_LEVELS_PAGE_YEAR;
  for (const path of [`council-tax-${YEAR_STATE.current}`, `council-tax-${YEAR_STATE.current}/adult-social-care`]) {
    if (existsSync(join(DIST, path, 'index.html')) !== levelsPage) failures.push(`C6: /${path}/ ${levelsPage ? 'missing after the switch' : 'built before its data'}`);
  }
  const nextPage = join(DIST, `council-tax-${YEAR_STATE.next}`, 'index.html');
  if (!existsSync(nextPage) || !readFileSync(nextPage, 'utf-8').includes(`Council tax ${NEXT_LABEL}: not yet set`)) failures.push(`C6: /council-tax-${YEAR_STATE.next}/ not yet set page missing`);
  const burnley = join(DIST, 'councils', 'burnley', 'index.html');
  if (existsSync(burnley) && readFileSync(burnley, 'utf-8').includes('data-ranking-embed') !== levelsPage) failures.push(`C6: ranking embed ${levelsPage ? 'missing' : 'shown before its data'} on /councils/burnley/`);
  const budgetYear = JSON.parse(readFileSync('data/national/budget.json', 'utf-8')).year;
  const setRoot = join(DIST, 'tools', 'budget');
  const setPage = existsSync(setRoot) ? readdirSync(setRoot).map((slug) => join(setRoot, slug, 'set', 'index.html')).find((path) => existsSync(path)) : null;
  if (setPage && readFileSync(setPage, 'utf-8').includes('data-budget-pinned') !== (budgetYear < YEAR_STATE.current)) failures.push(`C6: the pinned budget line is wrong for budget ${budgetYear} against council tax ${YEAR_STATE.current} on ${rel(setPage)}`);
}

// The 2026/27 rises page moved into /increases/; its address stays a 301.
const moved = existsSync(redirects) ? readFileSync(redirects, 'utf8') : '';
if (!/^\/council-tax\/rises-2026-27\/ \/increases\/#2026-27 301$/m.test(moved)) failures.push('rises-2026-27 redirect missing from _redirects');
if (existsSync(join(DIST, 'council-tax', 'rises-2026-27', 'index.html'))) failures.push('rises-2026-27 page would shadow its redirect');
// The films show ukcounciltax.co.uk/bill on screen; it must keep reaching the bill tool.
if (!/^\/bill\/ \/precepts\/#find-your-bill 302$/m.test(moved)) failures.push('bill redirect missing from _redirects');
if (existsSync(join(DIST, 'bill', 'index.html'))) failures.push('a /bill/ page would shadow its redirect');

// The next year's page holds no charge before one is published: no pound sign.
// From 2027-28 the levels day page shares the address pattern and carries figures.
const yearPages = readdirSync(DIST).filter((name) => /^council-tax-\d{4}-\d{2}$/.test(name));
if (yearPages.length !== 1 + LEVELS_EXTRA / 2) failures.push(`expected ${1 + LEVELS_EXTRA / 2} council tax year pages, found ${yearPages.length}`);
const nextYearPages = yearPages.filter((name) => name === `council-tax-${YEAR_STATE.next}`);
if (nextYearPages.length !== 1) failures.push(`expected one next-year page, found ${nextYearPages.length}`);
for (const name of nextYearPages) {
  const html = readFileSync(join(DIST, name, 'index.html'), 'utf8');
  if (/£|&pound;|&#163;|&#xa3;/i.test(html)) failures.push(`pound sign on /${name}/`);
}

const downloads = join(DIST, 'downloads');
if (existsSync(downloads)) for (const path of files(downloads)) {
  if (/\.(csv|json)$/i.test(path)) failures.push(`bulk download in ${rel(path)}`);
}

const sitemap = readFileSync(join(DIST, "sitemap.xml"), "utf-8");
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (locs.length === 0) failures.push("sitemap.xml lists no URL");
const sitemapEntries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(match => match[1]);
const today = new Date().toISOString().slice(0, 10);
if (sitemapEntries.length !== 1749 + LEVELS_EXTRA + TOWN_PARTS + LEAGUE_SCOPES || locs.length !== 1749 + LEVELS_EXTRA + TOWN_PARTS + LEAGUE_SCOPES) failures.push(`expected all ${1749 + LEVELS_EXTRA + TOWN_PARTS + LEAGUE_SCOPES} sitemap entries, found ${sitemapEntries.length}`);
for (const entry of sitemapEntries) {
  const dates = [...entry.matchAll(/<lastmod>([^<]*)<\/lastmod>/g)].map(match => match[1]);
  if (dates.length !== 1 || !/^\d{4}-\d{2}-\d{2}$/.test(dates[0]) || Number.isNaN(Date.parse(dates[0])) || dates[0] > today) failures.push(`invalid or future sitemap lastmod: ${entry}`);
}
for (const loc of locs) {
  if (!loc.startsWith(`${SITE_URL}/`)) {
    failures.push(`sitemap URL on another host: ${loc}`);
    continue;
  }
  const path = new URL(loc).pathname;
  if (!existsSync(join(DIST, path, "index.html")) && !existsSync(join(DIST, path))) {
    failures.push(`sitemap URL with no page: ${loc}`);
  }
}

// Every English billing authority in the band table appears on every band
// page and in the national table, and every council page names its source.
const bandFile = join(process.cwd(), "data", "council-tax", `england-${YEAR_STATE.current}.json`);
if (existsSync(bandFile)) {
  const onsCodes = Object.keys(JSON.parse(readFileSync(bandFile, "utf-8")).authorities);
  const listed = (page) => new Set([...readFileSync(page, "utf-8").matchAll(/data-ons="([^"]+)"/g)].map((m) => m[1]));
  const pagesToCover = ["A", "B", "C", "D", "E", "F", "G", "H"]
    .map((b) => join(DIST, "council-tax", `band-${b.toLowerCase()}`, "index.html"))
    .concat(join(DIST, "council-tax", "index.html"));
  for (const page of pagesToCover) {
    if (!existsSync(page)) {
      failures.push(`missing ${rel(page)}`);
      continue;
    }
    const seen = listed(page);
    const missing = onsCodes.filter((ons) => !seen.has(ons));
    if (missing.length) failures.push(`${rel(page)} does not list ${missing.length} authorities, first ${missing[0]}`);
  }
  const councilDir = join(DIST, "councils");
  const councilPages = existsSync(councilDir)
    ? readdirSync(councilDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => join(councilDir, e.name, "index.html"))
    : [];
  if (councilPages.length !== onsCodes.length) {
    failures.push(`${councilPages.length} council pages built for ${onsCodes.length} authorities in the band table`);
  }
  for (const page of councilPages) {
    const html = readFileSync(page, "utf-8");
    // W9: the council page cites MHCLG through short record lines; the full reference sits in its one Sources block.
    const fullLine = /Source: <a href="https:\/\/www\.gov\.uk\/government\/statistics\//.test(html);
    const recordLine = /record-publisher">MHCLG<\/span> <a href="https:\/\/www\.gov\.uk\/government\/statistics\/council-tax-levels-set-by-local-authorities/.test(html)
      && /<li id="source-council-bands"><p>(?:(?!<\/li>)[\s\S])*?<a href="https:\/\/www\.gov\.uk\/government\/statistics\/council-tax-levels-set-by-local-authorities[^"]*">MHCLG, /.test(html);
    if (!fullLine && !recordLine) {
      failures.push(`${rel(page)} has no MHCLG source line`);
    }
    if (!/class="caveat"/.test(html)) failures.push(`${rel(page)} has no parish precept caveat`);
  }
}

// When the build rendered cards (BUILD_OG=1), every og:image must resolve to
// a card in the tree. An iteration build renders none and skips this.
if (requireImages(DIST)) {
  const devolvedCards = ['scotland', 'wales'].flatMap(nation => existsSync(join(DIST, 'og', nation)) ? [...files(join(DIST, 'og', nation))].filter(path => path.endsWith('.png')) : []);
  if (devolvedCards.length !== 54) failures.push(`expected 54 devolved cards, found ${devolvedCards.length}`);
  let cards = 0;
  for (const path of files(DIST)) {
    if (!path.endsWith(".html")) continue;
    const image = /<meta property="og:image" content="([^"]+)"/.exec(readFileSync(path, "utf-8"))?.[1];
    if (!image) {
      failures.push(`no og:image on ${rel(path)}`);
      continue;
    }
    const local = join(DIST, new URL(image).pathname);
    if (!existsSync(local)) failures.push(`og:image ${image} on ${rel(path)} was not built`);
    else cards += 1;
  }
  console.log(`dist check: ${cards} pages point at a built share card`);
}

const allowed = new Set(
  scriptSrcOf(readFileSync(join(DIST, "_headers"), "utf-8"))
    .filter((t) => t.startsWith("'sha256-"))
    .map((t) => t.slice(1, -1)),
);
for (const [hash, where] of hashesIn(DIST)) {
  if (!allowed.has(hash)) failures.push(`inline script on ${where.page} not in dist/_headers: ${hash}`);
}

// The search index must cover the same public routes as the sitemap.
const searchEntry = join(DIST, "pagefind", "pagefind-entry.json");
if (!existsSync(searchEntry)) failures.push("Pagefind index missing");
else {
  const entry = JSON.parse(readFileSync(searchEntry, "utf8"));
  const indexed = Object.values(entry.languages).reduce((sum, language) => sum + language.page_count, 0);
  if (indexed !== locs.length) failures.push(`search pages ${indexed} differs from sitemap ${locs.length}`);
}
for (const asset of ["pagefind.js", "pagefind-worker.js"]) {
  if (!existsSync(join(DIST, "pagefind", asset))) failures.push(`missing search asset ${asset}`);
}

// The lazy council index must cover every profile once, with real destinations.
const councilIndexFile = join(DIST, 'council-index.json');
if (!existsSync(councilIndexFile)) failures.push('council-index.json missing');
else {
  const rows = JSON.parse(readFileSync(councilIndexFile, 'utf8'));
  const expected = locs.map(url => new URL(url).pathname).filter(path => /^\/(?:councils|scotland|wales)\/[^/]+\/$/.test(path)).sort();
  const actual = rows.map(row => row.url).sort();
  if (JSON.stringify(actual) !== JSON.stringify(expected)) failures.push('council index differs from profile routes');
  if (new Set(rows.map(row => row.gss)).size !== rows.length) failures.push('duplicate council in search index');
  for (const row of rows) {
    if (!row.name || !row.search || !row.type || !row.region || !['England', 'Scotland', 'Wales'].includes(row.nation)) failures.push(`incomplete search row ${row.url}`);
    for (const url of [row.url, row.budgetUrl, row.parishUrl].filter(Boolean)) {
      if (!locs.includes(`${SITE_URL}${url}`) || !existsSync(join(DIST, url, 'index.html'))) failures.push(`missing council search destination ${url}`);
    }
    if (row.nation !== 'England' && (row.budgetUrl || row.parishUrl)) failures.push(`devolved search row has English destinations ${row.url}`);
    if (row.budgetUrl && !readFileSync(join(DIST, row.budgetUrl, 'index.html'), 'utf8').includes('data-budget-game')) failures.push(`search links to an absent game ${row.budgetUrl}`);
  }
}

// security.txt (RFC 9116): a mailto Contact, an Expires in the future and at
// most a year ahead, and a Canonical on this origin. Astro copies it from
// public/.well-known; a build that drops the dot directory fails here.
const securityTxt = join(DIST, ".well-known", "security.txt");
if (!existsSync(securityTxt)) failures.push("missing /.well-known/security.txt");
else {
  const fields = new Map();
  for (const line of readFileSync(securityTxt, "utf8").split("\n")) {
    const match = /^([A-Za-z-]+):\s*(.+)$/.exec(line.trim());
    if (match) fields.set(match[1].toLowerCase(), [...(fields.get(match[1].toLowerCase()) ?? []), match[2]]);
  }
  if (!(fields.get("contact") ?? []).some((value) => /^mailto:[^@\s]+@[^@\s]+$/.test(value))) failures.push("security.txt has no mailto Contact");
  const expires = fields.get("expires") ?? [];
  const when = Date.parse(expires[0] ?? "");
  if (expires.length !== 1 || Number.isNaN(when)) failures.push("security.txt needs exactly one valid Expires");
  else if (when <= Date.now()) failures.push(`security.txt expired on ${expires[0]}`);
  else if (when - Date.now() > 366 * 24 * 60 * 60 * 1000) failures.push(`security.txt Expires is more than a year ahead: ${expires[0]}`);
  if ((fields.get("canonical") ?? [])[0] !== `${SITE_URL}/.well-known/security.txt`) failures.push("security.txt Canonical is not on the site origin");
}

// llms.txt is plain text built from site data, with the site name as its heading.
const llmsTxt = join(DIST, "llms.txt");
if (!existsSync(llmsTxt)) failures.push("missing /llms.txt");
else {
  const text = readFileSync(llmsTxt, "utf8");
  if (!text.startsWith(`# ${SITE_NAME}\n`)) failures.push("llms.txt does not start with the site name heading");
  for (const heading of ["## Sources"]) if (!text.includes(`\n${heading}\n`)) failures.push(`llms.txt has no ${heading}`);
}

// The homepage was checked, and when the build rendered cards (BUILD_OG=1) every
// chart PNG link resolves to a file. The CSP still allows the kit's inline style
// attributes (A5 brief, section 5).
if (!homeChecked) failures.push("homepage not found for the face checks");
const orphaned = orphans(DIST);
for (const route of orphaned) failures.push(`link graph: no page links to ${route}`);
console.log(`dist check: header ${homeChrome.header.length} destinations (${homeChrome.headerAnchors} links with the drawer), footer ${homeChrome.footer.length} destinations and ${homeChrome.sisters.length} sister sites, the same on ${chromePages} pages; ${orphaned.length} pages with no inbound link`);
if (requireImages(DIST)) {
  for (const [png, page] of chartPngLinks) if (!existsSync(join(DIST, png))) failures.push(`chart PNG ${png} on ${page} was not built`);
  if (existsSync(join(DIST, 'og'))) for (const image of files(join(DIST, 'og'))) {
    const route = rel(image);
    if (/^\/og\/(?:charts\/.+|budget\/[^/]+\/round-\d+)-dark\.png$/.test(route)) failures.push(`obsolete dark chart PNG: ${route}`);
    if (/^\/og\/charts\/councils\/[^/]+\/map-(?:light|dark)\.png$/.test(route)) failures.push(`obsolete locator PNG: ${route}`);
  }
  console.log(`dist check: ${chartPngLinks.length} chart PNG links resolve`);
}
for (const problem of headerProblems(readFileSync(join(DIST, "_headers"), "utf-8"))) failures.push(problem);

// The only host specific rules in dist/_headers are the pages.dev noindex
// rules, and they add nothing but X-Robots-Tag. The CSP stays on the one
// production line the hash step rewrites.
{
  const headerText = readFileSync(join(DIST, "_headers"), "utf-8");
  const blocks = headerText.split(/\n\s*\n/).map((block) => block.trim()).filter(Boolean);
  const hosted = blocks.filter((block) => block.startsWith("https://"));
  const expected = ["https://ukcounciltax.pages.dev/*", "https://:version.ukcounciltax.pages.dev/*"];
  const patterns = hosted.map((block) => block.split("\n")[0].trim());
  if (JSON.stringify(patterns) !== JSON.stringify(expected)) failures.push(`unexpected host rules in dist/_headers: ${patterns.join(", ") || "none"}`);
  for (const block of hosted) {
    const lines = block.split("\n").slice(1).map((line) => line.trim());
    if (lines.length !== 1 || lines[0] !== "X-Robots-Tag: noindex") failures.push(`host rule ${block.split("\n")[0]} must set only X-Robots-Tag: noindex`);
  }
  if ((headerText.match(/Content-Security-Policy:/g) ?? []).length !== 1) failures.push("dist/_headers must carry exactly one Content-Security-Policy line");
}

if(gameCounts.available!==287||gameCounts.absent!==9)failures.push(`game coverage ${gameCounts.available} available and ${gameCounts.absent} no return`);
// The ranked Band D leagues (manager's review of PR 127): no ISO date in what a reader sees or
// hears on any built league page, and the image links under each table each with its own label.
// Scripts, styles and attribute values other than accessible names are not reader text (an image
// address carries its edition date by design).
{
  const RANKED = join(DIST, 'council-tax', 'ranked');
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(dir, e.name)) : e.name === 'index.html' ? [join(dir, e.name)] : []);
  let leaguePages = 0;
  for (const file of existsSync(RANKED) ? walk(RANKED) : []) {
    const html = readFileSync(file, 'utf8');
    if (!html.includes('class="ek-lt')) continue;
    leaguePages++;
    const body = html.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, ' ');
    const said = [...body.matchAll(/\s(?:aria-label|title|alt)="([^"]*)"/g)].map((m) => m[1]).join(' ');
    const iso = /\b\d{4}-\d{2}-\d{2}\b/.exec(`${body.replace(/<[^>]+>/g, ' ')} ${said}`);
    const where = file.slice(DIST.length);
    if (iso) failures.push(`league page shows an ISO date (${iso[0]}): ${where}`);
    const imgs = /<p class="ek-lt-imgs">([\s\S]*?)<\/p>/.exec(html)?.[1] ?? '';
    const labels = [...imgs.matchAll(/<a [^>]*>([^<]*)<\/a>/g)].map((m) => m[1]);
    if (new Set(labels).size !== labels.length) failures.push(`league page image links share a label: ${where}: ${labels.join('; ')}`);
    // One H1 per league page (decision of 18 December 2026). On a region or either side page it is
    // the league head's scope title, which names the scope as the trail's last item does, and the
    // head opens the page directly beneath the header band, joined to it.
    const h1 = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').trim());
    if (h1.length !== 1) failures.push(`league page has ${h1.length} H1s, not one: ${where}`);
    const scoped = /\/(region|near)\/[^/]+\/index\.html$/.test(file);
    if (scoped && h1.length === 1) {
      const last = /<span aria-current="page"[^>]*>([^<]*)<\/span>\s*<\/li>\s*<\/ol>\s*<\/nav>/.exec(html)?.[1] ?? '';
      const scope = last.replace(/^Either side of /, '');
      if (!scope || !h1[0].includes(scope)) failures.push(`league scope page H1 "${h1[0]}" does not name its scope "${scope}": ${where}`);
      if (!/<h1 class="ek-lt-title"/.test(html)) failures.push(`league scope page H1 is not the league head's title: ${where}`);
      if (!/<main\b[^>]*>\s*<div class="league-block"[^>]*>\s*<section class="ek-lt"[^>]* data-ek-under-band/.test(html)) failures.push(`league scope page does not open with the league head joined to the header band: ${where}`);
    }
  }
  if (leaguePages !== 340) failures.push(`expected 340 built league pages (5 types and ${LEAGUE_SCOPES} scope pages), found ${leaguePages}`);
}
// The Household Energy Payment page (src/pages/help/household-energy-payment.astro): every section
// dates its sources, no amount beyond the schemes' own, and help and bands A to D alone link to it.
const PAYMENT_PATH = '/help/household-energy-payment/';
const mainOf = (path) => /<main\b[^>]*>([\s\S]*?)<\/main>/.exec(readFileSync(join(DIST, path, 'index.html'), 'utf8'))?.[1] ?? '';
const paymentSections = mainOf(PAYMENT_PATH).split(/<h2\b/).slice(1);
if (paymentSections.length !== 7) failures.push(`energy payment page has ${paymentSections.length} sections, expected 7`);
for (const section of paymentSections) if (!/class="source-line"[\s\S]*?Accessed \d{1,2} [A-Z][a-z]+ \d{4}/.test(section)) failures.push(`energy payment section without a dated source line: ${section.slice(0, 60)}`);
const paymentAmounts = [...new Set(mainOf(PAYMENT_PATH).match(/£\d[\d,]*(?:\.\d+)?(?: (?:million|billion))?/g))].sort();
if (paymentAmounts.join('|') !== '£100|£100 million|£63') failures.push(`energy payment page prints ${paymentAmounts.join(', ')}`);
for (const [path, wanted] of [['help', true], ...[...'abcdefgh'].map((band) => [`council-tax/band-${band}`, band < 'e'])]) {
  if (mainOf(path).includes(`href="${PAYMENT_PATH}"`) !== wanted) failures.push(`energy payment link ${wanted ? 'missing from' : 'not expected on'} /${path}/`);
}
failures.push(...gameHeaderProblem(readFileSync(join(process.cwd(),'public/_headers'),'utf8')));
if (failures.length) {
  console.error(`dist check: ${failures.length} failures\n${failures.map((f) => `  ${f}`).join("\n")}`);
  process.exit(1);
}
console.log(`dist check: ${sisterLinksChecked} sister site links, each in a saved sitemap`);
console.log(`dist check: ${pages} pages, ${locs.length} sitemap URLs, all passed`);
