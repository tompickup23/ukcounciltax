# Current plan | UK Council Tax and UK Councils | 24 December 2026

One page, replaced and not appended to. The plan of 3 December, with its history and reasoning, is `docs/PLAN-2026-12-03.md`. The evidence for this one is `UKC_UKCT_work/Assessment_2026-12-24/` in the Reports repository. Row numbers (R880) are the estate roadmap there. Nothing here authorises a merge, deployment or deletion. Check GitHub before relying on a state line.

## 1. Where things stand

| Site | Live | Open |
|---|---|---|
| UK Council Tax | `a8c2126` (PR 128, 19 December), Estate Kit 0.10.0. The restyle must list is complete | Nothing once PR 130 and PR 129 beneath it are merged |
| UK Councils | `7fbe621` (15 December), Estate Kit 0.6.5. The dossier gate passes on all 296 profiles, mostly by stated absence: election schedule on 199, control 129, audit line 80, service links 269 | Draft PR 74 (contact address) |

The building is ahead. The bill season is not ready, and that is what this plan is for.

## 2. Work in order

| By | Work | Site | Who | Prompt |
|---|---|---|---|---|
| Now | Redirect www to the apex in Cloudflare; add both sites to Bing Webmaster Tools; send the test message for PR 74 (R341, R345) | Both | Tom | |
| Done 25 December | The 2027/28 page and release records: the settlement of 17 December, the Welsh date of 24 March 2027 (R881). PR 130, merge waits on Tom's yes | UKCT | Tom | A |
| 9 January | First measurement read, with the ten URL canonical sample (R768) | Both | Claude with Tom's Chrome | B |
| 9 January | Measure the dossier gate again, replace the UK Councils state note, add llms.txt (R882) | UKC | Claude | C |
| 15 January, day not confirmed | Public coverage page and the one line profile summary (R883) | UKC | Claude, Tom's yes | C4 in UK Councils `docs/CODEX-SESSIONS-2026-12-03.md` |
| 31 January | Settle which billing authorities exist on 1 April 2027. SI 2026/264 replaces Surrey's county and 11 districts with East Surrey and West Surrey (R884) | Both | Claude, Tom's yes before anything is published | D |
| 31 January | Canonical decision, on the January read (R886, section 3) | Both | Tom | |
| 31 January | Links from council and towns pages to the parish precept pages: 138 of 214 are not indexed (R888) | UKCT | Claude | E |
| 31 January | Estate Kit bump from a final tag (R889); the Shepway slug (R773); band page follow ups | UKCT first | Claude, Tom's yes | `docs/PROMPTS-2026-12-15-SEQUENCE.md` for the last two |
| Mid to late January | Whole site audits of both sites, overdue since 15 December, after the first read (R334, R339) | Both | Claude | Session A in `docs/PROMPTS-2026-12-15-SEQUENCE.md` |
| 1 to 5 February | February refresh: council links, then the sister snapshots, UK Places first. **UK Council Tax builds stop on 3 March (snapshots) and 4 March (links) without it** (R880) | Three sites | Claude, Tom's yes | Session 7 in `docs/PROMPTS-2026-12-03-SESSIONS.md` |
| When published: the consultation page says early 2027; the last ones came on 9 February 2026 | The final settlement and referendum principles report: the 2027/28 page and the settlement sentence on the Burnley game page, in the files `docs/STATE.md` names. Item C6b put the set the budget pages' figures here too, but those pages are a 2026/27 exercise and their loader refuses another year's rule, so settle that first | UKCT | Claude, Tom's yes | |
| 28 February | Levels day made ready: the menu file follows the edition, `/increases/` stays inside its allowance with a fourth year, the levels and precept day pages take the current design and are linked (R885) | UKCT | Claude, Tom's yes | F |
| 28 February | A levels day runbook for UK Councils (R887), and its kit move from 0.6.5 after the dossier (R779) | UKC | Claude, Tom's yes | F covers the first |
| First half of March | Burnley scenario game refresh after the budget papers; the full levels day rehearsal; composition refresh one on UK Councils (R778) | Both | Claude with Tom | Owed |
| 20 March | Freeze | Both | | |
| 24 March, 9:30 am | Welsh Government levels release; the MHCLG release is "March 2027 (provisional)". Runbook: `docs/D5-BUDGET-SEASON-2027.md` | UKCT | Claude with Tom | |
| Last week of April | Second links and snapshot refresh: a refresh checked on 1 to 5 February runs out on 3 to 7 May | Three sites | Claude | Session 7 again |
| After 6 May | Composition refresh two and an election schedule repin (172 printed schedules name 2027) | UKC | Claude, Tom's yes | |
| May to June | The reversal, unless section 3 brings it forward | Both | Tom | |

One page session at a time on each site.

## 3. Decisions waiting on Tom

| Ref | Decision | Recommendation | By |
|---|---|---|---|
| R886 | Bring the canonical reversal forward, so this site owns the bill pages before bills land, or keep May to June | Forward, if the January read shows the same pattern. Council pages here fell from about 5,600 Google impressions a day (16 to 18 November) to about 850 (15 to 17 December), then about 2,900 (21 and 22 December); UK Councils stayed near 2,900. The canonical is one possible cause; rankings moved too. If it stays, UK Councils needs R887 | 31 January |
| R884 | What the sites say about the Surrey districts from 1 April | None on substance. A session brings two sources first | 31 January |
| A1 | One age limit for sister snapshots: 90 days here, 60 in the kit | Keep 90 until levels day has passed. At 60, a February refresh would stop builds in early April | Before the kit link generator |
| T1, D7 | The tier rule for AI DOGE and Asylum Stats links; UK Food Hygiene links on council pages | An estate decision. Take both together | Before the kit link generator |
| I1 | Ideas before the freeze | I052 and I533 are already live, and I039 is on council pages. Decide only I039 on band pages and I601 (everything that moved, on release day) | 31 January |
| R1 | Fast track after a reviewer's data finding is fixed | Allow it once the same reviewer confirms the fix | When it next arises |
| M1 | The roundel for the marks | Judge `docs/design/marks/pair-2-ukct.svg` at favicon size | Before the freeze, or drop to summer |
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
