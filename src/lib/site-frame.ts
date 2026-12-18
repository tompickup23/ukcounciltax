/**
 * The page frame's data: the site header and the family footer options, from
 * data/frame/ukcounciltax.json (the site's own copy of the Estate Kit's
 * examples/frame/ukcounciltax.json, kit 0.9.0, 17 December 2026).
 *
 * The file's year paths are written for one edition (the current one when it was copied). They are checked here against the
 * edition src/lib/council-tax.ts computes, so a new edition fails the build until the file is updated,
 * rather than linking last year's page.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { HeaderConfig } from "../vendor/estate-kit/dist/src/header/index.js";

import { CURRENT_YEAR, NEXT_YEAR, NEXT_YEAR_PATH, increasesYearPath, yearLabel } from "./council-tax";

const frame = JSON.parse(readFileSync(join(process.cwd(), "data", "frame", "ukcounciltax.json"), "utf8"));

export const HEADER_CONFIG = frame.header as HeaderConfig;
export const FOOTER_OPTIONS = frame.footer as { variant: "full" | "compact" | "line"; sign: "name" | "position" | "none" };
/** Menu words that are the kit example's, not the site's table's: approved by Tom on 18 December 2026. */
export const APPROVED_WORDS: readonly string[] = frame.approvedWords;

/** Every header link, direct and in sections. */
export const headerLinks = () => [...HEADER_CONFIG.links, ...HEADER_CONFIG.sections.flatMap((s) => s.links)];

function editionProblems(): string[] {
  const hrefs = new Set(headerLinks().map((l) => l.href));
  const labels = new Set(headerLinks().map((l) => l.label));
  const out: string[] = [];
  if (!hrefs.has(NEXT_YEAR_PATH)) out.push(`the header has no link to ${NEXT_YEAR_PATH}`);
  if (!labels.has(`Council tax ${yearLabel(NEXT_YEAR)}`)) out.push(`the header has no "Council tax ${yearLabel(NEXT_YEAR)}"`);
  if (!hrefs.has(increasesYearPath(CURRENT_YEAR))) out.push(`the header has no link to ${increasesYearPath(CURRENT_YEAR)}`);
  if (!labels.has(`Rises ${yearLabel(CURRENT_YEAR)}`)) out.push(`the header has no "Rises ${yearLabel(CURRENT_YEAR)}"`);
  return out;
}
const problems = editionProblems();
if (problems.length) throw new Error(`data/frame/ukcounciltax.json is for another edition:\n  ${problems.join("\n  ")}`);
