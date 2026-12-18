import { describe, expect, it } from "vitest";
import { headerProblems } from "../src/vendor/estate-kit/dist/src/header/index.js";
import { APPROVED_WORDS, HEADER_CONFIG, headerLinks } from "../src/lib/site-frame";
import { NAV_DIRECT, NAV_FOOT, NAV_GROUPS, SITE_TAGLINE, headerHrefs } from "../src/lib/site";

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

  it("uses the site's descriptions, or words Tom approved on 18 December 2026", () => {
    const site = new Map([...NAV_DIRECT, ...NAV_GROUPS.flatMap((g) => g.items)].map((i) => [i.href, i.desc]));
    const approved = APPROVED_WORDS.join("\n");
    for (const link of headerLinks()) {
      if (link.description !== site.get(link.href)) expect(approved, link.href).toContain(`"${link.description}"`);
    }
    for (const section of HEADER_CONFIG.sections) expect(approved).toContain(`"${section.description}"`);
    expect(approved).toContain(`"${HEADER_CONFIG.door.label}"`);
  });

  it("carries the site's own tagline at the menu foot (decision of 18 December 2026)", () => {
    expect(HEADER_CONFIG.tagline).toBe(SITE_TAGLINE);
  });

  it("links /councils/ once, as All councils at the menu foot, not again in Compare and explore", () => {
    expect(HEADER_CONFIG.door.browse).toEqual({ href: NAV_FOOT.href, label: NAV_FOOT.label });
    expect(headerLinks().map((l) => l.href)).not.toContain("/councils/");
    expect(headerLinks().map((l) => l.label)).not.toContain("Every council");
  });

  it("sends no postcode: the door is mode none and points to the site's postcode page", () => {
    expect(HEADER_CONFIG.door.postcode).toEqual({ mode: "none", tool: { href: "/your-area/", label: "Find your council by postcode" } });
    expect(HEADER_CONFIG.door.browse.href).toBe("/councils/");
    expect(HEADER_CONFIG.more?.label).toBe("More");
  });
});
