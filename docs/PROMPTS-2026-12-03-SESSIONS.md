# Prompts | Sessions after Tier 2 part two | 3 December 2026

Written in Claude Code on 3 December 2026 at Tom's request ("plan a few sessions ahead so I can just run them in codex"). These are the Codex sessions of the queue in `docs/PLAN-CURRENT.md` section 4, as revised on 3 December (that revision is commit `94f744e` on branch `feat/tier2-sweep-b` and reaches main with Tier 2 part two). Nothing here authorises a merge, tag or deployment.

## How to run them

Each prompt is pasted whole into a new Codex chat, started from the repository's project in the Codex app where possible. Each starts with a gate. A session whose gate is not met posts nothing, changes nothing and says which part of the gate failed.

| Order | Session | Run when | Repositories |
|---|---|---|---|
| 1 | Tier 2 part two | Running since 3 December | ukcounciltax |
| 2 | Dependency pull requests 115 to 118 | Not a Codex session: Claude, when no release is running | ukcounciltax |
| 3 | Band D page | The Tier 2 part two pull request is merged | ukcounciltax |
| 4a | Registry refresh | UK Places PRs 57 and 58 are merged and UK Places is deployed | ukcouncils, ukcounciltax |
| 4b | Shepway slug, stage one | 4a is merged on both sites | ukplaces |
| 4c | Shepway slug, stage two | 4b is merged and UK Places is deployed | ukcouncils, ukcounciltax |
| 6 | Help and position pass | Session 3 is merged and Tom has said yes to decision I1 | ukcounciltax |
| 7 | February refresh | 1 to 5 February 2027 | ukplaces, ukcouncils, ukcounciltax |
| 5 | Kit link generator | Kit PR 36 is merged and tagged; decisions A1 and T1 are taken | ukcounciltax |

Sessions 3 and 6 are page sessions on UK Council Tax and never run together. 4a, 4b and 4c edit the registry and never run beside each other or beside session 7. Session 5 can run beside a page session: it touches no template.

Session 1's prompt was given to Tom in chat on 3 December and is not repeated here; its worktree is `/Users/tompickup/wt/uct-tier2-b`.

## Standing block

Every prompt below tells the session to read this block first. It is not pasted separately.

```text
Rules for every session. The session rules in section 8 of ~/.codex/AGENTS.md apply: work by absolute path, resume and never restart, never stop to ask, checkpoint to GitHub, finish with a Handoff comment. Read the repository's CLAUDE.md and docs/STATE.md first.

Worktrees. Work only in the worktree the prompt names, under /Users/tompickup/wt/. If it exists, run git status and git log there and continue. If it does not, run git fetch in the main checkout and create it with git worktree add from origin/main on the branch the prompt names. Never work in a main checkout. Never reset, rebase or force push. If main moves, merge origin/main in. Before writing, run gh pr list and do not edit a file an open pull request edits; if you must, record it under "Questions and defaults taken" and leave that file alone.

UK Council Tax local traps. Copy all of /Users/tompickup/ukcounciltax/data/raw/ into the worktree before any build or test. This Mac has 8 GB of memory: take the build lock with mkdir /Users/tompickup/wt/.uct-build.lock before a full build and remove it after; if the lock exists, wait and retry, never delete it. Build before npm test, because a stale dist fails the towns, rankings and c1b tests. Run npm test with --maxWorkers=2. Leave the browser and actual CSP suites to the hosted checks. Use astro dev for layout work and a full build only for the gates.

Writing and data. British English. No em dash, en dash or spaced hyphen anywhere a reader sees, including JSON, scripts and pull request text. No individual is named. Every amount has a nearby source or a calculation explanation. No figure is estimated, carried forward or derived to fill a gap; unknown is not zero. The registry reorganisation field stays held and unrendered. data/registry/councils.json is never edited by hand. Stage named paths only, never git add -A. Never bypass the pre-commit hook. Never print a secret.

Pull requests. After your first commit, push and open a draft pull request. Write the body to a file and run npm run check:pr-body on it before opening (UK Council Tax and UK Councils both have the command). Edit the description once only, at the end: every edit starts a hosted run. Use comments headed Progress after each step.

UK Council Tax gates, once, on the final head, reported in the body: npm test, npm run check, BUILD_OG=1 npm run build, npm run test:dist, npm run test:text; node scripts/diff-numbers.mjs against a clean build of origin/main, with "## Pages allowed to differ" as a fenced block of dist paths (not URLs) and one sentence on what differs; "## Pages to capture" as a fenced block naming this session's pages plus the eight in docs/design/reference-pages.txt, captured at 390 and 1440, dark first then light; no horizontal overflow at 375 px. Other repositories: the commands their CLAUDE.md names.

Documents. In docs/STATE.md change only the Live, Open and Next lines and keep every other line. In docs/PLAN-CURRENT.md change only the row for this session. Do not rewrite either file.

Defaults. Where a choice arises, do less: leave the page or file as it is and record the question in a comment headed "Questions and defaults taken". A failing check outside your files is recorded with its evidence, not fixed and not a stop.

Done when the hosted checks pass on the final head and a Handoff comment gives the head commit, each check and its result, and what waits on Tom. Do not mark the pull request ready, merge, tag or deploy.
```

## Session 3: the Band D page

```text
Band pages on UK Council Tax: the headline block and the page height. Read the standing block first: git -C /Users/tompickup/ukcounciltax show origin/main:docs/PROMPTS-2026-12-03-SESSIONS.md, or origin/docs/prompts-2026-12-03 if it is not on main yet. Follow it throughout.

Gate. The Tier 2 part two pull request (branch feat/tier2-sweep-b) is merged into origin/main of tompickup23/ukcounciltax. If it is not, stop.

Where. Worktree /Users/tompickup/wt/uct-band-headline, branch feat/band-headline.

Read first: docs/PLAN-CURRENT.md section 4 (session 3) and section 7; the merged diffs of PR 111 (W9) and PR 114 (Tier 2 part one); the band page template under src/pages and src/components/BandSelector.astro; and, in /Users/tompickup/ukcouncils at origin/main, src/components/BandHeadline.astro with the page that uses it and its tests. UK Councils built this block; port it, do not import it. Components are copied between repositories, never imported.

Goal, two parts, one pull request.
1. A headline block above the tables on each of the eight band pages: what the band is, the England average for that band where MHCLG publishes one, the ten and twelve instalment equivalents of that published figure with the calculation stated beside them, and a link to the GOV.UK band checker. The title and description carry the monthly equivalent and one sourced figure. Use the site's own helpers (tenInstalments and its pair, formatMoney) and the F1 parts (DeskBand, RecordLine, PageSources). The source of the average goes in the page's one Sources block with a record line beside the figure. Where MHCLG publishes no average for a band, the block says so and shows no figure.
2. Page height. The Band D page was 14,725 px tall at 1440 on 20 November against the 12,000 px design threshold. Measure all eight band pages at 390 and 1440 before changing anything and post the heights in a Progress comment. Bring each under 12,000 px at 1440 by layout only: tighter table density, tables side by side where the width allows, long tables inside the DataDrawer pattern the site already uses if its content stays in the static HTML and readable without JavaScript. No table row, figure or link is removed. If a page cannot come under the threshold by those means, leave it, state the height reached and say what would be needed.

Not in scope. No new figure other than the published England average per band and its two stated instalment equivalents. No data file change unless the average is not already held, in which case stop that part and record it: a new source needs its own data session. No token, colour, typeface, header, footer or navigation change. Region pages served by the same template keep their output byte for byte unless the block is meant for them; default: band pages only.

Extra checks in the body: the eight heights before and after at 390 and 1440; the instalment figures recomputed by a script that does not use the site's helper, for all eight bands; the title and description of each band page before and after.
```

## Session 4a: registry refresh

```text
Registry refresh from UK Places on UK Councils and UK Council Tax. Read the standing block first: git -C /Users/tompickup/ukcounciltax show origin/main:docs/PROMPTS-2026-12-03-SESSIONS.md, or origin/docs/prompts-2026-12-03 if it is not on main yet. Follow it throughout.

Gate. tompickup23/ukplaces PRs 57 and 58 are both merged, and the live UK Places site serves the merged registry (compare one changed record on the live site's published index with origin/main). No pull request is open on ukcouncils or ukcounciltax that edits data/registry/. If any part fails, stop.

Where. Two pull requests, one per repository, UK Councils first. Worktrees /Users/tompickup/wt/ukc-registry-refresh and /Users/tompickup/wt/uct-registry-refresh, branch data/registry-refresh-2026-12 in each.

Read first: in ukcouncils, scripts/build-registry.mjs, data/audit/manifest.json (it pins data/registry/councils.json by sha256) and the merged diff of the last registry refresh (search merged pull requests for "registry refresh"); in ukcounciltax, src/lib/registry.ts, tests that hold the registry copy, and CLAUDE.md "Held data".

Work.
1. UK Councils: refresh data/registry/councils.json through the existing build route from the UK Places commit now on its main, never by hand. Update the manifest pin by the route the repository documents. Post the field by field diff against the previous file as a Progress comment, grouped by field. Expected: the sister keys and coverage changes UK Places PRs 57 and 58 describe. Anything else is listed and, if it would change a rendered name, county, class or link not explained by those two pull requests, that record is a stop for this part: record it and carry on with the rest only if the route allows a partial refresh; otherwise stop and hand off.
2. UK Council Tax: the same refresh, so its copy is byte identical to the UK Councils file on the UK Councils branch. State both sha256 values.
3. The reorganisation field: if the refreshed objects differ from the held ones, list the difference and change nothing about rendering. tests/reorganisation-held.test.ts and npm run test:dist must pass.
4. Each body lists the pages whose text, JSON-LD name, finder name or sister links change, as pages allowed to differ, with counts by kind of change.

Not in scope. The Shepway slug (it is its own session). Any template change. Any link to Asylum Stats or AI DOGE that is not already rendered.
```

## Session 4b: Shepway slug, stage one (UK Places)

```text
Rename the slug shepway to folkestone-and-hythe on UK Places. Decided by Tom on 16 November 2026 (ukcounciltax docs/DECISIONS-2026-11-16.md, the Shepway row). Read the standing block first: git -C /Users/tompickup/ukcounciltax show origin/main:docs/PROMPTS-2026-12-03-SESSIONS.md, or origin/docs/prompts-2026-12-03 if it is not on main yet. Follow it throughout.

Gate. The registry refresh pull requests (branch data/registry-refresh-2026-12) are merged on both ukcouncils and ukcounciltax. No open pull request on ukplaces edits the registry or scripts/place-names.mjs. If either fails, stop.

Where. tompickup23/ukplaces, worktree /Users/tompickup/wt/ukp-shepway-slug, branch fix/folkestone-and-hythe-slug. Never the main checkout ~/ukplaces.

Work. Through the same evidenced correction route as the display name (scripts/place-names.mjs and the registry build), change the slug of E07000112 from shepway to folkestone-and-hythe. Every UK Places URL that carried the old slug gets a 301 redirect to its new address by the site's existing redirect route, and the old addresses leave the sitemap. "Shepway" stays a search name, so the finder still finds the place. List the old and new URL of every page that moves. Tests: the old addresses redirect, the new ones are in the sitemap, no other record changes, and the registry export differs in the slug and the URLs built from it on one record only.

Not in scope. The sister sites: their addresses change in stage two, after this is deployed. Until then the sister keys on this record keep pointing at the addresses that exist.
```

## Session 4c: Shepway slug, stage two (UK Councils and UK Council Tax)

```text
Rename the slug shepway to folkestone-and-hythe on UK Councils and UK Council Tax. Decided by Tom on 16 November 2026. Read the standing block first: git -C /Users/tompickup/ukcounciltax show origin/main:docs/PROMPTS-2026-12-03-SESSIONS.md, or origin/docs/prompts-2026-12-03 if it is not on main yet. Follow it throughout.

Gate. The UK Places slug pull request (branch fix/folkestone-and-hythe-slug) is merged and the live UK Places site serves /folkestone-and-hythe/ addresses and redirects the old ones. If not, stop.

Where. Two pull requests, UK Councils first. Worktrees /Users/tompickup/wt/ukc-shepway-slug and /Users/tompickup/wt/uct-shepway-slug, branch fix/folkestone-and-hythe-slug in each.

Work, the same on each site.
1. Refresh data/registry/councils.json through the build route so the record for E07000112 carries the new slug. No hand edit. On UK Councils update the manifest pin. The UK Council Tax copy is byte identical to the UK Councils file.
2. Find every route built from the slug (on UK Council Tax: the council page, its budget pages, its parish precepts page, its share and chart images; list what you find, do not assume). Each old address gets a 301 in public/_redirects to its new address, the old addresses leave the sitemap, and a dist test holds that no redirected route is in the sitemap and that each new address is.
3. Internal links, canonical tags, structured data, the search index and the council picker use the new slug. Any committed file keyed by slug (fixtures, canonical maps, link data) is updated by its own generator where one exists.
4. The body lists every old and new URL, the pages allowed to differ, and states that no figure changed (the number diff will show the moved pages as removed and added: say so in the one sentence, and list both globs).

Not in scope. Any other council's slug. Any change to the display name, which is already "Folkestone and Hythe".

Each pull request changes routes, so each waits for Tom's yes.
```

## Session 6: help and position pass

```text
Two small additions to UK Council Tax from the ideas register: a help block (I039) and a position line (I052). Read the standing block first: git -C /Users/tompickup/ukcounciltax show origin/main:docs/PROMPTS-2026-12-03-SESSIONS.md, or origin/docs/prompts-2026-12-03 if it is not on main yet. Follow it throughout.

Gate. The Band D page pull request (branch feat/band-headline) is merged. docs/PLAN-CURRENT.md section 5 on origin/main records decision I1 as taken with a yes for the part you build. Build only the parts it allows. If I1 is still open, stop.

Where. Worktree /Users/tompickup/wt/uct-help-position, branch feat/help-and-position.

Work.
1. Help you are entitled to (I039). One component, used on English council pages and band pages, under the bill: a short plain block naming the kinds of help that exist (discounts, exemptions, Council Tax Reduction, the disabled band reduction) with one link each to the GOV.UK page for it. Check each GOV.UK address returns 200 and record the date. Where data/council-links.json holds the council's own page for a service, link it; where it does not, link GOV.UK only. No estimate of entitlement, no eligibility test, no amount: entitlement estimates are refused (roadmap R542). No personal input. Scotland, Wales and Northern Ireland pages do not take the block in this session, because the schemes differ.
2. Your place on one ordered line (I052), council pages only. The council's Band D on a line of the councils of its own class, for the same year and the same charge basis, with the two nearest neighbours each side named and linked. Reuse the league strip already built (src/components/league/DistributionStrip.astro) and its data route; add no colour. The line has a text twin that reads without the chart, a record line, and its source in the page's one Sources block. Compare only compatible classes, years and bases; where a council has no comparable class this year, show nothing.

Not in scope. Band pages for the position line. Any ranking sentence or adjective about a council. Any new data file. Header, footer or navigation.

Extra checks in the body: the count of pages that gained each block and the count that did not, with the reason; the position of five councils recomputed by a script that does not use the page's loader; page weight of a council page before and after against the 512,000 byte ceiling.
```

## Session 7: February refresh

```text
The February refresh: the council links rerun and the sister sitemap snapshots, so neither stops a build before levels day. Run between 1 and 5 February 2027. Read the standing block first: git -C /Users/tompickup/ukcounciltax show origin/main:docs/PROMPTS-2026-12-03-SESSIONS.md. Follow it throughout.

Gate. Today is on or after 1 February 2027. No open pull request on ukplaces, ukcouncils or ukcounciltax edits src/data/local-links.json, data/council-links.json, data/registry/ or data/ecosystem/. If the kit link generator has replaced scripts/refresh-ecosystem.mjs on UK Council Tax, use the kit command for part 3 and say so. If the date gate fails, stop.

Why. src/lib/council-links.ts on both sites stops every build 91 days after the check date in data/council-links.json. Read that date; it was 11 November 2026 on 3 December, which stops builds on 10 February 2027. scripts/check-ecosystem.mjs on UK Council Tax stops the build when a sister snapshot is over 90 days old; the snapshots of 2 December 2026 reach that on 3 March 2027.

Where. Three pull requests, in this order. Worktrees /Users/tompickup/wt/ukp-links-2027-02, /Users/tompickup/wt/ukc-links-2027-02 and /Users/tompickup/wt/uct-links-2027-02, branch data/links-refresh-2027-02 in each.

Work.
1. UK Places: rerun npm run build:local-links from a fresh GOV.UK Local Links Manager export and npm run test:local-links. One GET of the export, stored with its URL, access time and sha256. List every link whose destination changed, appeared or was lost against the previous file, by council and service. No hand edit of a link.
2. UK Councils and UK Council Tax: import the new file through the existing route (on UK Council Tax, scripts/import-council-links.mjs with the UK Places commit and sha256). The UK Places commit must be on a pushed branch; cite its hash. If the UK Places pull request is not merged when you reach this step, import from its branch head, say so in the body, and note that the hash must be rechecked after merge.
3. UK Council Tax: node scripts/refresh-ecosystem.mjs, then the tests that hold the snapshots. Single GETs of sitemap or index files on Tom's own domains only. List the count of sister links by target before and after, and every link dropped because its address left a sitemap.
4. Each body gives the new check dates, the date each stop now falls on, and the pages allowed to differ. State in the UK Council Tax body that a second refresh is owed in late April 2027, before the reversal.

Not in scope. Any template change. The registry. Any link to a site the tier rule excludes at the time you run.
```

## Session 5: the kit link generator

```text
Switch UK Council Tax to the estate kit link generator (estate brief B). Read the standing block first: git -C /Users/tompickup/ukcounciltax show origin/main:docs/PROMPTS-2026-12-03-SESSIONS.md, or origin/docs/prompts-2026-12-03 if it is not on main yet. Follow it throughout. Then read brief B and section 4 of the briefs file: git -C /Users/tompickup/Documents/Reports show origin/main:Website_Audits/estate_streamlining_wave2_briefs_2026-12-02.md.

Gate. tompickup23/estate-kit PR 36 is merged and a tag newer than v0.6.5 contains the estate-kit-links command. docs/PLAN-CURRENT.md section 5 on origin/main of ukcounciltax records decisions A1 (the snapshot age limit) and T1 (the tier rule) as taken. No open pull request on ukcounciltax edits data/ecosystem/, scripts/refresh-ecosystem.mjs, scripts/check-ecosystem.mjs, src/lib/network.ts or src/lib/sister-sites.ts. If any part fails, stop.

Where. Worktree /Users/tompickup/wt/uct-kit-links, branch feat/kit-link-generator.

Work.
1. Before changing anything, build origin/main and save the full list of rendered sister links: source page, target address, label. Commit nothing from that build.
2. Vendor the kit at the tagged version by the kit's own vendor command (scripts/vendor.mjs in /Users/tompickup/estate-kit at that tag, with the parts and site that src/vendor/estate-kit/VERSION records, plus the links part), with node src/vendor/estate-kit/verify-vendor.mjs passing. Replace the site's own snapshot and check scripts with the kit command, using the age limit A1 records, with the build stopping on a stale snapshot as it does now.
3. Rebuild and compare the link lists. They must be equal, except for differences you explain one by one. If the tier rule as recorded in T1 removes links the site renders today (the AI DOGE sister cards built in src/lib/network.ts are the likely case), list every one with its count and do not remove them unless T1 says in words that they go: default, keep the site's present links and record the conflict.
4. Delete the superseded scripts and data files in the same pull request. Keep scripts/lib/chrome-nav.mjs and scripts/lib/link-graph.mjs and their checks unchanged and passing. The registry copy stays byte identical to UK Councils'.

Not in scope. The family footer. Any template or navigation change. Any other kit part.

Extra checks in the body: the before and after link counts by target site and page type; the number diff showing no figure changed; python3 scripts/apply-brand.py --check.
```
