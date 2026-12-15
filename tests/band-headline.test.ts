import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BANDS, CURRENT_YEAR, loadYear, tenInstalments, twelveInstalments } from "../src/lib/council-tax";
import { bandExtremes, bandMeaning, bandRatios } from "../src/lib/band-headline";

describe("band headline helpers", () => {
  it("reads every band's ratio to Band D from the band table's own note", () => {
    expect(bandRatios()).toEqual({ A: "6/9", B: "7/9", C: "8/9", D: "9/9", E: "11/9", F: "13/9", G: "15/9", H: "18/9" });
  });

  it("states what each band is from that note", () => {
    expect(bandMeaning("D")).toContain("reference band");
    expect(bandMeaning("A")).toContain("six ninths (6/9) of Band D");
    expect(bandMeaning("E")).toContain("eleven ninths (11/9) of Band D");
    expect(bandMeaning("H")).toContain("eighteen ninths (18/9) of Band D");
  });

  it("fails rather than guessing when the ratio note is missing", () => {
    expect(() => bandRatios(CURRENT_YEAR, "/nonexistent")).toThrow();
  });

  it("picks the lowest and highest published charges and skips gaps", () => {
    const { lowest, highest } = bandExtremes([
      { name: "One", pounds: 1500.5 },
      { name: "Two", pounds: null },
      { name: "Three", pounds: 0 },
      { name: "Four", pounds: 2100 },
      { name: "Five", pounds: 1800 },
    ]);
    expect(lowest).toEqual({ name: "One", pounds: 1500.5 });
    expect(highest).toEqual({ name: "Four", pounds: 2100 });
    expect(() => bandExtremes([{ name: "None", pounds: undefined }])).toThrow();
  });

  it("divides the held England Band D average by ten and twelve to the penny", () => {
    const annual = loadYear(CURRENT_YEAR).england.areaBandD?.england.pounds;
    expect(typeof annual).toBe("number");
    if (typeof annual !== "number") return;
    expect(tenInstalments(annual)).toBe(Number((annual / 10).toFixed(2)));
    expect(twelveInstalments(annual)).toBe(Number((annual / 12).toFixed(2)));
  });
});

describe("band headline wiring", () => {
  const page = readFileSync("src/pages/council-tax/[slug].astro", "utf-8");
  const block = readFileSync("src/components/BandHeadline.astro", "utf-8");

  it("passes an average for Band D only, from the area Band D table", () => {
    expect(page).toMatch(/props\.band === "D" && typeof area\?\.england\.pounds === "number"/);
    expect(page).toMatch(/tableName\(area\.table\)/);
    expect(BANDS.filter((b) => b !== "D")).toHaveLength(7);
  });

  it("names no table as a literal and links the GOV.UK band checker", () => {
    expect(block).not.toMatch(/Table \d/);
    expect(block).toMatch(/OFFICIAL_BAND_CHECK/);
    expect(block).toMatch(/data-band-average-absent/);
  });

  it("keeps the band layout out of the shared route file, so region pages keep their markup", () => {
    expect(page).not.toMatch(/<style/);
  });
});
