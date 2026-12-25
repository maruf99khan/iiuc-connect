# IIUC Connect · Implementation roadmap

19 December 2026 · D-094 · Future sequence for [PRD v2.0](FINAL-PRD.md). D-096 records the approved [visual reference](../../evidence/2026-12-19_network-studio/README.md). Review the [Version 2 rollout](V2-ROLLOUT.md) before order 1. [Tasks](../Tasks.md) records authorization. The [v1.1 roadmap](IMPLEMENTATION-ROADMAP-v1.1.md) remains historical evidence. Its controlled topic study is optional.

<a id="next-session--component-and-motion-sourcing"></a>

## Component and motion sourcing brief

Completed in the [free component catalogue](COMPONENT-CATALOGUE.md). The original brief follows.

Start with an inventory and decision sheet. This step does not install packages, paste snippets, produce new screens or change code. Inspect existing shadcn/ui primitives, custom controls, landing assets, motion dependencies, fonts and reusable patterns. Identify what can stay, what needs adaptation and what the product genuinely lacks.

| Candidate family | What to look for | Reject or work around |
|---|---|---|
| Foundations and everyday controls | Accessible forms, dialogs, comboboxes, command search, sheets, calendars and focus management | Pointer-only behavior, broken labels or a second design system for one control |
| Network and career planning | Responsive search and filters, evidence disclosure, structured comparisons, progress and schedule views | Decorative scoring, fixed-width layouts or controls with invented data assumptions |
| Messaging and feedback | Virtualized history where justified, unread recovery, composer, lightweight interactive icons | Lost keyboard focus, scrolling jumps, slow sends or motion replay after every message |
| Landing, globe and three stacked scenes | Retain the current interaction strengths. Look for accessible gestures, efficient rendering, transitions and static equivalents | Continuous heavy animation on weak devices, forced scroll, unrelated themes or copied branding |
| Motion sources | Compare Animate UI, Motion Primitives, Aceternity and compatible sources against what is installed. Assess patterns individually | Installing several overlapping motion libraries. Select a single compatible motion approach |

For each candidate record the original source URL, maintainer, version or retrieval date, license and attribution obligations, permission to adapt and redistribute, dependencies, current Next.js support, server/client boundary, expected bundle and runtime cost, theme tokens, keyboard and screen-reader support, touch behavior, reduced-motion alternative, customization effort and maintenance risk. Flag unknowns rather than assuming license or performance. Keep local components when external examples offer only a cosmetic change. Bring a shortlist with annotated references, adaptation plans and reasons to reject weaker options. Select sources before requesting implementation. Test actual performance during separately authorized prototyping.

## Sequence and ownership

| Order | Accountable owner | Complete journey and dependencies | Required proof or stop condition |
|---|---|---|---|
| 0 · planning | Product and design | Complete sourcing above, preserve forest and landing constraints, reconcile thesis terminology and approved scope | Source and license sheet, chosen patterns, motion budget, mobile and desktop acceptance plan. No design or build implied |
| 1 · baseline after approval | Repository owner | Preserve worktree, index and all conflict stages. Compare old and relocated admin routes. Resolve chat deliberately in isolation. Record dependencies and current behavior | Reviewed merge, repeatable baseline, focused type, lint, unit and authenticated browser evidence. No destructive reset |
| 2 · trust | Identity and operations | F01–F03, F15–F16. Approve data design before migrations. Test synthetic claims, recovery, placements, blocks, evidence and enforcement | Negative policy tests, expired proof, duplicate claims, independent review, deletion and restore |
| 3 · usable network | Product and platform | F04, F10, F12, F14 core, F20–F21. One profile population, actual search, requests and responsive communication | Join, discover and communicate on three device classes. Test reconnect, queue ordering, report, restriction, blocked retries and attachments |
| 4 · guidance and research engineering | Matching and mentorship | F07–F09, F17. Build on lexical and hybrid baselines, shared availability and capacity. Capture reproducible comparisons | Working written and live flows, simultaneous last-slot test, language cases, no-answer cases, reasons that change with evidence |
| 5 · growth and contribution | Product team | F05–F06, F11, F13, F14 advanced, F19, F22–F23. Reuse source records. Link opportunities, guidance, roadmap and graduate contribution | Complete all six journeys including application correction, event reconfirmation, changed goals and graduation |
| 6 · defense | Thesis team | Run the three §13 stories in an isolated resettable environment. Demonstrate interactive match explanations first, path comparison next, then fit evidence | Record inputs, model and rule behavior, failure modes, usage and limitations. Conditional team suggestions wait if any core path is weak |
| 7 · real CSE network | Institutional liaison and named operators | Only after full defense and applicable §27 gates. Validate migration, permissions, backups, live support, email, quota and current policies | CSE launch checklist and incident ownership. A staffed one-topic clinic is optional. Pause unsafe operations |
| 8 · expansion | Product and university owners | Evaluate sustained value, voluntary supply, equity of access, cost and reliability before IIUC expansion. Treat further institutions separately | Evidence and an operating agreement. No unfunded maintenance assumptions |

P0 and P1 describe priority, not release status. A P1 journey necessary for the demonstration remains essential. Preserve validated existing behavior while changing the specific contracts identified in the [comparison](BEFORE-AFTER.md). Reject weak new features at review. Removing a working feature, route or data requires its own authorization.

## Acceptance evidence

Per milestone identify the exact revision, fixture, environment, visible result, rejected case, failure recovery, cost and owner. Apply §§20–22. Retain the earlier 20-query regression suite separately from the multilingual benchmark. Product acceptance, thesis evidence, research clearance and release approval are separate decisions. Neither screenshots nor a design score count as implementation evidence.

## Comparison and stop rules

Use the stronger low-cost method when extra inference fails to justify its cost or latency. Reject unauthorized, unsupported or stale results even if relevance improves. Suspend live intake on unresolved safety, cleanup, backup or support failures. Revert to truthful conventional results on model outage. Keep the old [controlled comparison and stop rules](IMPLEMENTATION-ROADMAP-v1.1.md#comparison-and-stop-rules) with their original assumptions if the optional study is approved.

## Decision table for each comparison

For the historical F18 study see the [original decision table](IMPLEMENTATION-ROADMAP-v1.1.md#decision-table-for-each-comparison). For current selection of retrieval, capacity and planning methods use [PRD §21](FINAL-PRD.md#21-success-metrics-and-data-rules). Do not transfer a study result to a different population or product.
