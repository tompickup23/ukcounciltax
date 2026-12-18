import { describe, expect, it } from "vitest";
import { placings, scopePlacings, rankText } from "../src/vendor/estate-kit/dist/src/league/index.js";
import { classLeague, classLeaguePages, classScopes, nearPath } from "../src/lib/league-data";
import { CURRENT_YEAR, loadYear } from "../src/lib/council-tax";
import { rankingClasses, rankingPage } from "../src/lib/ranking-page";

/**
 * Tom's brief of 17 December 2026: the ranks the league part prints must equal the site's
 * published ranks row for row. The site ranks by standard competition ranking (equal figures
 * share a position, the next is skipped), as the part does, so every row must agree on both
 * measures; a row where they differ would be listed and the table left unranked.
 */
describe("the ranked Band D leagues", () => {
  for (const cls of rankingClasses) {
    it(`${cls.slug}: every rank on every measure equals the site's published position`, () => {
      const data = classLeague(cls)!;
      const page = rankingPage(loadYear(CURRENT_YEAR), cls);
      const differ: string[] = [];
      const own = placings(data, data.rows, "own");
      const area = page.county ? null : placings(data, data.rows, "area");
      for (const row of page.rows!) {
        const id = row.slug ?? row.gss;
        const o = own.get(id)!;
        if (o.rank !== row.ownPosition || (o.level > 0) !== row.ownTied) differ.push(`${row.name} own: site ${row.ownPosition}${row.ownTied ? "=" : ""}, part ${rankText(o)}`);
        if (area) {
          const a = area.get(id)!;
          if (a.rank !== row.areaPosition || (a.level > 0) !== row.areaTied) differ.push(`${row.name} area: site ${row.areaPosition}${row.areaTied ? "=" : ""}, part ${rankText(a)}`);
        }
      }
      expect(differ).toEqual([]);
      expect(data.rows).toHaveLength(page.rows!.length);
    });

    it(`${cls.slug}: the figures are the published figures, unchanged`, () => {
      const data = classLeague(cls)!;
      const page = rankingPage(loadYear(CURRENT_YEAR), cls);
      const byId = new Map(data.rows.map((r) => [r.id, r]));
      for (const row of page.rows!) {
        expect(byId.get(row.slug ?? row.gss)!.cells.own).toBe(row.own);
        if (!page.county) expect(byId.get(row.slug ?? row.gss)!.cells.area).toBe(row.area);
      }
    });

    it(`${cls.slug}: either side keeps each council's rank in its whole type`, () => {
      const league = classLeaguePages(cls)!;
      const whole = placings(league.data, league.data.rows, league.data.rankBy);
      for (const page of league.pages.filter((p) => p.scope.kind === "near")) {
        const near = scopePlacings(league.data, page.scope);
        for (const [id, pl] of near) expect(pl.rank, `${page.path} ${id}`).toBe(whole.get(id)!.rank);
      }
    });
  }

  it("declares region scopes only for billing types outside London, and either side for every type", () => {
    expect(rankingClasses.map((cls) => classScopes(cls).map((d) => d.kind).join(","))).toEqual([
      "all,group,near", "all,group,near", "all,group,near", "all,near", "all,near",
    ]);
  });

  it("links each county council's name to its own either side page, where the kit puts it", () => {
    const county = rankingClasses.find((cls) => cls.slug === "county-councils")!;
    const data = classLeague(county)!;
    for (const row of data.rows) expect(row.href, row.name).toBe(nearPath(county, row.id));
  });

  it("gives every ranked council an either side page", () => {
    for (const cls of rankingClasses) for (const row of classLeague(cls)!.rows) expect(nearPath(cls, row.id), `${cls.slug} ${row.name}`).toMatch(/\/near\/[a-z0-9-]+\/$/);
  });

  it("turns the bottom image off", () => {
    for (const cls of rankingClasses) for (const page of classLeaguePages(cls)!.pages) expect(page.images.filter((i) => i.card.template === "bottom")).toEqual([]);
  });
});
