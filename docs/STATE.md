# State | UK Council Tax | 3 December 2026

- **Main:** `2ddcd67`, fetched for C1. Publication is not verified by this session.
- **Open:** Dependabot PRs 115 to 118 and this C1 council payment links draft. Other page work runs separately.
- **C1:** GOV.UK Local Links Manager export of 2 December, downloaded once and checked by UK Places on 3 December; 311 checked payment links, including 263 English billing councils, 29 Scottish and 19 Welsh councils.
- **Expiry:** the 91 day rule now reaches 4 March 2027; its warning starts 17 February. Failed destinations remain absent.
- **Pin and merge order:** merge the UK Places C1 PR first, then repin this importer and data to its merge commit and rerun checks before merging this PR. UK Councils follows. No merge or deploy is authorised here.
- **Evidence:** the data carries the export URL, access time, export SHA-256 and UK Places file SHA-256 and commit. Changed destinations and failures are listed in the UK Places PR.
- **Held:** registry reorganisation remains unchanged and unrendered; seats by party remain held here. No charge, budget, collection or population source changes in C1.
- **Plan:** `docs/PLAN-CURRENT.md`; decisions of 19 November in `docs/DECISIONS-2026-11-19.md`. C1 does not change the page or design lane.
- **Next in the shared data lane:** UK Councils C2 after C1 merges, under T2 as recorded in its `docs/CODEX-SESSIONS-2026-12-03.md`.
- **Working rules:** one Astro build at a time using `/Users/tompickup/wt/.uct-build.lock`; Node 22.23.4; copy `data/raw/` from the main checkout before tests; check the PR description before opening it; browser suites run in hosted checks.
- **Handoff:** this PR's Progress and Handoff comments hold the exact head, commands, results and remaining repin.
