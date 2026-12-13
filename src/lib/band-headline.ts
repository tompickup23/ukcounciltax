/**
 * Helpers for the band page headline block, ported from UK Councils
 * (src/lib/council-tax.ts at origin/main, bandMeaning and bandExtremes) and
 * copied, not imported. What a band is comes from the ratio note MHCLG
 * publishes with the band table, as held in the data file; the lowest and
 * highest charges are published figures for named councils already listed in
 * the page's tables. Nothing here averages, interpolates or fills a gap.
 */
import { BANDS, CURRENT_YEAR, loadYear, type Band, type Year } from "./council-tax";

const NINTHS: Record<string, string> = {
  "6/9": "six ninths",
  "7/9": "seven ninths",
  "8/9": "eight ninths",
  "11/9": "eleven ninths",
  "13/9": "thirteen ninths",
  "15/9": "fifteen ninths",
  "18/9": "eighteen ninths",
};

/** The ratio of each band to Band D, read from the band table's own ratio note. */
export function bandRatios(year: Year = CURRENT_YEAR, root = process.cwd()): Record<Band, string> {
  const notes = loadYear(year, root).source.bandTableNotes;
  const note = notes.find((n) => /ratios of other bands to Band D/i.test(n.text));
  if (!note) throw new Error(`No band ratio note held with the ${year} band table.`);
  const ratios = { D: "9/9" } as Record<Band, string>;
  for (const [, band, ratio] of note.text.matchAll(/\b([A-H]) (\d+\/9)\b/g)) ratios[band as Band] = ratio;
  for (const band of BANDS) {
    if (!ratios[band]) throw new Error(`The ${year} band ratio note gives no ratio for Band ${band}.`);
  }
  return ratios;
}

/** One sentence saying what a band is, from the band table's ratio note. */
export function bandMeaning(band: Band, year: Year = CURRENT_YEAR, root = process.cwd()): string {
  const ratios = bandRatios(year, root);
  if (band === "D") {
    return "Band D is the reference band. In the same area every other band is a fixed ratio of Band D, from six ninths for Band A to eighteen ninths for Band H, as MHCLG notes with the band table.";
  }
  const words = NINTHS[ratios[band]];
  if (!words) throw new Error(`Unexpected ratio ${ratios[band]} for Band ${band}.`);
  return `Band ${band} is charged at ${words} (${ratios[band]}) of Band D in the same area, the ratio MHCLG notes with the band table.`;
}

export interface BandRow {
  name: string;
  pounds: number | null | undefined;
}

/**
 * The lowest and highest published charges for one band among the rows the
 * page lists. Both are published figures for named councils, not an average.
 */
export function bandExtremes(rows: readonly BandRow[]): { lowest: { name: string; pounds: number }; highest: { name: string; pounds: number } } {
  const held = rows.filter((r): r is { name: string; pounds: number } => typeof r.pounds === "number" && Number.isFinite(r.pounds) && r.pounds > 0);
  if (held.length === 0) throw new Error("No published charges for this band.");
  let lowest = held[0]!;
  let highest = held[0]!;
  for (const row of held) {
    if (row.pounds < lowest.pounds) lowest = row;
    if (row.pounds > highest.pounds) highest = row;
  }
  return { lowest, highest };
}
