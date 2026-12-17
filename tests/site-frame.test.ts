import { describe, expect, it } from "vitest";
import { headerProblems } from "../src/vendor/estate-kit/dist/src/header/index.js";
import { HEADER_CONFIG, PROPOSED_WORDS, headerLinks } from "../src/lib/site-frame";
import { NAV_DIRECT, NAV_GROUPS, headerHrefs } from "../src/lib/site";

/**
 * The page frame file (data/frame/ukcounciltax.json, the kit's example copied into the site)
 * against the site's own navigation table in src/lib/site.ts, which llms.txt and the W5 gates
 * still read. Kit 0.9.0, 17 December 2026.
 */
describe("the page frame", () => {
  it("passes the kit's own header rules", () => {
    expect(headerProblems(HEADER_CONFIG)).toEqual([]);
  });

  it("holds every header destination the site's table holds, and no other", () => {
    const frame = new Set(["/", HEADER_CONFIG.door.browse.href, ...headerLinks().map((l) => l.href)]);
    expect([...frame].sort()).toEqual([...headerHrefs()].sort());
  });

  it("keeps the site's own labels, in the site's order", () => {
    const site = [...NAV_DIRECT, ...NAV_GROUPS.flatMap((g) => g.items)].map((i) => [i.href, i.label]);
    expect(headerLinks().map((l) => [l.href, l.label])).toEqual(site);
    expect(HEADER_CONFIG.sections.map((s) => s.label)).toEqual(NAV_GROUPS.map((g) => g.label));
  });

  it("uses the site's descriptions, or words listed as proposed for Tom", () => {
    const site = new Map([...NAV_DIRECT, ...NAV_GROUPS.flatMap((g) => g.items)].map((i) => [i.href, i.desc]));
    const proposed = PROPOSED_WORDS.join("\n");
    for (const link of headerLinks()) {
      if (link.description !== site.get(link.href)) expect(proposed, link.href).toContain(`"${link.description}"`);
    }
    for (const section of HEADER_CONFIG.sections) expect(proposed).toContain(`"${section.description}"`);
    expect(proposed).toContain(`"${HEADER_CONFIG.tagline}"`);
    expect(proposed).toContain(`"${HEADER_CONFIG.door.label}"`);
  });

  it("sends no postcode: the door is mode none and points to the site's postcode page", () => {
    expect(HEADER_CONFIG.door.postcode).toEqual({ mode: "none", tool: { href: "/your-area/", label: "Find your council by postcode" } });
    expect(HEADER_CONFIG.door.browse.href).toBe("/councils/");
    expect(HEADER_CONFIG.more?.label).toBe("More");
  });
});
