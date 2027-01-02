# Measurement | UK Council Tax and UK Councils | started 16 November 2026

One record for both sites, kept here because UK Councils `docs/STATE.md` already points at this path. It exists so the May to June 2027 reversal can be decided on a before and after record, and so each wave of the restyle can be judged on something other than taste. It holds dated reads, not weekly rows: Tom decided on 19 November 2026 (`docs/DECISIONS-2026-11-19.md`, E1 and M1) on one read for the 28 days before the reversal and one for the 28 days after. Nothing is estimated: a figure that was not read is left blank with the reason.

## 1. What was already live when measuring began

Measuring was planned to start before the first restyle wave (design audit, workstream P0). It starts on 16 November 2026, after these had merged. Times are the merge commits on each main branch, in UTC; publication follows the hosted run a few minutes later.

| Merged | Site | Change |
|---|---|---|
| 8 November 2026 | UK Council Tax | Cross domain canonicals to UK Councils deployed (`docs/SEARCH-CONSOLE-2026-11-12.md`) |
| 15 November 2026 | UK Council Tax | W0: budget band on the homepage and `/tools/`, the England map card (PR 89) |
| 15 November, 23:13 | UK Council Tax | W1: Guess and Set doors on the budget pages (PR 93) |
| 16 November, 02:54 | UK Council Tax | W2: set page workbench (PR 96) |
| 16 November, 03:24 | UK Council Tax | Towns pages, 642 new routes (PR 95) |
| 16 November, 12:17 | UK Council Tax | F1 foundation: shared desk band and record lines (PR 97) |
| 16 November, 15:00 | UK Councils | U2 homepage with the UK Council Tax tools band (PR 63) |

So there is no clean before figure for W0 to W2, the towns pages or U2 from this record. Search Console keeps 16 months of history and Cloudflare Web Analytics keeps a rolling window, so the period before 15 November can still be read back from both as long as it is read soon. (Read on 2 January 2027: the UK Council Tax property holds nothing before 9 November 2026, so there is no earlier Google record for this site.) The only earlier written record is `docs/SEARCH-CONSOLE-2026-11-12.md`: 328 discovered pages for UK Councils (last read 9 November) and 908 for UK Council Tax (last read 12 November), and a ten URL canonical sample.

## 2. Measures

| Measure | Source | What it counts | Limits |
|---|---|---|---|
| Clicks, impressions, click through rate, average position | Google Search Console, Performance, Search results, one row per domain property | Google web search only, for the dates shown in the report | Recent days are provisional; record the date range as displayed |
| Pages indexed and pages discovered through the sitemap | Search Console, Pages and Sitemaps reports | Google's count at its own last read date | Record the last read date beside the figure |
| Canonical sample | Search Console URL inspection of the ten URLs in `docs/SEARCH-CONSOLE-2026-11-12.md` | For each URL: the declared canonical, Google's selected canonical and the last crawl | An indexed copy result, not a live test |
| Page views by path | Cloudflare Web Analytics, each site's own token | Page loads reported by the beacon, paths only | No beacon on the set pages (below); blocked by some browsers |
| Share of visits arriving from the other site | Cloudflare Web Analytics, referrers | Page loads whose referrer host is the sister site | Referrer is often withheld |
| Page height, LCP and CLS at 390 and 1440 | The design check in each page pull request | A lab measure on the built page | Not field data; copy from the PR body with its PR number |

Paths to read at each dated read on UK Council Tax: `/`, `/tools/`, `/tools/budget/`, the `/tools/budget/<slug>/` family as a total, `/compare/`, the `/council-tax/towns/` family as a total, the `/councils/<slug>/` family as a total. On UK Councils: `/`, `/your-area/`, `/councils/`, the `/councils/<slug>/` family as a total.

**The set pages cannot be measured.** `docs/RELEASE.md` records that the set pages omit the analytics beacon. The audit's first proxy, set page views as a share of game page views, therefore has no source. Two honest substitutes exist: Search Console clicks and impressions for the `/set/` URLs, and game page views before and after W1 (which added the Set door). Adding the beacon to the set pages would change what the privacy page says and is Tom's decision; the default is to leave it off.

No event tracking, no cookies, no personal data. Nothing here needs a change to either site.

## 3. What the reversal needs from this record

Decided by Tom on 19 November 2026 (`docs/DECISIONS-2026-11-19.md`, E1 and M1): two reads, no numeric threshold and no weekly rows.

* **Before:** Search Console for the 28 days before the reversal, with the ten address canonical sample, and Cloudflare page views for the same period.
* **After:** the same read for the 28 days after it, set beside the first.

The reads are made by a Claude session with Chrome or by Tom. The read of 2 January 2027 in section 4 covers 3 to 30 December 2026 and is what decision R886 rests on. It is the "before" read only if the reversal follows at once; if not, read again for the 28 days before the change.

## 4. Dated reads

Each read: the date, who read it, the date range the report displayed, and the figures as displayed. Blank means not read.

### 16 November 2026 (first attempt, not read)

Read by: Claude Code. Search Console and Cloudflare Web Analytics were not read: the Chrome extension was not connected in this session and no API token for either is held. Weekly rows were dropped on 19 November, and the reads of 24 December and 2 January replace this one. The 28 days to 14 November cannot be read for UK Council Tax, whose property starts on 9 November.

| Measure | UK Council Tax | UK Councils | Date range shown |
|---|---|---|---|
| Clicks, 28 days | | | |
| Impressions, 28 days | | | |
| Click through rate | | | |
| Average position | | | |
| Pages indexed | | | |
| Pages discovered through the sitemap | 908 (read 12 November, from the 12 November note) | 328 (read 9 November, from the 12 November note) | As stated |
| Canonical sample, selected matches declared | | Not applicable | |
| Page views, 7 days, paths in section 2 | | | |
| Share of page loads referred by the sister site | | | |

Lab measures on record for this week, from pull request bodies: PR 99 (W3, open) reports the set page at 2,733 px and 2,760 px desktop height, LCP under 0.32 s and CLS under 0.001 on its two set page templates, against a local preview.

### 24 December 2026 (first figures)

Read by: Claude Code, in Tom's signed in Chrome. Search Console only; Cloudflare Web Analytics was not read here. Google web search, 28 days, 25 November to 22 December 2026 as the report displayed it. The next read, 2 to 9 January 2027, is the one the sister links of PR 119 and the canonical decision need.

| Measure | UK Council Tax | UK Councils | Date range shown |
|---|---|---|---|
| Clicks, 28 days | 426 | 639 | 25 November to 22 December |
| Impressions, 28 days | 115,000 (shown as 115k) | 201,000 (shown as 201k) | As above |
| Click through rate | 0.4% | 0.3% | As above |
| Average position | 11.8 | 8.9 | As above |
| Pages indexed | 1,720 (shown as 1.72k); 707 not indexed | 328; 59 not indexed | Read 24 December |
| Pages discovered through the sitemap | 2,094 (last read 23 December) | 328 (last read 21 December) | As stated |
| Canonical sample, selected matches declared | Not read; owed in January | Not applicable | |
| Page views, 7 days, paths in section 2 | Not read | Not read | |

By route family, same dates ("page contains" filter, so totals can be partial):

| Family | Clicks | Impressions | Click rate |
|---|---|---|---|
| UK Council Tax `/councils/` | 201 | 76,100 | 0.3% |
| UK Council Tax `/council-tax/towns/` | 80 | 21,100 | 0.4% |
| UK Council Tax `/precepts/parishes/` | 73 | 1,290 | 5.6% |
| UK Council Tax `/tools/` | 46 | 6,010 | 0.8% |
| UK Council Tax `/council-tax/ranked/` | 0 | 296 | 0% |
| UK Councils `/your-area/` | 316 | 90,920 | 0.3% |
| UK Councils `/councils/` | 251 | 93,300 | 0.3% |
| UK Councils `/council-tax/` | 45 | 15,400 | 0.3% |

Of the 707 pages not indexed here, 492 are "Alternative page with proper canonical tag" (query string addresses, www copies, about 87 council pages, the band pages and others), 146 are "Discovered, currently not indexed" (128 of them parish pages) and 65 are "Crawled, currently not indexed".

### 2 January 2027 (the January read, R768)

Read by: Claude Code, in Tom's signed in Chrome, between about 2:45 and 3:05 am on 2 January 2027. Read only: no setting changed, nothing submitted, no indexing requested. Google web search ("Web (text)") unless a row says otherwise. Figures are as the report displayed them, so "118k" is Google's own rounding. Totals under a page filter can be partial, and the report says so.

| Measure | UK Council Tax | UK Councils | Date range shown |
|---|---|---|---|
| Clicks, 28 days | 407 | 537 | 3 to 30 December 2026 |
| Impressions, 28 days | 118k | 183k | As above |
| Click through rate | 0.3% | 0.3% | As above |
| Average position | 10.3 | 8.5 | As above |
| The period before: clicks, impressions, click rate, position | 549, 152k, 0.4%, 10.5, for 9 November to 2 December only (24 days; the property holds nothing earlier) | 543, 154k, 0.4%, 8.7 | 5 November to 2 December 2026 asked for |
| Pages indexed | 1.98k | 328 | UK Council Tax: last update 28 December 2026. UK Councils: update date not noted |
| Pages not indexed | 805 | 64 | As above |
| Of those, "Alternative page with proper canonical tag" | 599 | 60 | As above |
| "Discovered, currently not indexed" | 188 | 0 | As above |
| "Crawled, currently not indexed" | 14 | 0 | As above |
| "Page with redirect"; "Not found (404)" | 3; 1 | 4; not listed | As above |
| Pages discovered through the sitemap | 2,094 (last read 23 December 2026) | 328 (last read 1 January 2027) | As stated |
| Canonical sample, selected matches declared | 6 of 10 (table below) | Not applicable | Read 2 January |
| Page views, all countries, bots excluded | 12.82k | 3.95k | Cloudflare "Last 30 days", to 2 January 2027 |
| Page views, United Kingdom | 2.9k | 2.63k | As above |
| Page loads referred by the sister site, Great Britain | 11 | 0 | 2 to 29 December 2026, weekly snapshots, mostly a one in ten sample |
| Bing Webmaster Tools | Not read: not set up | Not read: not set up | |

#### Ten address canonical sample

Search Console, URL inspection, Google's index record and not a live test.

| UK Council Tax path | Declared canonical | Google's choice | On Google | Last crawl shown |
|---|---|---|---|---|
| `/` | Itself | Inspected URL | Yes | 23 December 2026, 14:32:54 |
| `/compare/` | UK Councils | Inspected URL | Yes | 26 December 2026, 22:50:36 |
| `/council-tax/` | UK Councils | Same as declared | No | 31 December 2026, 21:13:59 |
| `/council-tax/band-d/` | UK Councils | Same as declared | No | 24 December 2026, 01:50:45 |
| `/councils/burnley/` | UK Councils | Same as declared | No | 20 December 2026, 14:29:55 |
| `/councils/birmingham/` | UK Councils | Inspected URL | Yes | 29 December 2026, 08:02:20 |
| `/councils/westminster/` | UK Councils | Same as declared | No | 23 December 2026, 23:21:46 |
| `/councils/camden/` | UK Councils | Inspected URL | Yes | 26 December 2026, 22:39:52 |
| `/councils/manchester/` | UK Councils | Same as declared | No | 26 December 2026, 19:13:13 |
| `/councils/leeds/` | UK Councils | Inspected URL | Yes | 27 December 2026, 15:32:09 |

All ten have been crawled since the canonicals changed on 8 November. Of the nine that name UK Councils, Google follows five and overrides four.

The 599 "alternative page" examples were all listed. They are 95 council pages on the main address out of 296; 18 other pages there (all eight band pages, `/council-tax/`, eight of the nine region pages and `/your-area/`); 253 query string addresses there; and 233 addresses on the www copy, 18 of them with a query string. Of the 95 council pages, 92 were last crawled between 15 and 29 December and 3 on 3 December.

#### Route families, 3 to 30 December 2026

| Family ("page contains") | Clicks | Impressions | Click rate | Position |
|---|---|---|---|---|
| UK Council Tax `/councils/` | 185 | 77.2k | 0.2% | 10.2 |
| UK Council Tax `/council-tax/towns/` | 80 | 20.7k | 0.4% | 9.1 |
| UK Council Tax `/precepts/parishes/` | 67 | 1.13k | 5.9% | 8.4 |
| UK Council Tax `/tools/` | 43 | 4.96k | 0.9% | 11.9 |
| UK Council Tax `/set/` (inside `/tools/`) | 11 | 2.77k | 0.4% | 13.5 |
| UK Council Tax `/scotland/` | 17 | 10.9k | 0.2% | 11.6 |
| UK Council Tax `/wales/` | 1 | 1.71k | 0.1% | 17.3 |
| UK Council Tax `/council-tax/ranked/` | 1 | 587 | 0.2% | 10.9 |
| UK Council Tax `/council-tax-2027-28/` | 2 | 94 | 2.1% | 7.8 |
| UK Council Tax `/increases/` | 1 | 336 | 0.3% | 17.1 |
| UK Council Tax `/council-tax/band-` | 0 | 0 | 0% | None |
| UK Council Tax, `www.` addresses | 5 | 1.22k | 0.4% | 12.9 |
| UK Councils `/councils/` | 202 | 87.3k | 0.2% | 11.3 |
| UK Councils `/your-area/` | 275 | 80.3k | 0.3% | 5.4 |
| UK Councils `/council-tax/` | 37 | 13.8k | 0.3% | 10.5 |
| UK Councils `/council-tax/band-` (inside `/council-tax/`) | 17 | 9.87k | 0.2% | 9.8 |

**Baseline for R888.** `/precepts/parishes/` earned 67 clicks from 1.13k impressions. The hub page alone had 36 clicks from 552. 74 addresses had an impression, counting the hub and at least one www copy. 128 of the 214 council pages in the family are not indexed: 127 discovered and never fetched, and 1 (Broadland) crawled on 9 November and left out. It was 138 on 24 December. The other addresses never fetched are 44 in `/council-tax/ranked/` and 17 in `/tools/budget/`.

#### The council pages, split by what Google did with the canonical

Three matching periods, each Monday to Wednesday, every row of the Pages table with "page contains `/councils/`". The 95 are the council pages listed above as alternative pages on 28 December; the 201 are the rest. Addresses on the www copy, `/councils/` itself and the Burnley budget game are left out, so the two groups do not add up to the daily totals. Position is weighted by impressions.

| Group | Site | 16 to 18 November | 14 to 16 December | 28 to 30 December |
|---|---|---|---|---|
| 95 councils where Google follows the canonical | UK Council Tax | 4,836 impressions, 17 clicks | 391, 0 | 73, 0 |
| Same 95 | UK Councils | 2,140, 8 | 2,686, 9 | 4,706, 16 |
| 201 councils where it does not | UK Council Tax | 12,197, 34 (position 9.6) | 2,678, 12 (10.4) | 22,064, 57 (7.7) |
| Same 201 | UK Councils | 6,599, 16 (9.5) | 6,187, 17 (9.3) | 8,297, 15 (10.5) |

What this shows, and what it does not:

* For the 95, the canonical works as declared: the page here has left the index and UK Councils has gained. It has not gained as much as was lost. Both sites together had 6,976 impressions and 25 clicks for these councils in November, and 4,779 and 16 at the end of December.
* For the 201, Google shows this site more often than UK Councils on 159, and at a better average position.
* The fall of mid December is not explained by the canonical. The 201 fell by 78% as well, then passed their November level while still declaring the same canonical. The cause of that fall is not known.
* The status of each page in November and mid December was not recorded, so the groups are those of 28 December looked at backwards. Each period is three days with few clicks, and 28 to 30 December is a holiday week.

#### Daily series, pages containing `/councils/`

Impressions, with clicks in brackets. 1 November to 31 December 2026 asked for; UK Council Tax has data from 9 November. 31 December may still change. Report totals: UK Council Tax 596 clicks and 212k impressions, UK Councils 445 and 171k.

| Day, 2026 | UK Council Tax | UK Councils |
|---|---|---|
| 1 November | No data | 793 (4) |
| 2 November | No data | 914 (1) |
| 3 November | No data | 755 (4) |
| 4 November | No data | 683 (3) |
| 5 November | No data | 722 (1) |
| 6 November | No data | 658 (1) |
| 7 November | No data | 668 (1) |
| 8 November | No data | 632 (3) |
| 9 November | 8,133 (23) | 890 (6) |
| 10 November | 8,368 (27) | 1,087 (3) |
| 11 November | 7,691 (30) | 1,466 (2) |
| 12 November | 5,952 (24) | 1,826 (7) |
| 13 November | 5,650 (14) | 2,248 (6) |
| 14 November | 4,401 (20) | 1,946 (4) |
| 15 November | 4,457 (14) | 2,061 (3) |
| 16 November | 5,660 (24) | 2,894 (14) |
| 17 November | 5,573 (9) | 2,902 (6) |
| 18 November | 5,808 (19) | 2,996 (4) |
| 19 November | 5,436 (12) | 3,548 (11) |
| 20 November | 4,695 (15) | 3,416 (9) |
| 21 November | 3,320 (17) | 2,707 (14) |
| 22 November | 3,303 (6) | 2,630 (11) |
| 23 November | 4,834 (8) | 3,864 (10) |
| 24 November | 5,256 (20) | 3,770 (11) |
| 25 November | 7,101 (19) | 4,658 (16) |
| 26 November | 5,387 (15) | 3,716 (8) |
| 27 November | 4,707 (14) | 3,474 (11) |
| 28 November | 3,435 (11) | 3,021 (8) |
| 29 November | 3,724 (5) | 3,568 (4) |
| 30 November | 5,853 (15) | 5,407 (22) |
| 1 December | 5,237 (23) | 5,287 (11) |
| 2 December | 3,758 (8) | 4,200 (14) |
| 3 December | 3,202 (11) | 3,830 (5) |
| 4 December | 2,556 (5) | 3,279 (6) |
| 5 December | 1,970 (3) | 2,530 (8) |
| 6 December | 2,080 (8) | 3,089 (5) |
| 7 December | 2,685 (7) | 3,725 (14) |
| 8 December | 2,442 (3) | 3,558 (4) |
| 9 December | 2,565 (6) | 4,048 (17) |
| 10 December | 1,822 (5) | 3,276 (9) |
| 11 December | 1,515 (2) | 2,720 (7) |
| 12 December | 1,149 (1) | 2,072 (7) |
| 13 December | 1,244 (1) | 2,119 (8) |
| 14 December | 1,519 (4) | 3,059 (8) |
| 15 December | 981 (4) | 2,905 (7) |
| 16 December | 757 (4) | 2,969 (11) |
| 17 December | 750 (4) | 2,943 (7) |
| 18 December | 1,003 (3) | 2,730 (9) |
| 19 December | 1,338 (3) | 2,259 (6) |
| 20 December | 1,547 (3) | 2,298 (5) |
| 21 December | 2,771 (2) | 3,236 (9) |
| 22 December | 3,000 (12) | 3,286 (5) |
| 23 December | 2,974 (6) | 2,969 (6) |
| 24 December | 3,296 (7) | 2,642 (0) |
| 25 December | 2,936 (6) | 2,415 (3) |
| 26 December | 4,109 (10) | 3,019 (3) |
| 27 December | 4,821 (8) | 3,228 (2) |
| 28 December | 6,319 (10) | 3,966 (11) |
| 29 December | 8,050 (25) | 4,684 (15) |
| 30 December | 7,776 (22) | 4,424 (5) |
| 31 December | 6,696 (19) | 3,911 (10) |

#### Sister links (PR 119, merged 3 December)

| Filter | 5 November to 2 December | 3 to 30 December |
|---|---|---|
| UK Demographics, Performance, `/population-` | 691 clicks, 100k impressions, position 11.2 | 1.04k, 232k, 9.8 |
| UK Demographics, Performance, `/constituencies/` | 369 clicks, 86.5k, 12.7 | 372, 124k, 10.4 |
| UK Elections, Performance, `/seats/parliament/` | 0 clicks, 19 impressions, 32.9 | 0, 20, 63.8 |

| Links report, external links from ukcounciltax.co.uk, read 2 January | Target pages listed |
|---|---|
| UK Demographics, all | 610 (2,385 links); 273 target pages on 2 November, before the change |
| `/places/<slug>/population-pyramid/` | 160 of the 318 linked |
| `/places/<slug>/population-change/` | 143 of 318 |
| `/constituencies/<slug>/` | 101 of 541 |
| UK Elections, all | 3 (1,780 links): the homepage and two council pages |
| UK Elections `/seats/parliament/<slug>/` | 0 of 541 |

Google has recorded about a third of the new UK Demographics links and none of the new UK Elections constituency links. The rise in impressions on the UK Demographics pages cannot be credited to the links: those pages were new in November. In the four weeks to 29 December the beacon recorded 2 page loads from Great Britain on UK Demographics that came from this site, and none on UK Elections.

#### Page loads from Great Britain, 2 to 29 December 2026

Cloudflare Web Analytics, from the weekly traffic snapshots in Reports (private). Weeks run Wednesday to Tuesday. The first week is an exact count; the other three are mostly a one in ten sample, scaled up, so small figures are rough. The www copy is counted with the main address.

| Family | 2 to 8 | 9 to 15 | 16 to 22 | 23 to 29 |
|---|---|---|---|---|
| UK Council Tax, all pages | 753 | 650 | 710 | 670 |
| `/councils/<slug>/` | 306 | 290 | 330 | 310 |
| `/council-tax/band-` | 161 | 120 | 120 | 40 |
| `/council-tax/towns/` | 73 | 60 | 60 | 120 |
| `/precepts/parishes/` and below | 86 | 50 | 110 | 90 |
| `/tools/budget/<slug>/` and below | 28 | 40 | 10 | 40 |
| UK Councils, all pages | 725 | 620 | 620 | 470 |
| `/councils/<slug>/` | 411 | 370 | 300 | 290 |
| `/your-area/` | 196 | 190 | 180 | 130 |

Council page loads here stayed near 300 a week while Google impressions fell and came back. Google is not the only source: in the 30 days to 2 January Cloudflare shows 510 United Kingdom page views here from www.google.com and 490 from www.bing.com. A Google canonical read says nothing about Bing.

## 5. Recommendation on R886, 2 January 2027

Decided: Tom took this recommendation on 2 January 2027 (`docs/DECISIONS-2027-01-02.md`). Nothing has been changed on either site yet.

**Bring the reversal forward, live by 19 February 2027. If it cannot be ready by then, keep May to June.** Do not do it between 20 February and the end of the bill season.

The reason is not the one the plan expected. The plan said forward if the December fall continued. It did not: council pages here went from 750 impressions on 17 December to 8,050 on 29 December. The case now rests on this:

1. **Where Google keeps both pages, it shows this site's more.** On the 201 councils where it has not followed our canonical, this site had 22,064 impressions and 57 clicks on 28 to 30 December, against 8,297 and 15, at an average position of 7.7 against 10.5. In November the positions were level, but this site still had nearly twice the impressions.
2. **Where it follows the canonical, the two sites together have shrunk.** On those 95 councils they went from 6,976 impressions in November to 4,779. On the 201 they grew from 18,796 to 30,361.
3. **The instruction is still taking effect.** "Alternative page" went from 492 to 599 between the reads of 24 December and 2 January, although most of that is query string and www addresses. Council pages went from about 87 to 95. Left alone, more may fold before March.
4. **There is time, but not much.** 92 of the 95 were last crawled inside 15 days, so most pages should be read again within a few weeks of a change. 19 February leaves four weeks before the freeze of 20 March.

Against it: the stakes are small so far (185 and 202 clicks in 28 days for the two council page families), a change of canonical can unsettle rankings for weeks, and UK Councils band pages do earn something (17 clicks, 9.87k impressions) that the redirects would put at risk.

Conditions, all from the split plan: one change across both sites, so the two are never both self canonical on the same content; the UK Councils council pages lead with the council by then; the 318 addresses in this sitemap are settled with it (R775); and the www redirect is done first, because 233 of the 599 are www copies. If it stays at May to June, UK Councils needs its levels day runbook (R887).

**What would change my mind**

* Towards May to June: a second look in the last week of January showing the 201 below UK Councils on impressions, or the council pages here falling again without explanation; or the UK Councils pages not ready to stand as a different page by 12 February.
* Towards moving sooner: the count of council pages folded into UK Councils passing about 150 of 296.
* Either way, a small trial is not recommended: both sites would be giving Google mixed instructions in the weeks before bills.

The canonical is the cause for the pages Google has folded, which the sample and the list show. It is not shown to be the cause of the December fall.
