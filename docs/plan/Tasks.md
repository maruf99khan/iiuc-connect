# Tasks: what is done and what is not

The one list of work. Agreed on 4 December 2026 (D-064). Where another plan disagrees, this file wins.

**Current direction · 19 December 2026 · D-094.** [PRD v2.0](product-audit/FINAL-PRD.md) governs future behavior. Help verified CSE members find relevant people, act on opportunities and sustain professional relationships across graduation. Pre-defense target 16 January 2027. Earlier dates, the December feature freeze and prior scope checklists below are historical where superseded. D-071, O2 and O6 still apply.

**Version 2 · 22 December 2026 · D-097.** Local implementation is underway on `ui-audit` at `eb6a372`. [Recovery and checks](../evidence/2026-12-22_v2-recovery.md) supersede the planning-only status below.

- [x] Save the [design plan](Page_Design_Plan.md) and [Antigravity prompts](Antigravity_Prompts.md) for individual assignments. [Coverage](../evidence/2026-12-22_prompt-check.md) checked on `ui-audit`. Implementation is paused pending the owner's choice of task, starting with L1.1.
- [x] **Landing page redesign (Hero Option A + L3–L6; preserving `GlobeHero` & `TrustStack3D`).** Restored original centered-globe hero with Option A 3-line caption (`Find your people` / `at IIUC.` / `Build what's next.`), kept `#globe` and `TrustStack3D` intact per owner direction, and redesigned L3 (`how-it-works-stage.tsx`), L4 (`demos.tsx` + `app/page.tsx`), L5 (`audience-spotlight.tsx`), and L6 (FAQ + `site-footer.tsx`). Typecheck, focused ESLint, 523 unit tests, `e2e/landing.py` (36/36), and 13/13 landing browser/axe checks passed. [Evidence](../evidence/2026-12-25_landing-redesign/README.md).
- [x] **Site-wide motion restoration, section spacing, and Public/Auth/Member/Admin UI redesign pass (`ui-audit`).** Restored lively motion on Windows laptops (`html[data-motion="reduce"]`), fixed Suspense skeleton `data-entered` blocking signed-in entrances/motifs, kept Chat fast & minimal (preserving staged `app/(app)/chat/*`), added section breathing room, fixed `Announcements` header wrap, light-mode navbar/admin/profile tokens, and Dashboard sliding tabs. Typecheck, focused ESLint, 523 unit tests, `test_animations.py` (11/11), `e2e/landing.py` (36/36), `verify_public_auth.py` (24/24), and `verify_member_redesign.py` (33/33 real checks, 0 axe serious/critical) passed. Evidence: [Public & Auth](../evidence/2026-12-25_public-auth-redesign/README.md), [Member & Motion](../evidence/2026-12-25_member-redesign/README.md). Admin live-browser QA and `npm run build` remain to be run when ready.

- [x] Verify member filters, keyboard focus, phone text resizing and return from a member profile. Fix the dashboard account label and carousel contrast. Typecheck, 523 tests and targeted Chromium checks passed locally.
- [x] Compare staged and working chat, check five relocated admin files and correct admin count handling. [Parity evidence](../evidence/2026-12-22_v2-parity.md) covers simulated member guards and isolated UI checks.
- [~] Verify pending-member access against an approved database fixture. Application checks passed with simulated data. Hosted row policies remain unverified here.
- [x] **Closing QA, polish, and independent `reviewer` (Rounds 1–2) + `qa` gates on `ui-audit`.** Fixed 3D coverflow side-card clicks + focus pause + roving tab keys, exposed site-wide `Reduce motion` toggle across all pages including `/` (`GlobeHero` wired to `displaychange`), surfaced `help_requests` errors in `/sessions`, fixed light-mode tokens on `CommandPalette` & `.campus-spark`, aligned all 26 route `<Suspense>` skeletons including `ChatSkeleton`, and passed Round-2 independent review on Option B's hardened SQL/RLS (`20261222000100_chat_delete_body.sql`). Verified `npm run lint` (0 errors), `npm run typecheck`, `npm test` (523/523), `npm run build` (42/42 routes), `e2e/landing.py` (36/36), 20/20 fix checks, and 7/7 landing motion & 320px checks. Evidence: `docs/evidence/2026-12-25_closing-qa/`.
- [x] **Applied Option B hardening migration `chat_delete_body` (`20261225185413`) to hosted Supabase `zhogqnudiosaqihzvkiq`** on explicit owner approval (`chat_soft_delete` was already applied 16 Dec). Verified live RLS policies, `SELECT`-only authenticated grants on `public.chat_messages`, and `get_advisors(security)` (0 `ERROR`s, 0 mutable `search_path` warnings). Found 5 legacy soft-deleted rows with non-empty `body` — now hidden by RLS and untouched in storage pending separate owner approval if wiping is desired. CI `database` pgTAP (`026_group_chat.test.sql`, `023_rule_gaps.test.sql`) will verify fresh migration replay on push/PR.

**Earlier plan · 19 December 2026 · D-096.** The owner selected the [second directory study](../evidence/2026-12-19_network-studio/README.md). The [free component catalogue](product-audit/COMPONENT-CATALOGUE.md) and [page-by-page rollout](product-audit/V2-ROLLOUT.md) are ready. Next, review the rollout and approve the first implementation step. Begin with preserving all chat versions and comparing the five changed admin files before reconciliation. No application edits, E8, Task 5, migrations, recruitment or release in this planning pass.

## How this list works

- **Status:** `[ ]` not started · `[~]` being worked on · `[x]` done · `[!]` waiting for someone (who is named).
- A task is at most about half a day and ends in something that can be checked. If it grows, split it.
- **Done** means: its tests were seen to fail first where it has tests, all checks pass, phone width and empty, loading and error states were looked at, and the last column names the proof. "Built" is not "live": a phase is live only after its release task.
- One task is worked on at a time. The status changes in the same commit as the work.
- New ideas go to "After the pre-defense", not into a phase.

**Tools, unless a task says otherwise:** pgTAP in CI for every database change (red first); Vitest for logic; Playwright scripts in `e2e/` with the lasting test accounts, 375 px, with axe; Supabase migration, types and security advisors; the `reviewer` and `qa` agents once per phase; `impeccable` only for a new screen's polish; context7 for library questions.

## Where we are

Browser foundation check (17 Dec, `ui-audit`): authenticated dashboard screenshots and tool-capability proof are saved in `docs/evidence/2026-12-17_browser_infrastructure.md`. Task 5 UI work is paused; dashboard axe findings, tablet layout, group-fixture eligibility and empty/loading/error states remain open. The existing chat index conflict is preserved.

| Phase | By | State |
|---|---|---|
| Built before this list | 4 Dec | Live |
| A. Safe basics | 11 Dec | Live since 4 December. Only the contact address (O7) is missing |
| T1. First test with people | 11 Dec | Kit ready. Waits for the supervisor (O2) and five people |
| B. Written help | 18 Dec | B3 to B7 built and checked on `sprint-help`. Not live: the release waits for the owner |
| C. Last features and second test | 25 Dec | C1 to C4 live since 5 December. The second test (C5) waits for people |
| D. Evidence, report, defense | Pre-defense, about early January | Not started |

## Already live

- [x] Accounts, password reset, email confirmation
- [x] Verification with ID check, batches and sections (D-060), students becoming graduates (D-062)
- [x] Profiles, search by word and meaning, filters (D-029, D-045, D-055)
- [x] Mentoring: times, requests, sessions, feedback, reminders, closing (D-062)
- [x] Jobs, applications, CVs (D-022, D-025)
- [x] Events and workshops with approval, seats, waiting list (D-061)
- [x] Notices in the site; email sender built (waits for O1)
- [x] Nightly deletion of old ID documents and CVs (D-063)

## A. Safe basics (by 11 December)

Design: `docs/superpowers/specs/2026-12-04-safe-to-open-design.md`, sections 1 to 5, as changed there on 4 December.

| | # | Task | Finished when | Needs | Proof |
|---|---|---|---|---|---|
| [x] | A1 | Privacy option, database: visitors read no profile; "Everyone" is refused | A visitor and an unverified member read no one; old values are moved | | `001`, `003` in CI run 47297677074; `docs/evidence/2026-12-04_privacy_checks.txt` |
| [x] | A2 | Privacy option, screens: two choices; privacy, About, help and landing texts | No text promises the old option | A1 | `e2e/privacy.py`, 14 of 14; same evidence file |
| [x] | A3 | Suspension, database: status, record that cannot be edited, suspend and lift | Access, search, mentoring, events and jobs all stop; only admins can do it, never to themselves or an admin | A1 | `019` (78 checks) in CI run 47299218918; `docs/evidence/2026-12-04_suspension_checks.txt` |
| [x] | A4 | Suspension, admin controls on the member page | An admin suspends and lifts with a reason, on a phone | A3 | `e2e/safety.py`, 52 of 52 in run 47302137198; `docs/evidence/2026-12-04_suspension_screens_checks.txt` |
| [x] | A5 | Suspension, what the member sees | Reason and whom to contact; nothing else of other people | A3 | same run and file |
| [x] | A6 | Reports, database: member, job, event; limits; admin notice | The reported person can learn nothing; an admin never sees reports about themselves | A3 | `020` (57 checks) in CI run 47307671246; `docs/evidence/2026-12-04_reports_checks.txt` |
| [x] | A7 | Report form on member, job and event pages | Sent from a phone in under a minute; second report is refused in plain words | A6 | `e2e/safety.py`, 93 of 93 in run 47309784383; same file. Not timed with a person |
| [x] | A8 | Admin queue for reports, and closing a job | Read, act, close with a note; number waiting on Home | A4, A6 | same run and file |
| [x] | A9 | Delete my account, database: password checked there, others told, last admin refused | Rows gone, names cleared, wrong password changes nothing | A3 | `021` (51 checks) in CI run 47329115309; `docs/evidence/2026-12-04_delete_account_checks.txt` |
| [x] | A10 | Delete my account, screen | Says what goes, asks for the password, signs out | A9 | `e2e/safety.py`, 123 of 123 in run 47329673170; same file |
| [x] | A11 | Rules page, linked from sign-up, footer and report form | Public, short, readable | | same run and file. The supervisor has not read it |
| [x] | A12 | Check the whole phase: `e2e/safety.py`, `reviewer`, `qa`, all earlier scripts that touch these pages | No blocking finding open | A1 to A11 | 14 browser scripts in run 47339615613, 867 database checks in CI run 47339607874, review passed on the second round; `docs/evidence/2026-12-04_phase_a_checks.txt` |
| [x] | A13 | Release phase A | **Owner's yes**, O7, the function `send-emails` deployed again (new notices), database types generated again, migrations on the hosted database, `main` green, live site looked at | A12 | Merge `b749f42`, CI run 47354693712; `docs/evidence/2026-12-04_phase_a_release.txt`. Released without O7 |

## T1. First test with people (by 11 December)

On the site as it is now, with the made-up members.

| | # | Task | Finished when | Needs | Proof |
|---|---|---|---|---|---|
| [x] | T1.1 | Rehearse the testing kit on the live site: every task card, dates of slots and events, accounts | Every card can be finished; faults fixed or listed | | `e2e/uat.py`, 28 of 28 in run 47359954087, in a throwaway database with the same code and made-up data; accounts, times and search checked on the hosted one; `docs/evidence/2026-12-04_testing_kit_checks.txt`. The faults are listed in the kit, section 4 |
| [x] | T1.2 | Shorten the kit to what five people can do in 40 minutes | The cards and the sheet agree | T1.1 | `docs/uat/`, D-069, same file. 34 minutes by adding up; not timed with a person |
| [!] | T1.3 | Run it with 5 people, after one practice session with a friend. Start with section 2 of the kit. **Maruf and Minhajul** | Five filled sheets and signed consent forms | T1.2, O2 | |
| [ ] | T1.4 | Score it and rank the problems | Scores file and a list, worst first, added to B1 | T1.3 | |

## B. Written help (by 18 December)

| | # | Task | Finished when | Needs | Proof |
|---|---|---|---|---|---|
| [ ] | B1 | Fix what the first test and the ten talks showed (split into B1a, B1b and so on) | Every problem that stopped someone is fixed | T1.4, O3 | |
| [x] | B2 | Design written help on one page: kinds of request, the graduate's four answers, limits. Booking stays as it is | **Owner's yes**, including the database change | O3 | `docs/superpowers/specs/2026-12-05-written-help-design.md`; owner said "Yes, build it" on 5 December, before the talks (D-077) |
| [x] | B3 | Written help, database | Limits, expiry and who may read are proven; mentoring file 005 unchanged and passing | B2  | `024_written_help` 72/72 and all 970 assertions on the local copy of the database, seen failing first; 005 unchanged. `docs/evidence/2026-12-05_written_help_db.txt`; CI run 47524546748. Not live |
| [x] | B4 | Written help, the student's form on the member page | Clear request sent from a phone | B3 | `e2e/written_help.py` at 375 and 320 px, browser run 47524600908; `docs/evidence/2026-12-05_written_help_checks.txt`. Not live |
| [~] | B5 | Written help, the graduate's screen: answer, offer a time, suggest someone, not now | Answered from a phone in two minutes | B3 | Built; same run: answered, suggested, not now at 375 px. Left: time it with a person (C5). Not live |
| [x] | B6 | Written help, notices and emails, "was this useful?" | Both sides told; the answer is stored for the thesis | B4, B5 | `024_written_help` and the same run. Email texts reach mail only after the function is redeployed. Not live |
| [x] | B7 | Home: what needs your answer comes first | One list from mentoring, help, jobs, events; empty state says what to do | B5 | `lib/home/waiting.test.ts`, seen failing first. Run 47526367123 (all 16 passed) measures that the first waiting item is above the bar at 375 px; screenshot looked at. Not live |
| [x] | B8 | Check and release written help and Home | As A12 and A13, with the **owner's yes** | B3 to B7 | **Released 10 Dec on the owner's yes** (merge `601b17b`; hosted: 3 migrations applied first, 79/79 and 57/57 on hosted, `send-emails` v3). QA in the app found two wordings, fixed. Written help is off for every graduate until they switch it on. Seen live by nobody yet |

## C. Last features and second test (by 25 December)

| | # | Task | Finished when | Needs | Proof |
|---|---|---|---|---|---|
| [x] | C1 | Closing date on jobs, database: closes by itself | Old jobs keep working | B8 | `022_job_closing`; 22 files, 898 tests in CI run 47519513432 (af6517e). Live since 5 December |
| [x] | C2 | Closing date on jobs, screens | Shown on lists and pages, in Dhaka time | C1 | `e2e/jobs.py` 49/49 and all 15 browser scripts in run 47519523149 (af6517e). `docs/evidence/2026-12-05_job_closing.txt`. Live since 5 December |
| [x] | C3 | Extend the made-up data so slots, events and jobs last until the defense | Nothing on the site has run out | C2 | `supabase/demo/demo_later.sql`, run on the hosted database; events to 30 January. `docs/evidence/2026-12-05_demo_until_defense.txt` |
| [x] | C3a | Database assertions for rules that no test noticed when they were broken | Each new assertion is seen to fail on a planted fault | | `023_rule_gaps`, 11 of 12 seen to fail; 22 files, 898 tests in CI run 47519513432. `docs/evidence/2026-12-05_rule_gap_tests.txt` |
| [x] | C3b | Large text on a phone: audit faults B1, B2 and B3 (header, tab bar, pager, titles) | Nothing cut off at 32 px text on 375 px, or at 320 px | | `e2e/zoom.py` 72/72 locally, failing first; browser scripts run 47519523149. `docs/evidence/2026-12-05_large_text.txt`. Live since 5 December |
| [x] | C3c | Motion cannot be stopped (audit fault B5, WCAG 2.2.2). **Owner approved** reversing D-043 on 15 December (D-089) | A way to stop the moving parts and respect `prefers-reduced-motion` | | `D-089` (uncommitted on `main`): `useReducedMotion()` restores real `prefers-reduced-motion` matching, `GlobeHero` stops auto-spinning, `EventsAndJobsCarousel` adds Pause/Play + respects reduced motion, `globals.css` stops infinite loops while keeping state transitions, `e2e/landing.py` updated |
| [x] | C3d | Review of the whole frontend and the faults it found (asked for on 6 December). Branch `sprint-polish`, not released | Browser scripts pass in CI; release with the **owner's yes**. A person still has to look at the signed-in pages | | Public pages: axe 13 cases to 0, 432 unit tests, `e2e/landing.py` 0 failed. CI 47562041557 and all 15 browser jobs in 47562053933 passed at `bb8c8d6` (`ui_audit` 0 problems on 26 routes). No person has looked at the signed-in pages. Released on 6 December on the owner's yes. `docs/evidence/2026-12-06_frontend_review.txt` |
| [x] | C3e | Audit of the whole repository and its fixes (10 December): a cap on files per member, purge that clears a backlog, old notices deleted | Findings fixed or listed | | Commit `e5542d4`; browser run 48391288877, 17 of 17; `docs/evidence/2026-12-10_audit_fixes.txt`, D-079. Migration and function applied to the hosted database before release. The cap was seen in a rolled-back test only, no pgTAP file |
| [x] | C3f | One motion language across the app (13 motions, D-081), branch `motion-refine` | Browser scripts pass in CI; merge with the **owner's yes** | | `docs/evidence/2026-12-13_motion.txt`, run 49036246705. Merged into `main` on 13 December, owner's yes |
| [x] | C3g | Performance review against a list of 33 speed measures (owner, 13 December), and the gaps it found (D-080) | Each measure marked done, fixed or declined with a reason; all 18 browser scripts pass | | All 18 browser scripts (run 49031563588) and CI (49031559141) passed at `3c6c0e3`; `docs/evidence/2026-12-13_performance_review.txt`. Not live |
| [x] | C3h | Audit of every feature and its fixes (14 December), branch `audit-fixes`: Announcements reachable from Home on a phone, no false "Cancelled." for a request that had already run out, written help named on the delete-account page | Fixes merged with the **owner's yes** after all browser scripts pass (`check/all`) | | Lint, types, 502 unit tests locally. All 21 browser jobs passed (run 49249476585); merged and released 14 December (`948adc6`). `docs/evidence/2026-12-14_feature_audit.md` |
| [x] | C3i | UX, layout and accessibility audit of every page and its fixes (14 December, D-084), branch `ux-audit` on top of the released `audit-fixes` | All browser scripts pass, signed-in screens looked at on phone, tablet and desktop, then merge with the **owner's yes** | C3h | 14 December on a local database: `check/all` plus `auth` and `security_anon` pass, screens looked at at 375, 768 and 1280 px, lint, types, unit tests, build. Merged with the owner's yes and pushed to `main`, 14 December. `docs/evidence/2026-12-14_ux_audit.md` |
| [x] | C3j | One top bar on every page: invisible at the top, glass on scroll (D-085), branch `navbar-glass` | All browser scripts pass; merge with the **owner's yes** | C3i | Run 49327128891, all jobs passed. Merged into `main` with the owner's yes, 14 December |
| [x] | C4 | Release C1 to C3 | **Owner's yes** | C3 | Owner's yes on 5 December; merge `a7a1eb6`. `docs/evidence/2026-12-05_phase_c_release.txt` |
| [x] | C4a | Design the admin overview and audit trail on one page (the Master File Must "Admin console: verification queue, audit trail") | **Owner's yes** | | Owner said "Yes, build it" on 6 December: `docs/superpowers/specs/2026-12-05-admin-overview-design.md` |
| [x] | C4b | Admin overview at `/admin` and the audit trail screen | Criteria 1 to 7 of the design | C4a | Built on branch `sprint-admin` (`c7c58f9`): 464 unit tests, 919 database tests on a local copy, review passed. CI 47562042095 and all 16 browser jobs in 47562054256 passed at `52830a7` (`e2e/admin.py` 0 failed). `docs/evidence/2026-12-06_admin_overview.txt` |
| [x] | C4c | Check and release the admin pages | As A12 and A13, with the **owner's yes** | C4b | Owner's yes on 6 December; released with C3d. No database change. QA agent not run |
| [!] | C5 | Second test with 5 other people. **Maruf and Minhajul** | Five filled sheets | C4 | |
| [ ] | C6 | Score it, compare with the first test, fix what stops people | Both results in one table | C5 | |
| [ ] | C7 | Stop adding features | From here only faults are fixed | C6 | |

Added on 13 December (D-082, D-088):

| Status | ID | Task | Done when | Needs | Proof |
|---|---|---|---|---|---|
| [x] | E1 | Bring audit fixes (C3e, D-079) onto `main` before chat | `main` green, released | | Merge `3482b41` on 13 December |
| [x] | E2 | Design single-gender section and batch group chat | **Owner's yes** | E1 | `docs/superpowers/specs/2026-12-13-group-chat-design.md`, approved 13 December |
| [x] | E3 | Group chat, database | pgTAP proves refusal across gender, section, batch, unverified, suspended, visitors | E2 | `20261213100100_group_chat.sql`, `026_group_chat.test.sql`; released `330292c` |
| [x] | E4 | Group chat, screens, privacy and help texts | Sent, read, deleted and reported at 375 px; released | E3 | `e2e/chat.py`, released `330292c` on 13 December (`docs/evidence/2026-12-13_group_chat_screens.txt`) |
| [x] | E5 | Own coming sessions and events on the profile (a "Later" item of the Minhaz note, moved up by the owner on 13 December, D-082) | Browser scripts pass; released | | Browser run 49085175701 passed; released 13 December |
| [x] | E6 | Announcements feed: admins and approved graduates post, no comments (D-082) | Spec approved, pgTAP, browser script, review of the new permission | | pgTAP 028, `e2e/announcements.py`, reviewer pass; released 13 December |
| [~] | E7 | Phone alerts (D-082) | A real phone receives one | Owner: try it on a phone | Keys set; a test alert reached the owner's computer on 13 December. No phone tried yet |

Added on 14–15 December (D-086 to D-088):

| Status | ID | Task | Done when | Needs | Proof |
|---|---|---|---|---|---|
| [x] | D-086 | Audit and integrate validated supplied brand assets | Correct formats, dimensions, alpha and safe area; existing visual identity retained | | `docs/evidence/2026-12-14_brand_assets.md`; browser run 49346818086 (21/21), main CI 49352262219, production deploy for `52f3d66` READY |
| [x] | D-087 | Replace the old crest with supplied transparent IIUC Connect logos in shared layouts | All former crest locations show the right full or symbol logo with no layout overflow | D-086 | `a615900`; lint, typecheck, 523 tests, CI run 49360353517, Vercel deployment READY; desktop and 375px public/sign-in views inspected |
| [x] | D-088 | Final reconciliation against Minhajul's repo (`coder-minhazulalam/iiuc-connect` `b472475`) + Impeccable & 21st polish pass (G1–G7, D-089): OG/Twitter metadata, Dashboard stale-session recovery, Platform Admin hero + 4-stat real KPI grid + real-data Events/Jobs coverflow carousels (with Pause/Play & dots) + organiser waiting events, Directory unified pill search bar + polished `FilterPanel`, Profile `ProfileCover`, hover-open animated 2-column `Explore` menu + navbar `Chat` icon + hover-expanding `SignOutButton`, Notifications category icons & Unread filter, structured Admin `RecordList`, `PosterSwitch` inline error handling, image `sizes`/LCP fixes, token alignment, and reduced-motion support (`C3c`) | Checks pass; owner approves commit and release | | `21st check` (0 errors, 0 warnings after fixes), `npm run lint`, `npx tsc --noEmit`, `npm test` (40 files, 523 tests), `npm run build` (42/42 routes), `git diff --check`, and live signed-in browser check on `http://localhost:3000` across `/dashboard`, `/directory`, `/notifications`, `/profile`, `/admin/audit` at 1280×800 and 375×812; committed and pushed to `main` on owner approval |

Added on 17 December (Antigravity handoff, D-090):

| Status | ID | Task | Done when | Needs | Proof |
|---|---|---|---|---|---|
| [~] | E8 | Continue the approved UI/UX overhaul one route group at a time from `docs/superpowers/plans/2026-12-16-ui-ux-overhaul.md` | Each route group is implemented, checked at 375px and desktop, and the final review passes; real database data and current permissions are preserved | D-088 | On `ui-audit`; landing and admin implementations are present, Home now has group shortcuts, a 2×2 Network Pulse and Events/Jobs tabs. Typecheck, focused lint and 523 unit tests pass. Signed-in dashboard browser QA and remaining route groups are open. See `docs/evidence/2026-12-17_handoff_dashboard.txt` |

## D. Evidence, report, defense

| | # | Task | Finished when | Needs | Proof |
|---|---|---|---|---|---|
| [ ] | D1 | Run every check again on the final code, with one evidence file | Counts in the report come from this file | C7 | |
| [ ] | D2 | Search evaluation and load test again | Same method as before, new numbers | C7 | |
| [ ] | D3 | Speed on a slow phone connection, signed in and out | Numbers with the method | C7 | |
| [ ] | D4 | Real Android phone and iPhone: main flows by hand | List of what was tried and seen. Maruf holds the phones | C7 | |
| [ ] | D5 | Requirements table checked line by line against the tests | Every row names the check that proves it | D1 | |
| [ ] | D6 | Export the thesis figures before any account is deleted | File with counts, no names | C6 | |
| [x] | D7 | Check every source in the bibliography | No source that cannot be found | | `docs/plan/Bibliography.md`; `docs/evidence/2026-12-04_bibliography_registry.txt`. `docs/evidence/2026-12-04_labour_force_survey_2024.txt`, `docs/evidence/2026-12-05_bibliography_registry.txt`, `docs/evidence/2026-12-05_last_answers_checked.txt`. The authors still have to open each source they cite |
| [ ] | D8 | Report chapters 3 to 5: requirements, design, implementation | Draft read by both authors | O2, D5 | |
| [ ] | D9 | Report chapter 6: testing and results | Every number traced to a file | D1 to D6 | |
| [ ] | D10 | Report chapters 1, 2, 7, 8 and abstract | Draft read by both authors | D7 | |
| [ ] | D11 | Slides and a demo script with a fallback recording | Demo done twice without a fault | D9 | |
| [!] | D12 | Rehearsal. **Maruf and Minhajul** | Within the time, questions collected | D11 | |

## O. Only the owner or Minhajul can do these

| | # | Task | Why it matters |
|---|---|---|---|
| [!] | O1 | Supabase → Edge Functions → Secrets: add `GMAIL_USER` and `GMAIL_APP_PASSWORD` (the project's Gmail already used for sign-up emails). Never in chat | Until then nobody is emailed about anything |
| [!] | O2 | Ask the supervisor: ethics approval and consent wording, report template, citation style, AI use, exact pre-defense date | Testing with people and the report wait for it |
| [!] | O3 | Ten talks of 15 minutes: 5 graduates, 5 students. Questions in the blueprint, section 9 | Decides B2 |
| [!] | O4 | Minhajul agrees to this list, above all to what waits | Most of what waits was Minhajul's idea |
| [!] | O5 | Check that the live address opens without a Vercel login and that Supabase's Site URL is the live address | Otherwise testers cannot sign up |
| [!] | O6 | The official CSE student list, with the department's written permission | Sections stay closed without it. Not needed for A to C |
| [!] | O7 | The address a suspended member can write to. It is public, so the project's and not a personal one. It goes into Vercel as `NEXT_PUBLIC_CONTACT_EMAIL` | Without it the suspended screen names nobody to write to. The site is live without it and says: speak to one of the people who run IIUC Connect |

## After the thesis is defended: the real site

The owner's decision of 4 December 2026 (D-071). Not part of the thesis report. Until then the site runs on the present database with made-up members, and real members are not invited.

| | # | Task | Finished when | Needs | Proof |
|---|---|---|---|---|---|
| [ ] | B9 | New Supabase project for the real site: migrations, functions, job secrets | All pgTAP files that can run there pass; advisors read; no made-up person in it | A13 | |
| [ ] | B10 | Test site: second Vercel project on the present database, with a "Test site" band | Opens without a Vercel login; the band is on every page | A13 | |
| [!] | B11 | Email, address, template and password settings (a new password only with the old one, D-067) in the new project. **Maruf**, from a list Claude writes | A sign-up email arrives | B9 | |
| [ ] | B12 | One person from sign-up to verified on the new database | Seen from start to finish | B11 | |
| [ ] | B13 | Point `iiuc-connect.vercel.app` to the real database | **Owner's yes**; way back written down; two admins exist | B10, B12 | |
| [ ] | B14 | Weekly copy of the real database, kept off the repository | One copy made and opened once | B13 | |
| [!] | B15 | Invite 10 to 15 graduates by a personal message. **Maruf and Minhajul**; Claude drafts it | At least 10 verified | B13 | |

## After the pre-defense

In an order that real use decides. None is started.

- [ ] Connect, then one-to-one messages with block and report
- [ ] Questions, then a feed
- [ ] Phone notifications
- [ ] Job alerts by skill; "I can refer you" and "Just sharing"
- [ ] Batch and section pages, or chats if people ask for them
- [ ] Photo, experience, projects, publications
- [ ] Event attendance and feedback
- [ ] Statistics page for admins
- [ ] Graduates confirmed by batchmates
- [ ] Who runs the site after the authors graduate

## Product decision checkpoint · 18 December

- [x] Resume the master product audit on `ui-audit` and verify all nine documents, including the 27-section [PRD](product-audit/FINAL-PRD.md). [Proof](../evidence/2026-12-18_product_audit.md). Uncommitted documentation only. Existing implementation changes and unmerged chat preserved.
- [x] Owner completed all 15 rounds. D-094 supersedes D-092 and D-093 for product direction. [v1.1 comparison protocol](product-audit/IMPLEMENTATION-ROADMAP-v1.1.md#comparison-and-stop-rules) retained for optional research.

## Product specification checkpoint · 19 December 2026

- [x] PRD v2.0, [decision register](product-audit/DECISION-REGISTER.md), [comparison](product-audit/BEFORE-AFTER.md) and [document verification](../evidence/2026-12-19_prd-v2-verification.md). Branch ui-audit at eb6a372, uncommitted planning and earlier application changes including UU chat page and MM chat-room. No product release.
- [ ] Inventory local components and external sources. Deliver a shortlist with license, customization, mobile, desktop, accessibility, compatibility and performance considerations. No installation or implementation.
