# State | UK Council Tax | 25 December 2026

- **Live:** main `a8c2126` (PR 128, Estate Kit 0.10.0 maps), 19 December. Before it PRs 125, 126 and 127 (kit charts, header and footer, league) on 18 December. 2,094 sitemap addresses.
- **Open:** PR 129 (documents, 24 December) and, stacked on it, draft PR 130: the 2027/28 page refresh (prompt A, R881, branch `feat/next-year-2027-28-refresh`, worktree `/Users/tompickup/wt/uct-next-year`) and one word on the Burnley budget game page. It is done and waits on Tom's yes. Merge 129 first.
- **Next:** `docs/PLAN-CURRENT.md` section 2, from the top. Prompts are in `docs/PROMPTS-2026-12-24.md`. First: the measurement read (prompt B, R768), between 2 and 9 January 2027.
- **Waiting on Tom:** the www redirect in Cloudflare, Bing Webmaster Tools, and section 3 of the plan. The large one is whether the canonical reversal moves before the bills.
- **Binding dates:** sister snapshots stop builds from 3 March 2027 and council links from 4 March; freeze 20 March; Welsh release 24 March, 9:30 am (gov.wales announcement page, read 25 December; the `-html` address in prompt A does not carry the date); Surrey's new councils 1 April; elections 6 May; reversal May to June unless brought forward.
- **2027/28 referendum principles:** a draft only, published 17 December 2026; the consultation closes at 11:59pm on 14 January 2027. The set pages keep their figures until the final report. When it is out, replace the `settlement` record in `src/lib/next-year.ts` as well.
- **Levels day is not ready:** `src/lib/site-frame.ts` stops the build once 2027/28 data lands, until `data/frame/ukcounciltax.json` is edited for the new year. The rehearsal script does not cover it. `/increases/` has 22,552 bytes left under its allowance and gains a year.
- **Estate Kit:** v0.10.1 is tagged and 0.10.2 is in draft. An uncommitted 0.10.1 trial sits in `/Users/tompickup/wt/uct-kit-0101`; read it before starting the bump, and do not build on it unread.
- **Decisions:** `docs/DECISIONS-2026-12-18.md`, `docs/DECISIONS-2026-11-19.md`, `docs/DECISIONS-2026-11-16.md`.
- **Held data:** all 14 registry reorganisation objects are unchanged and not rendered. Seats by party stay held here.
- **Measurement:** `docs/MEASUREMENT.md` has its first figures, read on 24 December. Search Console opens in Tom's signed in Chrome; no service account is needed.
- **Fast track:** the narrow scope of `docs/DECISIONS-2026-11-16.md`. Tokens, data, navigation and held fields stay outside it.
- **Merge trap:** every page pull request removes its own row in `scripts/lib/foundation.mjs`, so the second to merge conflicts there. Merge main in, never rebase, keep every removal, and wait for fresh hosted checks.
- **Local traps:** copy all of `data/raw/` from the main checkout into a fresh worktree before building. Take the build lock (`mkdir /Users/tompickup/wt/.uct-build.lock`). Build before `npm test`, since a stale `dist/` fails the towns, rankings and c1b tests; rerun with `--maxWorkers=2` before believing a timeout. Use a private browser copy (`PLAYWRIGHT_BROWSERS_PATH=$HOME/wt/<dir>`) and never two Playwright runs in one folder. Start `npx astro preview` on a free port and pass `E2E_BASE_URL`. In zsh write `"${ref}:path"`. The disk is nearly full (4 GB free on 24 December).
- **Game page trap:** `tests/fixtures/c1b-static-numbers.json` holds every number on the static Burnley, Birmingham and Coventry pages in order.
- **Design reference:** `docs/DESIGN-AUDIT-2026-11-15.md`. Session detail belongs in pull request bodies.
