/**
 * Refresh the saved sister sitemaps under data/ecosystem/.
 *
 * One GET per sitemap file on the estate's own domains: the site's sitemap or
 * sitemap index, then each child sitemap the index names on the same origin.
 * Nothing else is requested. Each file fetched is recorded with its URL, the
 * access time, the HTTP status, its sha256 and the number of page addresses in
 * it. A site whose sitemap cannot be read keeps its previous addresses and
 * date, with the error recorded, so the freshness test in
 * tests/ecosystem.test.ts names it instead of the build linking from a guess.
 *
 * Usage: node scripts/refresh-ecosystem.mjs [key ...]
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** The snapshot key, the origin and the sitemap entry points tried in order. */
export const ECOSYSTEM_SITES = [
  { key: "ukcouncils", origin: "https://ukcouncils.co.uk", sitemaps: ["/sitemap.xml"] },
  { key: "ukplaces", origin: "https://ukplaces.co.uk", sitemaps: ["/sitemap.xml"] },
  { key: "ukelections", origin: "https://ukelections.co.uk", sitemaps: ["/sitemap.xml"] },
  { key: "ukdemographics", origin: "https://ukdemographics.co.uk", sitemaps: ["/sitemap.xml"] },
  { key: "ukfoodhygiene", origin: "https://ukfoodhygiene.co.uk", sitemaps: ["/sitemap-index.xml", "/sitemap.xml"] },
  { key: "schoolholidays", origin: "https://ukschoolholidaydates.co.uk", sitemaps: ["/sitemap.xml", "/sitemap-index.xml"] },
  { key: "aidoge", origin: "https://aidoge.co.uk", sitemaps: ["/sitemap.xml"] },
  { key: "asylumstats", origin: "https://asylumstats.co.uk", sitemaps: ["/sitemap.xml"] },
];

const UA = "ukcounciltax-ecosystem-snapshot/1.0 (+https://ukcounciltax.co.uk/about/)";
const locs = (xml, tag) => [...xml.matchAll(new RegExp(`<${tag}>[\\s\\S]*?<\\/${tag}>`, "g"))]
  .map((m) => /<loc>\s*([^<]+?)\s*<\/loc>/.exec(m[0])?.[1])
  .filter(Boolean)
  .map((u) => u.replace(/&amp;/g, "&"));

async function get(url) {
  const accessed = new Date().toISOString();
  const res = await fetch(url, { headers: { "user-agent": UA, accept: "application/xml,text/xml" }, redirect: "follow" });
  const body = Buffer.from(await res.arrayBuffer());
  return { url, finalUrl: res.url, accessed, status: res.status, sha256: createHash("sha256").update(body).digest("hex"), text: body.toString("utf8") };
}

async function snapshot(site) {
  const files = [];
  const urls = new Set();
  let entry = null;
  for (const path of site.sitemaps) {
    const r = await get(site.origin + path);
    files.push({ url: r.url, accessed: r.accessed, status: r.status, sha256: r.sha256, urls: 0 });
    if (r.status === 200 && /<(urlset|sitemapindex)\b/.test(r.text)) { entry = r; break; }
  }
  if (!entry) return { files, error: `No readable sitemap at ${site.sitemaps.join(" or ")}` };
  const queue = [entry];
  while (queue.length) {
    const r = queue.shift();
    const record = files.find((f) => f.url === r.url && f.sha256 === r.sha256) ?? files[files.push({ url: r.url, accessed: r.accessed, status: r.status, sha256: r.sha256, urls: 0 }) - 1];
    if (r.status !== 200) return { files, error: `HTTP ${r.status} for ${r.url}` };
    const pages = locs(r.text, "url");
    record.urls = pages.length;
    for (const u of pages) if (new URL(u).origin === site.origin) urls.add(u);
    for (const child of locs(r.text, "sitemap")) {
      if (new URL(child).origin !== site.origin) continue;
      if (files.some((f) => f.url === child)) continue;
      queue.push(await get(child));
    }
  }
  return { files, urls: [...urls].sort() };
}

const wanted = process.argv.slice(2);
const summary = [];
for (const site of ECOSYSTEM_SITES.filter((s) => !wanted.length || wanted.includes(s.key))) {
  const path = join(process.cwd(), "data/ecosystem", `${site.key}-sitemap.json`);
  const before = existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : { urls: [] };
  const result = await snapshot(site);
  const out = result.error
    ? { origin: site.origin, checked: before.checked ?? null, urls: before.urls ?? [], error: result.error, attempted: result.files[0]?.accessed.slice(0, 10), files: result.files }
    : { origin: site.origin, checked: result.files[0].accessed.slice(0, 10), urls: result.urls, files: result.files };
  writeFileSync(path, JSON.stringify(out, null, 1) + "\n");
  summary.push(`${site.key}: ${before.checked ?? "none"} ${before.urls?.length ?? 0} -> ${out.checked} ${out.urls.length}${result.error ? ` (${result.error})` : ""}; ${result.files.length} file(s)`);
}
console.log(summary.join("\n"));
