# Prompts | One Codex sequence for UK Council Tax and UK Councils | 15 December 2026

Written in Claude Code on 15 December 2026 at Tom's request ("sequential codex sessions preparing for each ... get stuff live and prioritise"). One Codex chat at a time, in the order below. Each prompt is pasted whole into a new chat, started from the repository's project in the Codex app where possible. Each has a gate; a session whose gate fails changes nothing and says which part failed. Nothing here authorises a merge, tag or deployment.

This file supersedes the order in `docs/PROMPTS-2026-12-03-SESSIONS.md` and in UK Councils `docs/CODEX-PROMPTS-2026-12-03.md` (draft PR 82). The prompt texts in those two files still stand and are cited, not copied.

## State on 15 December 2026

- Live: UK Council Tax main `b1b87a8` (PR 123, band headline). UK Councils main `98cad94` (PR 84, refresh date stamp). The UK Councils weekly refresh of 14 December passed and opened PR 85 (AI DOGE summaries: Ipswich 2026/27, five months, 4,398 records, matching the AI DOGE summary file generated 12 December).
- Waiting on Tom to merge, all with green checks: UK Council Tax Dependabot 115 to 118 (117 before 118); UK Councils Dependabot 75 to 78 (77 before 78) and refresh PR 85; UK Places 57, then 58, then 59 (59 is draft).
- A live fault: UK Council Tax's Surrey Heath page links UK Elections `/seats/surrey/`, the Surrey County Council page. UK Councils fixed this in PR 81. Here it is fixed by UK Places PR 58 and session 4 (registry refresh).
- The dossier gate (mid January 2027): the election schedule (C2) is the largest gap, 70 of 296 profiles on 20 November. UK Elections PR 240 carries the verified years and has failed `validate` since 3 December.
- UK Council Tax council payment links are checked 11 November and stop the build on 10 February 2027; PR 122 moves that to 4 March once repinned.
- Worktrees: tidied on 15 December. Left: `~/wt/uct-council-links-2026-12` (PR 122), `~/wt/ukc-local-links-2026-12` (UKC PR 83), `~/wt/uke-next-elections-2026-12` (UKE PR 240), `~/ukcouncils-pound` (Public Pound draft), `~/wt/uct-prompts-2026-12` (this file).

## Done in Claude Code on 15 December 2026, later the same day

Tom asked for the gaps to be closed ("close the UKCT and UKC gaps you've just said"). Sessions E, R and 4a, and U1, were done in Claude Code, not Codex. Codex starts at session A.

- E: UK Elections PR 240 merged with main (by-election freshness tests were main's own); merged and deployed as `62c9b99`. UK Places 57, 58 and 59 merged and deployed; UK Places main `90e75b9`.
- R: UK Council Tax PR 122 repinned to UK Places `90e75b9` and merged. UK Councils PR 83 repinned and merged. The elections repin is UK Councils PR 87: 199 printed schedules (174 before), with each record's own read date from the UK Elections provenance file.
- 4a: UK Councils PR 88 and UK Council Tax PR 124. One field changes: Surrey Heath's UK Elections link becomes null. Both files have SHA256 `f02e5a42...`. Hull and Lincoln keep their links.
- U1: UK Councils PR 86 merged and deployed.
- Recorded for UK Places, not acted on: its link collector drops links that answer HTTP 403. All five dropped in the 59 run (Wiltshire, Fenland, New Forest, Boston, Lewes) are bot blocks on pages GOV.UK lists as supported. Main dropped 43 such links in November and this run drops 51. Whether to keep a 403 link the GOV.UK export lists is a method question for a UK Places session.

So in the order below, rows 1, 3 and 4 are done. C3's gate (UK Councils PR 83 merged) is met. C4's gate is met once PR 87 merges.

## Order

| # | Session | Repositories | Gate | Why this place |
|---|---|---|---|---|
| 1 | E: UK Elections PR 240 to green | ukelections | None | Unblocks C2, the dossier's largest gap, due mid January |
| 2 | A: Whole-site audits R339 and R334 | Reports (read only on the sites) | None | Due 15 December; its ranked fix list checks this order |
| 3 | R: Repin after merges | ukcounciltax, ukcouncils | UK Places 59 and/or UK Elections 240 merged | Pins must name a publisher's main commit before 122 and 83 can merge |
| 4 | 4a: Registry refresh | ukcouncils, ukcounciltax | UK Places 57 and 58 merged and deployed | Fixes Surrey Heath and the sister keys on both sites |
| 5 | C3: UK Councils upkeep and gate re-measure | ukcouncils | UKC PR 83 merged; step 3 on or after 16 December | Measures the dossier gate after the defaults moved |
| 6 | B: Band page follow-ups from PR 123 | ukcounciltax | No other UK Council Tax page PR open | The two offers left on PR 123 |
| 7 | C4: Profile summary line and coverage page | ukcouncils | C2's UK Councils repin merged (after R) | T4 decided yes on 3 December |

Later, each with its own gate and prompt already written: 4b and 4c Shepway slug (after 4a), 6 help and position (Tom's yes to I1), 5 and C5 kit link generator (kit PR 36 tagged, A1 and T1), 7 February refresh (1 to 5 February 2027), C6 composition refresh (1 to 20 March 2027).

Not Codex: U1, the UK Councils skin adoption (T6, design review), is a Claude session. It writes UK Councils templates, so it runs when no UK Councils Codex session is open (between 5 and 7, or after 7).

## Standing block

The standing block in `docs/PROMPTS-2026-12-03-SESSIONS.md` (branch `docs/prompts-2026-12-03`, or main once PR 120 merges) applies to every session here. Each prompt tells the session to read it. Read it with:

```text
git -C /Users/tompickup/ukcounciltax fetch -q origin && git -C /Users/tompickup/ukcounciltax show origin/docs/prompts-2026-12-03:docs/PROMPTS-2026-12-03-SESSIONS.md
```

(use `origin/main:` in place of `origin/docs/prompts-2026-12-03:` if that branch no longer exists).

## 1. E: UK Elections PR 240 to green

```text
Task E: bring tompickup23/ukelections PR 240 (C2, verified council election schedules) to green checks without changing its findings.

Read first: the standing block (git -C /Users/tompickup/ukcounciltax show origin/docs/prompts-2026-12-03:docs/PROMPTS-2026-12-03-SESSIONS.md, section "Standing block"); its UK Council Tax build traps do not apply here, its writing, data, pull request and defaults rules do. Then the ukelections CLAUDE.md, and PR 240's body and comments.

Where. Resume the existing worktree /Users/tompickup/wt/uke-next-elections-2026-12, branch data/next-elections-verify-2026-12 (head 1f537dc on 15 December). Never create a second one.

Gate. None. If PR 240 is already merged or closed, stop and say so.

Work.
1. git fetch, then merge origin/main into the branch (never rebase, never force push). Main has gained by-election results PRs 241 and 245 since the branch was cut. Resolve any conflict by keeping main's by-election records and the branch's schedule records; list each conflicted file in a Progress comment.
2. Run the repository's validate command locally. For each failing test, say in a Progress comment whether it fails on origin/main too. A failure that is on main as well is recorded with its evidence and not fixed here. A failure this branch causes is fixed in the branch's own files only.
3. If a fix would change a verified year, a source quote, a read date or the Surrey Heath and Surrey identity correction, do not make it: record it under "Questions and defaults taken".
4. Restate the counts table in a comment if any count moved after the merge (it should not).

Done when the hosted validate check passes on the final head and a Handoff comment gives the head, each check, and that Tom's merge of 240 is next, followed by session R.
```

## 2. A: Whole-site audits R339 and R334

```text
Task A: the whole-site audits of ukcounciltax.co.uk (roadmap R339) and ukcouncils.co.uk (R334), due on or after 15 December 2026.

Read first: the standing block (git -C /Users/tompickup/ukcounciltax show origin/docs/prompts-2026-12-03:docs/PROMPTS-2026-12-03-SESSIONS.md); its writing, data and defaults rules apply. Then, at Reports origin/main: Website_Audits/ukcounciltax.co.uk_2026-11-03.md, Website_Audits/ukcouncils.co.uk_2026-11-03.md, their _scorecard.csv, _actions.csv and _competitors.csv files, Website_Audits/ukcouncils_ukcounciltax_plan_2026-11-18.md, and the R334 and R339 rows of Website_Audits/roadmap.csv. Then docs/STATE.md and docs/PLAN-CURRENT.md on both site repositories' origin/main, and /Users/tompickup/ukcounciltax/docs/PROMPTS-2026-12-15-SEQUENCE.md from origin/docs/prompts-2026-12-03.

Where. Reports repository, new worktree /Users/tompickup/wt/reports-audit-2026-12, branch audit/uk-council-sites-2026-12 from origin/main. Read only on both sites: no change to either site repository.

Gate. None.

Work.
1. Rate every dimension of the 3 November scorecards afresh for each site, from the live sites and their repositories on 15 December. Both sites changed a great deal since 3 November (UK Council Tax: budget game, towns pages, league tables, palette B, header W5, Tier 2 citations, band headline; UK Councils: dossier profiles, seats by party, Exceptional Financial Support, audit rows, sister links). Each score names its evidence: a URL with what was seen, or a file and line.
2. Check, on the live sites: every page type at 375 px for horizontal overflow; the source line or calculation note near every amount on a sample of five pages per type; sister and payment links on ten council pages each (Surrey Heath among them: its UK Council Tax page is known to link UK Elections /seats/surrey/, record it); structured data on one page of each type; sitemap and robots; the CSP header against docs/RELEASE.md; page weight of the five heaviest pages. Do not run load tests or anything that sends many requests: at most one request a second.
3. Write Website_Audits/ukcounciltax.co.uk_2026-12-15.md and Website_Audits/ukcouncils.co.uk_2026-12-15.md in the form of the 3 November files, with new dated scorecard and actions files beside them. Each actions file ranks its fixes P0 to P3 and maps each to a row of the order table in PROMPTS-2026-12-15-SEQUENCE.md, or says "new" where no session covers it.
4. In roadmap.csv change only rows R334 and R339: status to done with today's date and the file names, and the next audit date before the 2027/28 bill season (by 1 March 2027). The file has mixed CRLF and LF line endings: edit those two rows with a script that keeps each line's own ending, and show git diff --stat proves two lines changed.
5. Findings about figures are checked against the primary source before they are written as faults. A figure you cannot check is written as "not checked" with the reason, never as wrong.

Done when the Reports pull request is open as a draft with a Handoff comment that lists the P0 and P1 items for each site, and the order table changes, if any, you recommend.
```

## 3. R: Repin after merges

```text
Task R: repin the copied sister data to publisher merge commits.

The prompt is section "R. Repin after merges" of /Users/tompickup/ukcouncils docs/CODEX-PROMPTS-2026-12-03.md: read it with git -C /Users/tompickup/ukcouncils fetch -q origin && git -C /Users/tompickup/ukcouncils show origin/docs/codex-prompts-2026-12-03:docs/CODEX-PROMPTS-2026-12-03.md. Follow it, with these corrections of 15 December:

- The UK Places branch of session C1 is data/local-links-rerun-2026-12, PR 59. The UK Elections branch of C2 is data/next-elections-verify-2026-12, PR 240.
- UK Council Tax PR 122 (branch data/council-links-2026-12, worktree /Users/tompickup/wt/uct-council-links-2026-12) also edits docs/STATE.md. Merge origin/main into it first (never rebase), then reconcile docs/STATE.md: keep main's lines, and change only the Live, Open and Next lines to describe this PR.
- UK Councils PR 83 is in /Users/tompickup/wt/ukc-local-links-2026-12. Resume there.
- Read the standing block of the UK Council Tax prompts (git -C /Users/tompickup/ukcounciltax show origin/docs/prompts-2026-12-03:docs/PROMPTS-2026-12-03-SESSIONS.md) and apply it to the UK Council Tax part.

Done when each consumer pins a commit on its publisher's main, hosted checks pass on every head, and one Handoff comment per pull request says the merge order: UK Council Tax 122, then UK Councils 83, then the elections repin.
```

## 4. 4a: Registry refresh

```text
Task 4a: registry refresh from UK Places on UK Councils and UK Council Tax.

The prompt is section "Session 4a: registry refresh" of git -C /Users/tompickup/ukcounciltax show origin/docs/prompts-2026-12-03:docs/PROMPTS-2026-12-03-SESSIONS.md. Follow it, with these additions of 15 December:

- After the refresh, the UK Council Tax Surrey Heath page (E07000214) must no longer link https://ukelections.co.uk/seats/surrey/. If it still does, say why in a Progress comment and do not fix it by hand.
- Kingston upon Hull and City of Lincoln regain their UK Elections links if UK Places PR 58 restored them: list both outcomes.
- If session R's pull requests are still open, do not edit a file they edit; stack nothing on them.
```

## 5. C3: UK Councils upkeep and gate re-measure

```text
Task C3: llms.txt, Dependabot checks and the dossier gate re-measured.

The prompt is section "C3. Upkeep and gate re-measure" of git -C /Users/tompickup/ukcouncils show origin/docs/codex-prompts-2026-12-03:docs/CODEX-PROMPTS-2026-12-03.md. Follow it, with these changes of 15 December:

- Dependabot 75 to 78 were assessed safe on 10 December. If any is still open, rerun its checks locally only if its head changed since 10 December, and comment the result; otherwise skip it.
- Report the C2 election schedule count from the built site, before and after any elections repin that has merged, against 70 of 296 on 20 November.
- Commit /Users/tompickup/ukcouncils/docs/CODEX-SESSIONS-2026-12-03.md (untracked in the main checkout on 15 December) into this branch if it is not already on origin/main, unchanged.
```

## 6. B: Band page follow-ups from PR 123

```text
Task B: two follow-ups offered on UK Council Tax PR 123 (band pages headline block).

Read first: the standing block (git -C /Users/tompickup/ukcounciltax show origin/docs/prompts-2026-12-03:docs/PROMPTS-2026-12-03-SESSIONS.md) and follow it throughout; then PR 123's body and review comment, src/components/BandRegions.astro and src/pages/council-tax/[slug].astro.

Gate. No other open UK Council Tax pull request edits src/pages/council-tax/ or src/components/Band*. If one does, stop.

Where. /Users/tompickup/wt/uct-band-followups, branch feat/band-followups from origin/main.

Work.
1. At 390 px, put the ten and twelve instalment cards side by side, saving about 450 px of height, if both stay readable at 200 per cent text (use a container query, as W9 did). If they do not, leave them stacked and record why.
2. The card on the seven bands other than D that says no average figure is published: do not remove it. Capture the band A page at 390 and 1440 with and without the card (the "without" capture from astro dev with the card hidden locally, never committed) and put both in the PR for Tom.
3. Band and region pages share [slug].astro: a <style> in a component used there is inlined in all 17 pages. Name every page that differs in "Pages allowed to differ".
4. No figure, colour value or text change beyond the layout.

Done as the standing block says.
```

## 7. C4: Profile summary line and coverage page

```text
Task C4: the one line profile summary and the public coverage page on UK Councils.

The prompt is section "C4. Profile summary line and coverage page" of git -C /Users/tompickup/ukcouncils show origin/docs/codex-prompts-2026-12-03:docs/CODEX-PROMPTS-2026-12-03.md. Follow it. Its gate (C2's UK Councils repin merged) is checked on origin/main, not on a branch. Decision T4 was taken on 3 December ("All as recommended").
```
