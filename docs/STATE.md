# State | UK Council Tax | 15 December 2026

- **15 December:** every line below was rechecked against GitHub on this date, except the trap lines, which are carried from 3 December.

- **Live:** main `a2f5cca` (Dependabot PRs 115 to 118, merged 15 December, each release green). Before them: PR 123 (`b1b87a8`, band headline block, 13 December), PR 121 (`de816ca`, Tier 2 part two), PR 119 (`2ddcd67`, sister snapshots). Palette B (Estate Kit 0.6.5) on every page since PR 104.
- **This PR (122):** council payment links from the GOV.UK Local Links Manager export of 2 December, checked by UK Places on 3 December and pinned to UK Places merge commit `90e75b9` (PR 59); file SHA-256 `2f5fe752...` unchanged from the reviewed branch head. 311 payment links (England 263, Scotland 29, Wales 19). The 91 day rule now reaches 4 March 2027; warning from 17 February. Links GOV.UK lists but whose council site refused the automated check (HTTP 403, 51 of them) stay absent under the existing method; whether to keep them is an open method question in UK Places.
- **Open:** prompts PR 120 (draft, the Codex sequence of 15 December in `docs/PROMPTS-2026-12-15-SEQUENCE.md`).
- **Upstream, merged 15 December:** UK Places 57, 58 and 59 (registry sister keys from dated sitemaps; UK Elections pages kept only where ward codes confirm them; council links rerun). UK Elections 240 (verified election schedules for C2).
- **Live fault until session 4a:** the Surrey Heath council page links UK Elections `/seats/surrey/`, the Surrey County Council page. The UK Places registry no longer carries it; the registry refresh removes it here.
- **Next:** registry refresh from UK Places on both sites (session 4a), then the Codex order in `docs/PROMPTS-2026-12-15-SEQUENCE.md`.
- **Plan:** `docs/PLAN-CURRENT.md`, revised 3 December; open decisions R1, A1, T1, D7, I1 in section 5.
- **Estate Kit:** `v0.6.5` tagged. Kit PR 35 (family footer) merged 13 December, untagged. PR 36 (link generator) open.
- **UK Councils:** main `8bbaa60` (refresh PR 85 and Dependabot 75 to 78, 15 December).
- **Held data:** all 14 registry reorganisation objects unchanged and not rendered. Seats by party stay held on UK Council Tax.
- **Merge trap:** every page pull request removes its own row in `scripts/lib/foundation.mjs`, so the second to merge conflicts there. Merge main in (never rebase, no force push without asking), keep every removal, and wait for fresh hosted checks.
- **Fast track:** granted 16 November in the narrow scope of `docs/DECISIONS-2026-11-16.md`. Tokens, data, navigation and held fields stay outside it.
- **Binding dates:** dossier mid January 2027; council links stop the build on 4 March 2027 once this PR is live (10 February before it); sister snapshots stop the build from 3 March; restyle must list by end of February; freeze 20 March; levels day late March; reversal May to June 2027.
- **Working rules (plan section 7):** the eight page reference sheet in every page PR, dark first; gates once on the final head; no colour value in a page PR; `npm run check:pr-body` before a description is opened or edited; documents ride with the work they describe.
- **Local traps:** copy all of `data/raw/` from the main checkout into a fresh worktree before building or testing; take the build lock (`mkdir /Users/tompickup/wt/.uct-build.lock`) for a full build; start `npx astro preview` yourself on a free port and run Playwright with `E2E_BASE_URL`, then stop it. A stale `dist/` fails the towns, rankings and c1b tests in `npm test`: build first. Rerun `npm test` with `--maxWorkers=2` before believing a timeout. In zsh, write `"${ref}:path"` for git show, never `$ref:path`.
- **Header trap (W5):** the drawer panel is `position: fixed` inside the sticky bar, so the bar must not take `backdrop-filter`, `transform` or `filter`, which would make it the panel's containing block.
- **Game page traps:** the c1b fixture (`tests/fixtures/c1b-static-numbers.json`) holds every number on the static Burnley, Birmingham and Coventry pages in order, header and footer excluded.
- **Design reference:** `docs/DESIGN-AUDIT-2026-11-15.md`; the decided header mock `docs/design/header-round/option-b.html`. Session detail belongs in PR bodies.
