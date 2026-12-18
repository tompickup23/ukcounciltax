import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { classLeaguePages, leagueBlockOptions } from "../src/lib/league-data";
import { rankingClasses } from "../src/lib/ranking-page";
import { leaguePageHtml as leagueBlockHtml, rangeOf } from "../src/vendor/estate-kit/dist/src/league/index.js";

/**
 * The league tables' reader text (manager's review of PR 127, 17 December 2026): every date in
 * the house form ("20 March 2025", never "2025-03-20"); each image link under the table with a
 * label of its own; and each Band D measure drawn as a dot on the whole type's scale, not as a
 * bar from zero, with every figure inside that scale.
 */
const ISO = /\b\d{4}-\d{2}-\d{2}\b/;

/**
 * What a reader sees or hears: text between tags and accessible names, never addresses, data
 * attributes or the script's own data (an image address carries its edition date by design).
 * A plain parse, since a DOM per page of the 164 row tables runs a worker out of memory.
 */
export function readerText(html: string): string {
  const body = html.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, " ");
  const said = [...body.matchAll(/\s(?:aria-label|title|alt)="([^"]*)"/g)].map((m) => m[1]);
  return `${body.replace(/<[^>]+>/g, " ")} ${said.join(" ")}`;
}

/** The labels of the image links under a table. */
function imageLabels(html: string): string[] {
  const p = /<p class="ek-lt-imgs">([\s\S]*?)<\/p>/.exec(html)?.[1] ?? "";
  return [...p.matchAll(/<a [^>]*>([^<]*)<\/a>/g)].map((m) => m[1]);
}

describe("the ranked Band D leagues, reader text", () => {
  for (const cls of rankingClasses) {
    const league = classLeaguePages(cls)!;
    it(`${cls.slug}: no ISO date and no doubled full stop in the text of any page`, () => {
      const bad: string[] = [];
      for (const page of league.pages) {
        const text = readerText(leagueBlockHtml(league.data, page, { cut: 10 }));
        const m = text.match(ISO);
        if (m) bad.push(`${page.path}: ${m[0]}`);
        // A note that ends in its own full stop must not gain a second one when notes are joined.
        const dots = /\S\.\.(?!\.)/.exec(text);
        if (dots) bad.push(`${page.path}: doubled full stop near "${text.slice(Math.max(0, dots.index - 30), dots.index + 3)}"`);
      }
      expect(bad).toEqual([]);
    });

    it(`${cls.slug}: image links under each table have labels of their own`, () => {
      const bad: string[] = [];
      for (const page of league.pages) {
        const labels = imageLabels(leagueBlockHtml(league.data, page));
        if (new Set(labels).size !== labels.length) bad.push(`${page.path}: ${labels.join("; ")}`);
        if (page.scope.kind === "near" && labels.length !== 3) bad.push(`${page.path}: ${labels.length} image links, expected 3`);
      }
      expect(bad).toEqual([]);
    });

    it(`${cls.slug}: each share image draws its description whole, and a first ten label counts the places drawn`, () => {
      const unx = (t: string) => t.replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");
      const bad: string[] = [];
      for (const page of league.pages) {
        const labels = imageLabels(leagueBlockHtml(league.data, page));
        for (const im of page.images) {
          const lines = [...im.card.svg.matchAll(/<text[^>]*class="[^"]*ek-line[^"]*"[^>]*>([^<]*)<\/text>/g)].map((m) => unx(m[1]));
          const drawn = lines.join(" ").replace(/\s+/g, " ");
          const owed = league.data.columns.filter((c) => c.kind === "money").map((c) => c.cardCounts ?? c.counts);
          if (im.card.template !== "stat" && !owed.some((c) => drawn.endsWith(c))) bad.push(`${im.href}: description cut, "${drawn.slice(-60)}"`);
          if (im.card.dropped.length) bad.push(`${im.href}: the kit left out "${im.card.dropped.join(" ")}"`);
          if (im.card.template === "top" && im.card.theme === "dark") {
            // The kit's count of places drawn, against the image's own heading ("First 9 of 164").
            const n = im.card.places;
            const head = /First (\d+|[a-z]+) of /.exec(im.card.svg)?.[1];
            const words = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
            if (head === undefined || (/^\d+$/.test(head) ? Number(head) : words.indexOf(head)) !== n) bad.push(`${im.href}: heading "${head}", card.places ${n}`);
            if (!labels.some((l) => l.startsWith(`First ${n} ${league.data.unit.many},`))) bad.push(`${im.href}: draws ${n}, labels ${labels.join("; ")}`);
          }
        }
      }
      expect(bad).toEqual([]);
    });

    it(`${cls.slug}: the table's scroll region has a name of its own (axe landmark-unique)`, () => {
      const html = leagueBlockHtml(league.data, league.pages[0]);
      const region = /class="ek-lt-scroll" role="region" ([^>]*)>/.exec(html)?.[1] ?? "";
      expect(region).not.toContain("aria-labelledby");
      expect(region).toContain(`aria-label="${league.pages[0].title.replace(/&/g, "&amp;")}, the table"`);
    });

    it(`${cls.slug}: each Band D measure is a dot on the whole type's scale, not a bar from zero`, () => {
      for (const col of league.data.columns.filter((c) => c.kind === "money")) {
        const vals = league.data.rows.map((r) => r.cells[col.key]).filter((v): v is number => typeof v === "number");
        expect(col.range).toBe("league");
        // The kit's scale for the whole league holds every figure of the type.
        const range = rangeOf(col, league.data.rows)!;
        expect(range.from).toBeLessThanOrEqual(Math.min(...vals));
        expect(range.to).toBeGreaterThanOrEqual(Math.max(...vals));
      }
      const html = leagueBlockHtml(league.data, league.pages[0]);
      expect(html).toContain("ek-lt-dot");
      expect(html).not.toMatch(/<svg class="ek-lt-bar" [^>]*><rect/);
    });
  }
});

/**
 * One H1 per league page (decision of 18 December 2026). A type page's H1 is the site's desk
 * band and the league head's title is an H2. A region or either side page has no H1 of its own:
 * the league head's scope title is the one H1, and the head joins the header band. The built
 * pages are held to the same in scripts/check-dist.mjs.
 */
const SCOPE_PAGE = join(process.cwd(), "src", "pages", "council-tax", "ranked", "[class]", "[kind]", "[value].astro");
const TYPE_PAGE = join(process.cwd(), "src", "pages", "council-tax", "ranked", "[class].astro");
const h1s = (html: string) => [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => m[1].replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#39;/g, "'").trim());

describe("the ranked Band D leagues, one H1 per page", () => {
  it("the scope page template writes no H1 of its own and draws the league as the page title", () => {
    const src = readFileSync(SCOPE_PAGE, "utf8");
    expect(src).not.toMatch(/<h1\b/);
    expect(src).toMatch(/<LeagueBlock\b[^>]*\bpageTitle\b/);
    // The league block opens the page: nothing drawn between the layout and the head.
    expect(src.slice(src.indexOf("<BaseLayout")).replace(/\{\/\*[\s\S]*?\*\/\}/g, "")).toMatch(/^<BaseLayout\b[^>]*>\s*<LeagueBlock\b/);
  });

  it("the type page keeps its desk band H1, and its league head is an H2", () => {
    const src = readFileSync(TYPE_PAGE, "utf8");
    expect(src).toMatch(/<DeskBand\b[^>]*level=\{1\}/);
    expect(src).not.toMatch(/<LeagueBlock\b[^>]*\bpageTitle\b/);
  });

  for (const cls of rankingClasses) {
    const league = classLeaguePages(cls)!;
    it(`${cls.slug}: every scope page's league head is its one H1, names its scope, and joins the header band`, () => {
      const bad: string[] = [];
      for (const page of league.pages) {
        const scoped = page.scope.kind !== "all";
        const html = leagueBlockHtml(league.data, page, leagueBlockOptions({ pageTitle: scoped }));
        const h = h1s(html);
        if (!scoped) {
          if (h.length) bad.push(`${page.path}: the type page's league head is an H1`);
          if (/data-ek-under-band/.test(html)) bad.push(`${page.path}: the type page's league joins the band`);
          continue;
        }
        if (h.length !== 1) { bad.push(`${page.path}: ${h.length} H1s`); continue; }
        if (h[0] !== page.title) bad.push(`${page.path}: H1 "${h[0]}" is not the page title "${page.title}"`);
        const name = (page.scope as { name: string }).name;
        if (!h[0].includes(name)) bad.push(`${page.path}: H1 "${h[0]}" does not name ${name}`);
        if (page.scope.kind === "near" && !h[0].includes(`either side of ${name}`)) bad.push(`${page.path}: H1 "${h[0]}" does not say either side`);
        if (!/<section class="ek-lt"[^>]* data-ek-under-band/.test(html)) bad.push(`${page.path}: the head does not join the band`);
        if (/class="ek-lt-brand"/.test(html)) bad.push(`${page.path}: a second site mark under the band`);
      }
      expect(bad).toEqual([]);
    });
  }
});
