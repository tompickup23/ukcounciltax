/**
 * Build gate for the saved sister sitemaps under data/ecosystem/. The build
 * stops when any snapshot is older than MAX_SNAPSHOT_AGE_DAYS, has no date, or
 * carries a fetch error, so sister links are never rendered from a stale list.
 * Refresh with `node scripts/refresh-ecosystem.mjs`.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export const MAX_SNAPSHOT_AGE_DAYS = 90;

/** Problems with the snapshots in `dir` on the day `today` (YYYY-MM-DD). */
export function snapshotProblems(dir = join(process.cwd(), "data/ecosystem"), today = new Date().toISOString().slice(0, 10)) {
  const problems = [];
  const files = readdirSync(dir).filter((f) => f.endsWith("-sitemap.json")).sort();
  if (!files.length) problems.push(`No sitemap snapshots in ${dir}`);
  for (const file of files) {
    const snap = JSON.parse(readFileSync(join(dir, file), "utf8"));
    if (snap.error) problems.push(`${file}: last refresh failed (${snap.error})`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(snap.checked ?? "")) { problems.push(`${file}: no checked date`); continue; }
    const age = Math.round((Date.parse(today) - Date.parse(snap.checked)) / 86_400_000);
    if (age > MAX_SNAPSHOT_AGE_DAYS) problems.push(`${file}: checked ${snap.checked}, ${age} days ago, over the ${MAX_SNAPSHOT_AGE_DAYS} day limit`);
    if (!Array.isArray(snap.urls) || !snap.urls.length) problems.push(`${file}: no addresses`);
  }
  return problems;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const problems = snapshotProblems();
  if (problems.length) {
    console.error(`Sister sitemap snapshots need a refresh (node scripts/refresh-ecosystem.mjs):\n${problems.join("\n")}`);
    process.exit(1);
  }
  console.log(`Sister sitemap snapshots: all within ${MAX_SNAPSHOT_AGE_DAYS} days.`);
}
