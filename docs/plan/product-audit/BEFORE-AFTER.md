# IIUC Connect · Before and after

19 December 2026 · [Master PRD v2.0](FINAL-PRD.md) · [All 165 decisions](DECISION-REGISTER.md) · [Roadmap](IMPLEMENTATION-ROADMAP.md)

## The practical difference

**Earlier build.** A student could look for a listed graduate, ask a structured question or request a time, follow notices and join eligible group conversations. The product had meaningful engineering already. Its workflows were fragmented, its professional relationships had limited continuity and its access model could make a useful person impossible to find.

**Previous plan.** [PRD v1.1](FINAL-PRD-v1.1.md) concentrated on a reviewed answer and optional staffed clinic for one decision. It narrowed the initial problem, protected volunteer time and proposed ways to distinguish actual help from activity. It also made one study the organizing principle for the product.

**Final plan.** An undergraduate can start in Banglish with a need and a deadline. They see relevant people, evidence, willingness and actual availability. They can request help or establish a connection, compare career paths, act on an opportunity and return as a graduate using the same account. A graduate can use the network without ever volunteering. A staffed experiment is optional.

## What changes and what we keep

The first column reports repository evidence at branch ui-audit, HEAD eb6a372 plus current local changes. It describes source presence, not hosted state or a fresh runtime test. The [prior feature inventory](FEATURE-AUDIT.md) supplies deeper source references. Its recommendations are historical.

| Area and existing evidence | v1.1 planning direction | v2.0 target and reuse decision |
|---|---|---|
| [Entry and claims](../../../app/%28app%29/verify/page.tsx) · account confirmation and reviewed evidence | Reviewed CSE eligibility | Keep claims and recovery. Separate personal login from strict campus proof, approved alumni review and authoritative graduation |
| [Profiles](../../../app/%28app%29/profile/page.tsx) · selectable visibility and completion prompts | Community or Only me, special disclosure for private askers | Verified internal discoverability, optional professional depth, no separate AI switch, exact ID lookup and no first-visit questionnaire |
| [Search](../../../lib/search/directory.ts) · hybrid retrieval with conventional fallback | Separate experiment requiring opt-in and 30 indexed profiles | Reuse existing search from day one. Add multilingual intent, source-based reasons, real eligibility and load-aware ranking |
| [Home](../../../app/%28app%29/dashboard/page.tsx) and [waiting data](../../../app/%28app%29/dashboard/waiting.tsx) · action queues, cards and local layout changes | Staffed guidance and pending tasks first | Prioritize urgent actions before limiting records. Add a structured professional feed, saved work and relevant opportunities |
| [Member profile](../../../app/%28app%29/members/%5Bid%5D/page.tsx) and [group chat](../../../app/%28app%29/chat/page.tsx) · cohort rooms, no equivalent professional relationship workflow in the reviewed routes | Retain scoped rooms, exclude unsolicited inbox delivery | Keep cohorts. Add mutual connections, permissioned direct chat, messages without social handles, cross-channel blocking, attachments and reconnect recovery |
| [Mentoring](../../../app/%28app%29/sessions/page.tsx) and [written help](../../../app/%28app%29/sessions/help-actions.ts) · graduate-led written and scheduled flows | Separate quotas and terminal first answer | Peer and graduate help, three outstanding across formats, shared workload, one optional clarification, live rechecks and pause |
| [Jobs](../../../app/%28app%29/jobs/page.tsx) and [events](../../../app/%28app%29/events/page.tsx) · real posting, application and attendance workflows | Support the narrower pilot with existing modules | Keep specialized records. Unify discovery, add deadline-conscious corrections, reconfirmation, projects, scholarships, co-founders and evidence-based fit |
| [Announcements](../../../app/%28app%29/announcements/page.tsx) · designated publication | Reviewed guidance as the first service | Preserve official authority. Add member stories, professional discussion and controlled replies, with one source per record |
| Career growth · [available profile fields](../../../lib/profile/schema.ts) and discovery, no end-to-end planner in the reviewed route inventory | Long-term planning outside the initial service | Add private, persistent plans, skill and prerequisite checks, side-by-side paths, time budgets and progress that survives AI outage |
| [Administration](../../../app/admin/page.tsx) and [reports](../../../supabase/migrations/20261206120100_reports.sql) · reviews, suspensions, deletion cascade | Retain scoped moderation and case controls | Three roles, reversible restrictions and independently reviewed bans. Preserve approved evidence across deletion. No general private inbox access |
| [Privacy text](../../../app/privacy/page.tsx) · 180-day chat promise and Only me setting | Preserve existing ordinary controls | Different schedules for direct text, rooms, files and cases. Reconcile old promises and actual deletion before real migration |
| [Landing](../../../app/page.tsx) and [shell](../../../components/shell/app-shell.tsx) · forest theme, globe, interactive scenes and ongoing redesign work | Preserve useful existing paths | Keep the distinctive scenes and palette. Reassess structure, motion, responsive controls and both themes after component sourcing |
| [Prior AI assessment](AI-OPPORTUNITY-ANALYSIS.md) · experiments and synthetic results | Controlled optional retrieval test | One main CS contribution. Compare relevance and suitable help under scarce capacity. Show algorithms, corrections, real costs and fallback without claiming results |
| [Earlier rollout](IMPLEMENTATION-ROADMAP-v1.1.md) · reviewed example and optional clinic | Staffed comparison governs widening | CSE first, then IIUC if justified. Validate the real service separately from the thesis demonstration |

## Decisions about investment

- **Simplify** the identity flow, discovery controls, mentoring counters, request handling and onboarding. Keep complex authorization and concurrency checks behind simple member actions.
- **Merge** duplicate presentations of the same opening, session or opportunity into one authoritative workflow. Present intelligent tools both contextually and through a visible entry.
- **Invest** in search, contact, graduation continuity, useful peer help, recovery, evidence-backed career planning, administration and dependable responsive interaction.
- **Exclude or defer** the mandatory clinic, AI consent switches for published profiles, hidden account modes, ten unrelated AI demos, built-in video, financial transactions, graph infrastructure, native apps and automated team assignment. No existing code or data removed.
- **Keep the strongest challenge.** Can the system help more different students under scarce supply while preserving individual relevance? Treat the answer as unknown until tested.

## Fixed scorecard comparison

Apply the [original five-test rubric](PRODUCT-SCORECARD.md) without changing weights, adding bonus points or awarding user-study credit. This is a document assessment. There is no new product performance score.

| Plan | Design score | Interpretation |
|---|---|---|
| November brief | 54/100 | Historical document |
| Pre-audit operating brief | 60/100 | Earlier scope and amendments |
| v1.1 focused pilot | 82/100 | Narrower principal path already present in source |
| v2.0 wider network | 80/100 | Broader product alignment. Its full principal path is still unbuilt |

| Category | Weight | Bits | Credit | Basis |
|---|---|---|---|---|
| P | 15 | 11110 | 12 | §§1–8 specify need and comparison. Local demand unproven |
| U | 15 | 11110 | 12 | §§11–14 cover action and fallback. No observed useful human outcome |
| W | 15 | 11110 | 12 | §§10–14 define paths and recovery. No unaided completion test |
| D | 10 | 11110 | 8 | §§7–8 specify reasons to switch. Preference unverified |
| E | 10 | 11110 | 8 | §§14, 17–18 bound workload and give return triggers. No repeated contribution observed |
| C | 10 | 11111 | 10 | §§1, 10–11, 24–26 connect modules to useful professional action and define stop rules |
| T | 10 | 01110 | 6 | §§19, 24 specify stack, paid-service independence and bounded demonstration scope. Full new path and production operations unverified |
| S | 5 | 11110 | 4 | §§15–16 specify access, retention and recourse. Operator performance unverified |
| A | 5 | 11110 | 4 | §§12, 21 specify baselines and incremental checks. No representative real-query gain demonstrated |
| M | 5 | 11110 | 4 | §§19, 23, 27 cover upkeep and handover. Actual effort unknown |

The two-point reduction from v1.1 comes from withholding T1. Existing pieces do not demonstrate the expanded path. T4 credits the explicit protection of the three defense journeys as a credible scope boundary. If a reviewer requires a calendar freeze for T4, the score is 78. Keep the portfolio only while six journeys share usable records and meet quality gates. Prove remaining value through actual usage, realistic benchmarks, operational drills and authorized representative testing.
