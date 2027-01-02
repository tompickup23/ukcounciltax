# Current plan | UK Council Tax and UK Councils | 24 December 2026, corrected 25 December

One page, replaced and not appended to. The plan of 3 December, with its history and reasoning, is `docs/PLAN-2026-12-03.md`. The evidence for this one, and roadmap rows R880 to R889, are in Reports pull request 1059 (private): read them on its branch until it merges. Nothing here authorises a merge, deployment or deletion. Check GitHub before relying on a state line.

## 1. Where things stand

| Site | Live | Open |
|---|---|---|
| UK Council Tax | `a8c2126` (PR 128, 19 December), Estate Kit 0.10.0. The restyle must list is complete | PR 130, the 2027/28 page, which carries the documents of PR 129. Check `gh pr list` |
| UK Councils | `7fbe621` (15 December), Estate Kit 0.6.5. The dossier gate passes on all 296 profiles, because every missing part gives its reason. Profiles that print the part: election schedule 199, control 129, audit line 80, service links 269 | Draft PR 89 (gate, state note and `/llms.txt`); draft PR 74 (contact address) |

The building is ahead. The bill season is not ready, and that is what this plan is for.

## 2. Work in order

| By | Work | Site | Who | Prompt |
|---|---|---|---|---|
| Now | Redirect www.ukcounciltax.co.uk to the apex in Cloudflare (UK Councils already does this); add both sites to Bing Webmaster Tools; send the test message for PR 74 (R341, R345) | Both | Tom | |
| Done 25 December | The 2027/28 page and release records: the settlement of 17 December, the Welsh date of 24 March 2027 (R881). PR 130, merge waits on Tom's yes | UKCT | Tom | A |
| Done 2 January | First measurement read, with the ten URL canonical sample (R768). Figures and the recommendation on R886 are in `docs/MEASUREMENT.md` sections 4 and 5 | Both | Tom, for R886 | B |
| Done 25 December | The dossier gate measured again, the UK Councils state note replaced, `/llms.txt` added (R882). UK Councils PR 89, merge waits on Tom's yes | UKC | Tom | C |
| Before 12 January | Two parts of UK Councils that MHCLG has overtaken. Reorganisation stages on 57 council pages: Essex and Hampshire have had minded to decisions since 10 December, with representations until 12 January 2027, and the window for five other areas ran from 23 November to 14 December. Pin the Oxfordshire letter again, because MHCLG replaced it on 23 November. Then the audit lists on 80 pages: MHCLG updated them on 30 November, and the answers differ on 14 of those pages | UKC | Claude, Tom's yes on the words and the data | Owed |
| 16 January | Refresh the sister snapshots on UK Places, last read on 2 December, and the UK Elections ward evidence beside them, read on 3 December: every command under Refresh in its `docs/SISTER-SNAPSHOTS.md`. The limit is 45 days, so from 17 January its deploys and pull request checks fail | UK Places | Claude, Tom's yes | Owed |
| 15 January, day not confirmed | Public coverage page and the one line profile summary (R883), after PR 89 merges and Tom has answered the five absence wordings in its description, which that page repeats | UKC | Claude, Tom's yes | C4 in UK Councils `docs/CODEX-PROMPTS-2026-12-03.md` |
| 31 January | Settle which billing authorities exist on 1 April 2027. SI 2026/264 replaces Surrey's county and 11 districts with East Surrey and West Surrey (R884). UK Councils already prints that on its 11 district pages | Both | Claude, Tom's yes before anything is published | D |
| 31 January | Canonical decision, on the January read (R886, section 3) | Both | Tom | |
| 31 January | Parish precept pages: 128 of 214 are not indexed (138 on 24 December), although the council, towns county and constituency pages already link all of them. Find why and propose the smallest fix (R888) | UKCT | Claude | E |
| 31 January | Estate Kit bump from a final tag (R889); band page follow ups | UKCT | Claude, Tom's yes | Session B in `docs/PROMPTS-2026-12-15-SEQUENCE.md` for the second |
| 31 January | The Shepway slug (R773): UK Places first, then UK Councils, then this site | Three sites | Claude, Tom's yes | Sessions 4b and 4c in `docs/PROMPTS-2026-12-03-SESSIONS.md` |
| Late January, before the first council sets its 2027/28 amount | "Not yet set" becomes "not yet published" in the menus, in the title, description and main heading of both 2027/28 pages, and on `/increases/` here. The opening sentence on UK Councils, "No council in England has set its council tax for 2027/28 yet", needs new words. `tests/years.test.ts` on both sites, and `scripts/check-dist.mjs` and `scripts/rehearse-levels-day.mjs` here, look for the old ones | Both | Claude, Tom's yes | Owed |
| 31 January | Page corrections found in the review of 25 December. Both sites: the Band D sort on `/councils/` mixes council types, though `/about/` says councils are compared only within a class; the calculated change in the 296 council page descriptions is not labelled, though `/methodology/` and `/llms.txt` say it is. UK Councils: the source lines of the Band D history say Table 9 each year, but 2024/25 is Table 8; `/methodology/` says control is not shown, but 129 pages print it; `/about/` says term dates and spending are still to join, but pages carry them. This site: `/sources/` types an old date for its sister link check; the Burnley game page says only the two budget gaps are the council's printed figures for 2027/28, but step 4 also prints its identified savings | Both | Claude, Tom's yes | Owed |
| Mid to late January | Whole site audits of both sites, overdue since 15 December, after the first read (R334, R339) | Both | Claude | Session A in `docs/PROMPTS-2026-12-15-SEQUENCE.md`, with the day's date in place of 15 December |
| 1 to 5 February | February refresh: council links, then the sister snapshots, UK Places first. **UK Council Tax builds stop on 3 March (snapshots) and 4 March (links) without it** (R880) | Three sites | Claude, Tom's yes | Session 7 in `docs/PROMPTS-2026-12-03-SESSIONS.md`. It has no step for UK Places' own snapshots, so add one: a refresh on 16 January runs out on 3 March |
| When published: the consultation page says early 2027; the last ones came on 9 February 2026 | The final settlement and referendum principles report: the 2027/28 page and the settlement sentence on the Burnley game page, in the files `docs/STATE.md` names. Item C6b put the set the budget pages' figures here too, but those pages are a 2026/27 exercise and their loader refuses another year's rule, so settle that first | UKCT | Claude, Tom's yes | |
| 28 February | Levels day made ready: the menu file follows the edition, `/increases/` stays inside its allowance with a fourth year, the levels and precept day pages take the current design and are linked (R885) | UKCT | Claude, Tom's yes | F |
| 28 February | A levels day runbook for UK Councils (R887), and its kit move from 0.6.5 after the dossier (R779) | UKC | Claude, Tom's yes | F covers the first |
| First half of March | Burnley scenario game refresh after the budget papers; the full levels day rehearsal; composition refresh one on UK Councils (R778) | Both | Claude with Tom | Owed |
| 20 March | Freeze | Both | | |
| 24 March, 9:30 am | Welsh Government levels release; the MHCLG release is "March 2027 (provisional)". Runbook: `docs/D5-BUDGET-SEASON-2027.md` | UKCT | Claude with Tom | |
| Last week of April | Second links and snapshot refresh: a refresh checked on 1 to 5 February runs out on 3 to 7 May. On UK Places, at 45 days, it runs out on 19 to 23 March, so that site needs one more before the freeze | Three sites | Claude | Session 7 again, with the new month in the branch and worktree names |
| After 6 May | Composition refresh two and an election schedule repin (172 printed schedules name 2027) | UKC | Claude, Tom's yes | |
| May to June | The reversal, unless section 3 brings it forward | Both | Tom | |

One page session at a time on each site.

## 3. Decisions waiting on Tom

| Ref | Decision | Recommendation | By |
|---|---|---|---|
| R886 | Bring the canonical reversal forward, so this site owns the bill pages before bills land, or keep May to June | Forward, live by 19 February, or else keep May to June. The January read did not show the same pattern: council pages here recovered from 750 impressions on 17 December to 8,050 on 29 December. The case is now that Google follows the canonical on 95 of the 296 council pages and has not followed it on 201, and on those 201 this site had 22,064 impressions and 57 clicks on 28 to 30 December against 8,297 and 15 for UK Councils (Google Search Console, read 2 January 2027; `docs/MEASUREMENT.md` section 5, with what would change this). If it stays, UK Councils needs R887 | 31 January |
| R884 | What the sites say about the Surrey districts from 1 April | None on substance. UK Councils already prints the sourced line on its 11 district pages (decision 3, 9 November). Open: this site, the wording from 1 April, and whether the 11 pages stay or redirect (D2 in UK Councils `docs/REORGANISATION-PANEL-BRIEF.md`) | 31 January |
| A1 | When this site moves from 90 days to the 60 that the Estate Kit records as confirmed by Tom on 13 December 2026. UK Places uses 45 | After levels day. At 60, a February refresh would stop builds in early April | Before the kit link generator |
| T1, D7 | The Estate Kit records a ruling by Tom on 13 December 2026, for Tom to confirm: the family block in the footer lists every family site, AI DOGE and Asylum Stats included, and no other link on a page may go to those two. To settle here: whether Asylum Stats joins the footer (left out on decision N2, and `scripts/check-dist.mjs` refuses it); the AI DOGE links outside the footer on 234 council pages; and whether council pages may link UK Food Hygiene, which D7 keeps to the footer (none does) | Take the three together | Before the kit link generator |
| I1 | Ideas before the freeze | I052 is live. I039 is on council pages in part: none names Council Tax Reduction. I533 is live on UK Demographics; here only the 2027/28 page gives the next dates, although the description of `/increases/` promises them. Decide I039 on band pages and whether it names Council Tax Reduction, I533 in the other descriptions, and I601 (everything that moved, on release day) | 31 January |
| PR 89 | The five absence wordings proposed in the description of UK Councils PR 89 | Yes or no to each line | Before the coverage page, 15 January |
| R1 | Fast track after a reviewer's data finding is fixed | Allow it once the same reviewer confirms the fix | When it next arises |
| M1 | Whether the UK Councils ring and dot reads too close to a roundel | Judge `docs/design/marks/pair-2-ukc.svg` at favicon size | Before the freeze, or drop to summer |
| Kit | Kit 0.10.1 removes the foot line, with All councils, from the desktop More panel | Accept, or put "Every council" back in the menu | With the kit bump |
| R775 | Whether 318 addresses that declare a UK Councils canonical stay in this sitemap | Decide with R886 | 31 January |

## 4. Set aside

Scottish and Welsh depth, Lancashire bridges, postcode to charging area and Northern Ireland, until after the season. More "either side of" ranking pages: the 317 live ones have earned almost nothing yet. After levels day: the council tax receipt (I365) and where the real decision landed (I459). The PSAA permission request stays on hold. W10, U4, U5 and D14 option b follow the reversal.

## 5. Working rules

Kept: a separate reviewer for any PR that adds pages, data or shared logic. Merge as its own step after reading `gh pr checks`. No merge during a deploy. Tom's yes in words for data, new page families, navigation, tokens, the dossier, the registry, held fields and Codex PRs.

New from this revision:

1. **The reference sheet.** Every page PR captures the same eight pages, dark first then light, at 390 and 1440: `/`, `/tools/budget/`, `/tools/budget/trafford/`, `/tools/budget/trafford/set/`, `/councils/pendle/`, `/council-tax/`, `/council-tax/towns/`, `/compare/`. The list lives in `docs/design/reference-pages.txt`, created by the colour round. The PR's own pages are captured as well. Tom reads one sheet and sees the site, not a page.
2. **Gate once.** Full local gates run on the final head only. Review findings are fixed together and pushed once, so a PR costs two hosted runs, not five.
3. **Family sized PRs.** Where two changes share one "Pages allowed to differ" glob and one reviewer can hold both, they are one PR (the front doors, the Tier 2 sweep). A PR that needs Tom's yes is never bundled with one that does not.
4. **No colour in a page PR.** A page PR that needs a new colour stops and asks the kit; values arrive only through `apply-brand.py`.
5. **Check the description before it is opened or edited.** Write the body to a file and run `npm run check:pr-body -- body.md` (or `-- --pr <number>` on an open one). It uses the hosted parser, so a missing fenced block or an allowed glob written as a URL fails here in a second, not in the number diff after a hosted run. Every edit to a description starts a new hosted run, so edit once.
6. **Documents ride with the work.** `docs/STATE.md`, this file and prompts change inside the page or data pull request they describe. A pull request of documents alone is for a decision record or a plan revision Tom asked for, and it merges when no release is running and none is about to start.
7. **Codex work never depends on the chat.** The six session rules in section 8 of `~/.codex/AGENTS.md` apply to every Codex task: work by absolute path; resume from an existing worktree, branch and pull request; never stop to ask, take the stated default and record it; commit, push and open the draft pull request early with a Progress comment after each step; finish with a Handoff comment. A Codex task is done when its hosted checks pass, not when it stops. Open questions are answered inside the next prompt.
8. **Review of a data pull request.** The reviewer recomputes the joins and counts with a script that does not use the pull request's own loader, compares every pinned row with the publisher's live page, checks identity on a sample of the publisher's own pages, and reads the built pages for the absence reasons. Each absence reason must be true for the profile it prints on: one reason per cause, each with a test.
9. **Decisions are batched.** Anything waiting on Tom's yes goes to him as one list a day with a recommendation on each line, not as one question per session.
10. **One writer per repository, one pull request per job** (estate plan principle 1). Before a session starts it reads `gh pr list` and edits no file an open pull request edits. Where it must, it stacks on that branch and says so.
11. **A shared part is built once, in the kit.** Where the kit plans a part (the link generator, feeds, IndexNow, CSP, source blocks), this site does not write a second local copy. It offers its working copy as the donor: the estate briefs name `scripts/lib/link-graph.mjs` and the number diff gate here as donors (brief G).
12. **Worktrees that build live under `/Users/tompickup/wt/`.** `astro build` fails inside `.claude/worktrees/` on UK Places and UK Councils (estate session log, 3 December), and Playwright has its own trap there on this site (W5).
13. **A link job names its measure.** The pull request states the Search Console filter and the referral line it expects to move, with the 28 days before as the baseline.
