# Product scorecard · frozen before strategy selection

17 December 2026 · Review of product requirements, including proposed alternatives. The score measures design defensibility. It cannot predict adoption or certify a build.

## Scoring contract

Five independent yes/no tests per row, in order. Each yes earns weight ÷ 5 points. No half credit. Missing evidence is a zero. A requirement earns design credit if explicit and consistent with the inspected constraints. Evidence tests marked † need observed local results for the relevant claim, including for proposed strategies. An alternative inherits the same implemented controls and evidence unless it changes them. A use case demonstrated with fixtures earns feasibility credit only. Show all five bits so another reviewer can disagree with individual calls.

| ID and weight | Five tests in bit order |
|---|---|
| P Problem fit 15 | specific primary actor and occasion · explicit existing workaround · specific barrier addressed · measurable end benefit with deadline · local evidence of unmet demand† |
| U Core usefulness 15 | can discover a relevant resource · can act inside product · provider controls commitment · recovery when supply is absent · demonstrated useful outcome with people† |
| W Workflow 15 | one primary start per actor · no unrelated prerequisite beyond trust · clear pending and terminal states · explicit usable recovery from failure · representative users finish unaided† |
| D Differentiation 10 | verified campus scope · relevant local context beyond badge · advantage over a directory alone · explicit reason to switch from chat · comparative preference observed† |
| E Engagement 10 | first value with small cohort · useful return trigger · supplier gets an outcome signal · capacity and attention protected · repeated voluntary contribution observed† |
| C Coherence 10 | single governing outcome · each primary surface contributes · adjacent modules have bounded roles · duplicate actions resolved · explicit cut or stop rules |
| T Feasibility 10 | principal path exists in source† · fits existing deployment · works without paid keys · credible freeze boundary · end-to-end production operations demonstrated† |
| S Trust 5 | affiliation separate from permissions · audience and private files protected by design · abuse and exit covered · explicit retention and consent boundaries · operational controls verified with real operators† |
| A AI fit 5 | specific retrieval problem · non-model baseline · useful fallback · decision tied to measured incremental benefit · benefit on representative real queries† |
| M Sustainability 5 | reuse existing workflows · recurring owner specified · workload bounded with stop rule · failure and handover plan · measured sustainable workload† |

## Interpretation

The baseline is the operative pre-audit product brief, Master v2.1 as amended through D-091 plus the 16 December revised PRD as planned direction. Where they disagree the owner's later decisions prevail. Score the original November text separately to avoid attributing later functionality to it. Neither the quality of a visual treatment nor more listed features earns points. An unresolved privacy breach or lack of consent blocks real use regardless of total. Compare strategies by total, then fewer new operating obligations in a tie. Reopen the ranking if the winning margin depends on one disputed test.

## Results

| Brief | P | U | W | D | E | C | T | S | A | M | /100 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Nov | 10100 | 11100 | 01100 | 11100 | 01110 | 11101 | 11100 | 11010 | 11100 | 10000 | **54** |
| Current | 11110 | 11100 | 00100 | 11110 | 11110 | 10100 | 11110 | 11110 | 11100 | 10000 | **60** |
| Jobs | 11110 | 11100 | 11110 | 11100 | 01110 | 11111 | 11110 | 11110 | 11110 | 11000 | **73** |
| Community | 01100 | 11100 | 01110 | 11100 | 01010 | 00101 | 11100 | 11110 | 11110 | 11000 | **54** |
| Workshop | 11110 | 11100 | 11110 | 11110 | 11110 | 11111 | 11110 | 11110 | 11110 | 11110 | **79** |
| Written | 11110 | 11100 | 10110 | 11110 | 11110 | 11111 | 11110 | 11110 | 11110 | 11110 | **76** |
| Choice | 11110 | 11100 | 00110 | 11110 | 11110 | 10101 | 01110 | 11110 | 11110 | 11110 | **67** |
| Final | 11110 | 11110 | 11110 | 11110 | 11110 | 11111 | 11110 | 11110 | 11110 | 11110 | **82** |
| Revised | 11110 | 11110 | 10110 | 11110 | 11110 | 11111 | 11110 | 11110 | 11110 | 11110 | **79** |
| Resource | 11110 | 11000 | 11110 | 11000 | 11010 | 11111 | 11110 | 11110 | 11110 | 11110 | **70** |

Nov means the November Master before amendments. Current is the requested comparison baseline. Choice is concurrent three-mode guidance. Revised is written plus an immediately available reviewed answer. Resource is that answer alone. Final combines the reviewed answer with one staffed workshop. The specialist variants add one controlled fallback to their respective single-mode designs. Names identify pilot priorities, leaving other existing features accessible. See [iteration log](ADVERSARIAL-REVIEW.md).

## Deduction ledger for Current → Final

| Criterion | Points | Evidence for every lost test and how to earn it |
|---|---|---|
| P | 12 → 12 | The [December blueprint](../../superpowers/specs/2026-12-04-product-blueprint.md) specifies a seven-day goal and group workaround. P5 needs consented last-incident evidence of unresolved CSE decisions. Labour statistics cannot settle it. |
| U | 9 → 12 | U4 fails when all helpers are full and similar names lead nowhere. The [ask page](../../../app/(app)/members/[id]/ask/page.tsx) can send someone back to search. Require a current same-topic resource from intake. U5 needs eligible people reporting a useful result, including misses in the denominator. |
| W | 3 → 12 | W1 competing Home destinations, W2 community visibility needed even for a private written question, W4 stale redirects and missing Mentoring workshop path. See [audit findings](PRODUCT-AUDIT.md). One advertised clinic, explicit attendee disclosure with no profile widening and an immediate alternative earn design credit on that path. Written still loses W2 when evaluated alone. W5 needs unassisted tests of the actual new path. |
| D | 8 → 8 | Verified groups, private finite questions and times offer a credible distinction. D5 requires a comparison with an existing contact or campus community at comparable effort. See [local alternatives](COMPETITIVE-RESEARCH.md). |
| E | 8 → 8 | Current writing supports a voluntary usefulness signal and limits. Final requires the facilitator to return a consented aggregate outcome to the host and agree effort in advance. E5 needs a second voluntary contribution after the first cycle. |
| C | 4 → 10 | C2 broad surfaces compete with help, C4 multiple schedules and inboxes, C5 no value threshold for adding signal strips or more modules. See [overhaul](../../superpowers/plans/2026-12-16-ui-ux-overhaul.md). Constrain the primary path, give each obligation one destination and define stop rules. |
| T | 8 → 8 | Local event, notice and written flows exist. Manual facilitation uses those routes. D-071, O1, O6 and O7 leave T5 unproven. Verify real delivery, isolation and operating controls after defense. |
| S | 4 → 4 | Credit intended privacy, report, deletion and consent rules, not the draft deletion behavior. S5 needs an operator drill with deletion, revocation, escalation and redress verified. Chat discrepancy blocks a release regardless. |
| A | 3 → 4 | D-045–047 measured synthetic retrieval, without a release gate comparing incremental useful matches. A4 requires a predeclared baseline and adoption rule. A5 stays open until independently judged target queries pass. See [AI protocol](AI-OPPORTUNITY-ANALYSIS.md). |
| M | 1 → 4 | O7 and blueprint §8 leave stewardship unresolved. M2–4 require owner roles, explicit labour limits, backup and pause rules as specified in the [roadmap](IMPLEMENTATION-ROADMAP.md). M5 requires measured work over repeated cycles. Assigning a role on paper does not fill it. |

All final deductions are evidence tests. **82 is the ceiling without the missing observations**, not a readiness percentage. This rubric gives a complete specification generous credit. Withhold U4, E3 and M2–4 until a resource, feedback process and willing operators exist and the final falls to 74. Holding everything else fixed, granting Current W2 as a trust requirement would move it to 63. No numerical claim of superiority survives all plausible assumptions.

## Other deductions and consistency

- Nov loses P2/4, D4 and E1 because [Master §§1–6](../IIUC_Connect_Master_File_v2.md) specify structured requests without a tested workaround comparison, outcome deadline or initial cohort plan. U4 and W1/4 lack an alternative and recovery start. C4 lacks an ownership rule for overlapping actions. T4 loses credit for the original compressed scope including mailbox and vouching. S3 lacks the later report and account-exit package. A1–3 credit deterministic search as a usable baseline independent of AI. A4 and M2–4 are absent as for Current. For T1, score today's existence of the central booking path, not the implementation date.
- Jobs lacks U4, D4, E1 and M3/4. An empty board offers no fallback, chat already distributes listings, stock may be thin and a careers editor alone does not bound workload or provide succession. Community loses P1/4, U4, W1, D4, E1/3, C1/2/4, T4 and M3/4. No single occasion, shared outcome, empty-group recovery, distinct switch incentive or supplier result. Recruiting and moderating many groups cannot be scheduled before freeze. Both score a defined transaction or membership flow, deadlines for jobs and explicit cuts elsewhere.
- Workshop alone lacks U4 for absent or full events. Written alone lacks U4 and W2. Revised earns back only U4. Choice lacks U4, W1/2, C2/4 and T1 because simultaneous options share volunteers, one requires broader visibility, three competing starts duplicate discovery, and integrated eligibility routing has no implemented path.
- Resource alone lacks U3/4, D3/4 and E3. Readers can act on a worked example, but static distribution has no individual provider limit, fallback for uncovered cases, distinct network benefit over a linked resource in a chat or individual contribution signal. T1 assumes the existing announcement mechanism. All alternatives lack the same † evidence as Final except where T1 is additionally withheld. The two generalist models inherit alternative search gates on equal terms where proposed.

## Independent sensitivity check · 18 December

All ten original totals were independently recomputed. The advertised pathway is the unit for W1–W4 and C2/C4. Current advertises several first actions. Final concentrates on one staffed topic. **82/100 describes that proposed pilot path.** It is not a measured 22-point gain for the whole application. Applying W2 to every retained direct writing path reduces Final to 79 and Workshop to 76. Revised remains 79. A verified writer must still choose community visibility, even though only the two parties read the question.

A stronger resource-only alternative can cap author effort and return the same consented aggregate. Award U3 and E3, moving Resource from 70 to 75. U4 requires a fallback if the primary resource itself is unavailable. A separately maintained equivalent earns another 3, reaching 78. Merely working without a live host does not establish that fallback. For Final, remove U4 if the guidance cannot be used in time. Its 79 then ties Workshop, and Workshop alone has fewer obligations. Compare like evidence and staffing assumptions across both arms.

Tie rule in order: fewer recurring obligations, then lower observed minutes per timely outcome for comparable cohorts, then D-060's workshop priority only when still indistinguishable. A failure of privacy, staffing or consent gates overrides every score.

## Revision 1.1 · can rewriting earn another point?

Each category has five binary tests worth one fifth of its weight. All weights sum to 100. Setting every bit to one gives exactly 100. The following nine evidence tests remain open even after the strongest wording change. Their weights sum to 18. The single evidence test already credited, T1, is based on the existing notice and workshop paths. Therefore the upper bound with today's evidence is **100 − 18 = 82**. This is a property of this rubric and this evidence set. It says nothing about whether the product is optimal.

| Open test | Points | Evidence that could change the decision |
|---|---:|---|
| P5 | 3 | Consented local accounts of specific unresolved decisions, including accounts where existing help worked |
| U5 | 3 | Observed useful next steps by deadline, with unserved starters and unknowns included |
| W5 | 3 | Representative members complete the actual target flows unaided, including a private-profile case |
| D5 | 2 | Observed choices after exposure to both a usual channel and the service, including preference for neither |
| E5 | 2 | A graduate actually contributes again voluntarily in a later cycle |
| T5 | 2 | End-to-end operation on the authorized real environment with actual delivery and recovery evidence |
| S5 | 1 | Operators demonstrate revocation, containment, appeal and verified cleanup |
| A5 | 1 | Representative held-out local intents demonstrate benefit over the strongest simple alternative under §12 |
| M5 | 1 | Repeated measured staffing and maintenance fit declared budgets with backup coverage |

Evidence must support the claim to earn credit. Gathering disappointing data is useful and may reduce the score. Do not pursue a real-user AI feature solely to earn A5.

### Same scope rescore

| Comparison | W2 | All other tests | Total |
|---|---|---:|---:|
| Original advertised workshop plus answer | Pass | 79 | 82 |
| Original with every retained written-request path included in W2 | Fail | 79 | 79 |
| Version 1.1 proposal under that same wider W2 check | Pass by design | 79 | 82 |
| Current code with no scoped disclosure change, using that check against the proposal | Fail | 79 assumed for sensitivity only | 79 |

The design gain is exactly three points on the wider workflow comparison. It comes from allowing a verified requester to share their name with one consenting recipient without becoming discoverable to everyone. Full implementation and representative outcomes remain unproven. This does not regrade the incumbent product's 60 or the single pilot's 82. If a reviewer instead defines the new private submission mechanism itself as the principal path, T1 is unearned for it and the corresponding design ceiling is 80 until it exists. Under equal requester privacy, the alternative “written plus guidance” also rises from 79 to 82. The old numeric advantage for a group format disappears. Use [the comparative gates](IMPLEMENTATION-ROADMAP.md#decision-table-for-each-comparison) and actual effort to choose.

[Worked counterexamples](../../evidence/2026-12-18_prd_challenge.md) improve the quality of the decision rule without awarding extra points for a criterion already credited.
