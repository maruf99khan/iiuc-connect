# IIUC Connect · Master product requirements

Version 1.1 for decision · 18 December 2026 · Owners Maruf Khan and Md Minhajul Alam · CSE thesis

**Status.** Final audit recommendation, pending owner adoption. This is a target specification for a future build. Preserve [Master v2.1](../IIUC_Connect_Master_File_v2.md), its amendments and [decision log](../Decision_Log.md). No release, schema change, route removal or live pilot is authorized by this document. The [feature audit](FEATURE-AUDIT.md) describes what already exists and the [roadmap](IMPLEMENTATION-ROADMAP.md) determines when changes may proceed.

## 1. Executive summary

**Help an IIUC CSE member make a concrete decision with a graduate's experience, in time to act.** Start with one recurring question and a worked answer someone can use immediately. Add one staffed workshop when several people still need to practise or clarify the same decision. A personal question can go directly to one willing graduate. Nobody has to attend a group, expose their profile to the whole network or complete a tour to ask.

**Revision 1.1.** D-093 proposes a change to requester visibility and a lower-cost sequence for testing the service. The live behavior has not changed. The first proof of value is a member making a better-informed choice by their own deadline. The trial separately checks whether they acted on it.

## 2. Product vision

A member without personal connections can find credible, timely guidance. A graduate can contribute once, see whether it mattered and choose when to return.

## 3. Problem statement

The unmet need is plausible, unmeasured locally. Students may lack a known senior, confidence to approach one or time to arrange a call. Graduates may be willing to help once but unwilling to maintain another inbox. Verification adds delay. Test whether the benefit exceeds that cost against the person's actual workaround. No promise of a reply, admission, referral, employment or seven-day service guarantee.

## 4. Target audience

CSE only under D-060. The primary user is a student facing a near-term study, project or career choice. A recent graduate can seek help too. An experienced graduate may answer, facilitate, post a job or offer a slot independently. The operator protects eligibility and makes failures recoverable. The [eight persona journeys](PRODUCT-AUDIT.md#simulated-journeys-and-shortest-viable-paths) are normative target paths with hypothesis-based motivations.

## 5. User personas

Test the newcomer, final-year applicant, graduate job seeker, occasional contributor, scheduled mentor, network seeker, administrator and returning inactive member separately. The linked journey table specifies triggers, obstacles and finishes for each.

## 6. Jobs to be done

| Situation | Job the person needs done | What makes the service worth trying |
|---|---|---|
| No seniors in my network | Identify someone qualified by experience and willing to engage | A real offer with a bounded commitment and an affiliation check |
| I need advice today | Find one credible step before a deadline | A dated, attributable answer available before waiting for a person |
| I need private or live help | Choose a willing graduate or an available time | Clear audience, one request, a visible outcome and no open-ended obligation |
| I can spare one evening | Help several juniors or one individual and decide whether to return | A finite session, opt-in caps and voluntary outcome feedback |
| I run the service | Resolve claims and harm without reading private exchanges | Scoped queues, recorded actions and a successor who can run them |

## 7. Value proposition

A member can see a graduate’s answer before spending time seeking an introduction. A graduate can answer a common question once for several people while keeping personal follow-up optional.

## 8. Competitive positioning

A trusted introduction may be faster. The product must beat informal groups on reach to willing people outside a student's contacts or the chance of a useful next step. Local communities already provide mentoring. See [competitor evidence](COMPETITIVE-RESEARCH.md) and [strategy choice](PRODUCT-STRATEGY-COMPARISON.md). No claim of uniqueness.

## 9. Product principles

1. Count help received in time, including failures to find help in the denominator.
2. Let volunteers choose work, allow a polite decline, and never imply someone will answer because they are verified.
3. Use the minimum audience and never broaden it on the member's behalf.
4. Publish an opportunity only when someone owns its delivery. When supply fails, disclose it immediately.
5. Preserve the strongest existing route for each need. A participant never has to complete a profile checklist, join chat, install the app or enable alerts to get help.

## 10. Final feature architecture

| Tier | Scope | Canonical ownership |
|---|---|---|
| Core | Identity and visibility, discovery, one staffed topic with immediate guidance, written requests, short sessions, outcomes | Verify owns affiliation. Network owns discovery. Events owns clinics and seats. Mentoring owns direct commitments. |
| Support | Home, profile, Jobs, notices, alerts, existing scoped chat, operations, privacy and exit | Home points to obligations. The source route processes each one. Notifications link to the record. Admin handles decisions and exceptions. |
| Conditional AI | Explicit related-people retrieval experiment | Search only, outside the default pilot |
| Future or excluded | See §§25–26 and [dispositions](FEATURE-AUDIT.md) | No implicit backlog commitment |

## 11. Functional contracts and acceptance tests

Read each row with the shared rules below. **P0** is a precondition to representing the relevant behavior as safe or correct. **P1** is the first controlled product experiment. **P2** is supporting scope, gated before enabling that capability with real data. **P3** is conditional research. Priorities are not authorization to build before the freeze. Unchanged field-level validation, rate limits and state transitions in the referenced [source inventory](FEATURE-AUDIT.md) remain requirements unless explicitly replaced here. Where source and the following target disagree, record a failing test and obtain the applicable decision before changing behavior.

| ID | User story and route | Contract, prerequisite and acceptance test | Measure |
|---|---|---|---|
| F01 P0 | As a visitor I want to assess the service and recover access without exposing my account. Public pages → sign-up, confirm email, sign-in or reset. | Show scope, rules, operator contact and demo status before submission. Validate return paths as internal and authorized. Test expired confirmation and recovery links, generic account responses, signed-out deep links and sign-out on a shared device. No member data before authorization. | Completion to confirmed account, recovery errors, zero cross-account disclosure |
| F02 P0 | As a new member I want a single review of my CSE evidence. Verify → pending → outcome. | Reuse known fields. Name, student ID, batch, affiliation and evidence type plus private proof up to 5 MiB. Student section required, graduate graduation year required. Validate accepted formats on server. Withdraw while pending. Rejection shows reason and retry. Graduation review preserves student ID and batch. Test duplicate and concurrent decisions with one recorded winner. | Time to decision, resubmissions and oldest pending claim |
| F03 P0 | As a member I want to control what peers can see. Profile → preview → save. | Show verified affiliation separately from optional skills, work, links and self-description. Validate links. Community or Only me. Changing visibility removes discovery immediately on next read, including related results. Explain existing commitments before hiding. No section, ID or document in peer profiles. Test direct URL and cached navigation after revocation. | Visibility comprehension, unauthorized reads, successful edits |
| F04 P1 | As a seeker I want one relevant, available graduate. Network → search or browse → member → eligible action. | Apply audience and chosen filters before pagination. Preserve current role, batch, graduation year, department, location and industry filters. Distinguish written open, accepting sessions and actual times. Test a full writer with a free time, a writer with zero times, all unavailable, typo, empty query, private/self and a match beyond first page. Honor §12. | Time to first actionable result, zero false selectable offers on unchanged data |
| F05 P1 | As a student I want a useful answer even when a host is full. Announcements → reviewed guidance → optional Events workshop. | A designated publisher posts one original contribution per pilot topic using the ordinary notice. Required content in §13. Test an expired item, cancelled workshop, no volunteers and no matching topic. A read alone earns no success. | On-time resolutions with guidance only, stale items, minutes to maintain |
| F06 P1 | As a participant I want to join a workshop or know my queue status. Events → approved event → RSVP → attend or leave. | Verified organiser sets scope, time, place or private link and seat limit. Use existing workshop type. Surface eligible upcoming workshops from Mentoring per R-MEN-06. Test pending approval invisibility, two simultaneous last-seat attempts, promotion, lost eligibility and cancellation. No seat count as attendance. | Confirmed useful outcomes, waiting-list failures and no-shows |
| F07 P1 | As a requester I want one private answer without arranging a call. Member → Ask → Mentoring → outcome. | Before typing show the recipient, exact identity disclosure and response window. Apply the scoped consent contract in §14. Select one of CV, interview, career, higher study, project or other. One question 10–500 characters, optional second with same bounds, optional HTTPS link up to 300, writing or talk preference. Test duplicate, full, late, self, private and withdrawn requests. | Useful direct answers per submitted request, unanswered and voluntary exits before sharing |
| F08 P1 | As a graduate I want to control written effort and close a question in one action. Mentoring → settings or pending item → response. | Off by default. Separate monthly cap. A private sender is identified only within the open request. The graduate can decline or report without broader profile access. Answer in 10–2,000 characters, suggest a currently eligible person, offer available times or decline without explanation. Test simultaneous replies, expired question and stale destinations. Only author of the request may give one optional usefulness response following an answer, offer or suggestion. | Graduate minutes per response, expiry rate, willingness to contribute again |
| F09 P1 | As a member I want a short conversation when discussion matters. Member → available time → request → decision → session → feedback. | No prior written request needed. Require duration, goal 10–500 characters and one question 5–300, optional second with same bounds. Apply §14. Test slot collision, cancellation, time passing during entry, hidden meeting URL, auto-closure and feedback reveal. | Explicit completions, unresolved closures, no-shows, no duplicate bookings |
| F10 P0 | As an infrequent member I want one place to resume. Home → pending work or next commitment → owning route. | Pending duties first, then nearest confirmed commitment, then relevant options. Combine links to the same record by type and ID. Profile can link back. Keep admin operations separate. Test mixed roles, empty sections, unavailable counts and one failed dependency. Unknown must not appear as zero. | Time to open the right item, duplicate actions, return-to-task success |
| F11 P2 | As a job seeker or graduate poster I want to submit or review one application. Jobs → detail → application → decision. | Preserve graduate posting, Dhaka closing dates, submitted, shortlisted, rejected and withdrawn states. Optional private PDF only after §16. Show who can read the message. Test non-owner, self-application, duplicate after withdrawal, stale closing date, applicant withdrawal and poster access after closure. | Decisions per application, unresolved applications and stale openings |
| F12 P2 | As a confirmed group member I want a bounded conversation. Chat → section or batch → send, report or delete own message. | Preserve existing group boundaries, limits and newest/earlier navigation. Pending placement explains the separate gate. Test membership changes, suspension, deleted payload and reported snapshot. No default admin room access. | Wrong-audience reads, unresolved reports and successful deletion checks |
| F13 P1 | As a reader I want attributable notices. Announcements → read, report or manage own notice. | Only admins and designated graduates publish. Preserve 3–120 character title, 1–2,000 body, no comments. Author or admin manages removal. Require dated topic review, expiry and withdrawal per §13 before pilot publication. Test revoked poster, removed notice and visibility after sign-out. | Current notices per topic, report resolution and stale notices |
| F14 P0 | As a member I want to learn of an important change once. In-app notice → authorized record. | Always provide in-app status. Push is opt-in and revocable. Email is conditional on verified delivery. No sensitive preview. Filter unread before limiting or label the window. Test older unread, denied push, duplicate retry and deleted destination. | Duplicate reminders, delivery failures and missed actions |
| F15 P0 | As an operator I need to process eligibility, reports and suspension safely. Admin queues → evidence → recorded action. | Privileged accounts provisioned outside sign-up. Reasoned decisions, auditable imports and corrections, designated publisher control, no self-review for identity claims. Test malformed roster, wrong target, repeated decision, admin navigation and direct non-admin denial. | Oldest task, reversals, time per case and audit completeness |
| F16 P0 | As a member I want abuse review and a way to leave. Report, appeal or delete account. | Validate target access, reason and rate. Explain report copy. Show suspended contact and recovery path. Password and explicit loss confirmation before deletion. Test wrong password, last admin, suspended account, released seats and orphan files. | Acknowledged reports, timely disposition, overdue purge, blocked exit cases |

## 12. Search and AI specification

**F17 P3.** As a seeker whose vocabulary differs from a graduate's, I want an optional explanation of relevant alternatives without losing exact matches. For a one-topic trial show all eligible offers. Normal discovery uses the full ranked keyword and typo-tolerant result set with explicit filters. A verified caller may request a separate related list only under the [AI experiment and release protocol](AI-OPPORTUNITY-ANALYSIS.md). Do not index or send real content to the existing automatic pipeline until the consent, visibility and refresh controls pass. Keep the existing hybrid comparison runnable on synthetic fixtures.

Require current approved fields, opt-in, at least 30 fresh visible consented vectors before filters and a final permissions check. Return keyword results even on model failure. Never relax an audience filter. Exclude private messages, evidence, CVs and contact information. Acceptance includes an out-of-order update, opt-out, revoked visibility, exact name, unseen wording, no valid matches, mixed language and timeout. Require at least ten percentage points of incremental eligible success in the top three with a positive paired lower bound, zero permission failures, preserved keyword reach, 95% technical completion and optional p95 at most 2.5 seconds. Do not infer that this predicts mentorship quality. See the AI report for costs and abstention rules.

## 13. Workflow for the first topic

**F18 P1.** As the facilitator I want to open only a service I can staff. Record the topic, intended action, date, responsible publisher, graduate reviewer, host and alternate when running a clinic, and time budget in the pilot run sheet. Candidate example for testing only — choosing which project to show for a first internship. Select the actual topic from interviews. No participant submissions become teaching material.

1. Use one member announcement with a specific decision as title, a choice between two plausible actions, one worked example, when the advice would change, one action achievable today, named consenting reviewer, reviewed date and expiry. The answer must stand alone. Publish only material authored for sharing. Expiry is the earlier of 30 calendar days or a source deadline. Check it before each intake. Do not promote after expiry, withdrawal, incorrect guidance or disappearance from the available list. A newer replacement clearly supersedes the old entry. No new archive or search engine. Before publication, have someone other than the author use the example to state a choice, its reason and a concrete next step without speaking to the author. If they cannot, revise the answer first. A list of links alone fails.
2. Offer one approved CSE workshop only in the clinic comparison, with a confirmed host and backup, maximum eight places for the experiment, 30 minutes, within seven days of intake. Provide exact Dhaka time and what can be discussed publicly. Keep the meeting link in the authorized event. The facilitator can direct participants to the existing notice by title. An invitation is not an RSVP. Use a shared exercise on the difficult part of the decision. If fewer than two people independently indicate the same unresolved need after reading, keep the answer available and offer ordinary individual options. Record the unmet threshold. Never cancel a confirmed commitment for low attendance.
3. Let participants read, enroll, leave or go directly to an existing eligible private option. Do not solicit sensitive details in a group. Show full, wait-listed, cancelled and unavailable distinctly. When an earlier personal deadline rules out the workshop, make no timely-service claim. Never forward a question. When no option fits, disclose the gap and stop promising coverage.
4. Host cancels → use a confirmed substitute only under applicable event change rules, otherwise cancel and notify, retain valid guidance and pause new intake. No writer → no written offer. No trusted guidance → no fallback claim. A missing host blocks the clinic only. A missing reviewer prevents publishing or renewing the answer.
5. At follow-up ask the same voluntary outcome question for each route. Give the reviewer and any host only a consented aggregate after the privacy threshold in §21. Otherwise give no participant feedback. Test an empty event, full host, private profile, expired advice and a cancelled session. The facilitator measures unmet needs and minutes spent, including coordination.

**Illustrative decision, not alumni testimony.** A student has one evening to prepare for a backend internship interview. They can show a polished group storefront or a small API they implemented personally. For a role asking about reliability, choose the example where they can explain a failure they reproduced, the change they made and the test that caught it. Choose the storefront instead if they can defend their own work on its checkout and the API was copied from a tutorial. Today, prepare a 90-second explanation with one redacted test result. The optional clinic lets students practise answering “What failed and how do you know it is fixed?” No employer data, private repositories or student submissions are needed. This example has not undergone graduate review.

## 14. State and business rules

- **Eligibility first.** Email control is separate from a verified claim and roster placement. A self-reported section is never an access grant. A visible graduate may offer written help, times, both or neither. A graduate may also request another graduate's help. No gender restriction on direct help. Confirm audience separately for each group feature.
- **Discovery.** Browsing all people remains possible within visibility rules. Written availability requires an eligible visible graduate, explicit switch and remaining monthly capacity. Report personal restrictions separately. A time requires an accepting mentor, an open future slot and weekly room. The existing 30-minute database lead applies, with the current one-minute form buffer on display. Sort available times earliest first and break ties by stable ID. Recheck on mutation. A stale offer gives alternatives without submitting elsewhere. Unknown availability means unavailable to select until retried.
- **Writing.** Verified requester in either visibility mode, never self. Require explicit per-request disclosure to the selected graduate. Limit three open per requester, one open per pair and two submissions per pair per Dhaka calendar month including withdrawals. Graduate budget 1–20 per month, initially 4 if enabled, counts all created except withdrawn. Declines and expiry consume capacity. Pause affects new requests. Open → answered, time offered, suggested, declined, withdrawn or expired. Sender alone may withdraw before closure. Suspension withdraws open requests. Reject responses at or beyond creation plus seven days regardless of scheduler. A suggestion or time offer closes the request without transferring content or reserving anything. Validate destination at response and again on use. If no longer available, allow another choice. A new request needs fresh confirmation.
- **Booking.** Generate 30-minute starts for the next 14 days from weekly Dhaka availability. Duration 15, 20 or 30 minutes holds the entire slot. One pending per pair and at most three future pending or accepted per requester, independent of writing. Pending holds a unique slot until earlier of start or 72 hours. Accept only with HTTPS meeting URL and within mentor's weekly ceiling of 1–10, default 3. Decline, expiry or permitted cancellation frees future time. Either participant can cancel before start. No silent rescheduling. First explicit report after end records completed or no-show. After three days distinguish automated completion as unconfirmed. Each participant can rate a completed session once. Reveal to counterpart when both rate or seven days after closure. A disputed result goes to support, never into attendance proof by default.

### F07 privacy boundary for written help

This replaces the proposed community-visibility prerequisite for **requesters** only. The graduate must still be discoverable and accepting. The current [ask gate](../../../app/(app)/members/[id]/ask/page.tsx) and [database trigger](../../../supabase/migrations/20261208100100_written_help.sql) refuse a private requester. The change requires separate owner review of authorization and the privacy notice, database approval and denial tests before activation.

1. Preview the recipient, the sender’s current displayed name, verified-member label, question and any optional link. Explain that the recipient can remember or copy shared details. The sender explicitly confirms this one delivery. No preselected sharing, directory change or reusable grant. Declining exits with no request, counter increment, notice or saved private draft. Changing recipient, content or displayed name invalidates confirmation.
2. At commit, authenticate the sender, recheck both parties, current name, limits, eligibility and consent for this exact payload. One confirmation can commit once. A retry returns the same result. On changed capacity or recipient state, show a failure without charging quota or transferring text. Neither a direct write nor a stale client may bypass these rules.
3. Only the assigned graduate may obtain the private sender's name through the open request. Derive it from the account, expose only the name and verification label and never grant a profile read. No copy in search, related profiles, Home, notification previews, logs or a referral. No broad profile join for this purpose. Existing authorized administrative access to identity is independent and grants no access to the question.
4. On any terminal status, including effective expiry even before the scheduled job runs, stop the special name lookup. Preserve the ordinary two-party history and its account-deletion rules. Ordinary profile visibility still applies independently. Reporting remains possible by request reference with no admin access to the exchange. Neither withdrawal nor hiding a profile can retract already read material. A suggestion starts a fresh choice and never carries over the sender's name or question.
5. Under missing consent, unapproved policy or failed authorization, keep the existing restriction in effect, explain the limit and offer approved guidance or a workshop. Never switch profile visibility. Treat this as an unmet private-help need in evaluation.
- **Events.** Standard member creates up to three upcoming pending or approved events, at least 24 hours ahead and within 180 days. Verified admin creation can publish directly with a logged decision and one-hour minimum. Others await admin approval or a reason for rejection. No retrospective audience broadening. Approved eligible RSVP → going or waiting. On release promote the oldest eligible waiter before start. Revoke seats after audience loss. Cancellation never counts as participation. Approval and actual hosting are distinct.
- **Jobs.** New real postings require a closing date from today through 365 days ahead. Accept through the last Dhaka day while active. No applications after closing even if scheduled closure is late. One per job and member, including prior withdrawals. Keep the current 20 submitted or shortlisted application limit. Poster can shortlist or reject a submission and reject a shortlist. Applicant can withdraw from submitted or shortlisted. Say before withdrawal that reapplication is unavailable. No referrals implied.

## 15. Roles and permissions

| Actor | Allowed | Boundary to prove |
|---|---|---|
| Visitor or pending member | Public help and rules, own account and claim as appropriate | No peer directory, application, RSVP, group or private material |
| Verified member | Permitted profiles, eligible events, requests and jobs, own records, reports | No access through a hidden profile, revoked link, stale result or changed roster. Private mode does not prevent an eligible RSVP. Explain host visibility. |
| Graduate | Member rights plus voluntary help, times and job posting | No automatic poster privilege for announcements. No participant list for unrelated events. |
| Confirmed group member | Only their eligible section and same-gender batch chat | Batch events follow verified batch, section events require matching confirmed section and gender. No publication of section on profile. |
| Organiser, poster or designated publisher | Own event attendance, own job applications or approved posting respectively | Event names limited to organiser and admin. Link limited to going members, organiser and admin. Rights end on revocation. |
| Admin | Reviewed claims, roster, audit, reports, suspension, moderation, publisher grants, events and permitted profiles | The [privacy page](../../../app/privacy/page.tsx) permits application messages, session records and feedback to administrators. No blanket CV, room or private written-help access. Report snapshots are explicit exceptions for reported content only. |
| Suspended or deleted | Suspended member sees status and appeal route. Deleted identity has no further access. | Deny protected reads and writes, including stale sessions. Handle blocked self-deletion and last-admin succession through the named operator. |

## 16. Trust, security and privacy

Use server validation plus database row policies, privileged-column restrictions, short-lived file access and audit events for administrative decisions. Test through the data boundary and the browser. No global caching of personal results. No privileged browser key. Preserve help content only for the pair, removed with either account. Before reporting, explain precisely what will be captured. Escalate a private exchange through the reporter's description without ingesting the conversation. Keep active reports restricted, remove closed reports after 12 months or earlier as required on account deletion. Check suspension and targeted admin conflicts. Provide working appeal contact before launch.

**Proposed real-data gates** need owner and institutional review. Preserve the 30-day decided-evidence cutoff and daily orphan cleanup. At day 7 flag a pending claim for review. At day 30 withdraw unresolved claims with notice and a resubmission path, then apply the decided cutoff. Limit CV access to the applicant and active job poster for a submitted or shortlisted application. Revoke poster access on withdrawal, rejection or closure and purge affected files on the next daily run after 24 hours. A current CV on a rejected or closed application lacks this guarantee. Block real CV intake until verified. Keep sender deletion effective for room reads and live updates, preserve only independently authorized report evidence, and enforce the existing 180-day chat maximum. Verify account deletion and file cleanup within the published two-day window. Stop affected intake on overdue purge.

Separate service participation, research consent, publication permission, optional alerts and any later search indexing consent. Declining research must have no effect on access. Obtain O2 before human research. No identity documents, credentials, raw questions or participant names in analytics or the repository. Require an approved retention and withdrawal plan for study records before collection.

## 17. Engagement and retention

A useful first visit ends when a member can name a step they can take. The answer is available without an RSVP. A later visit should have a reason such as a decision on a request, a session, an approved opportunity or a new need. Measure a return that advances an actual task. Ignore passive visits as evidence of retention.

Invite volunteers to choose a commitment, check the queue on an agreed schedule and pause at any time. Send one in-app notice per state change, with distinct scheduled reminders for approaching sessions. Suppress duplicate delivery on retry using recipient, record, transition and reminder window. Default to no external marketing or inactivity prompts. Give each returning graduate the eligible outcome feedback described in §§13–14. Do not display popularity, compliance streaks or pressure to accept more work.

## 18. Cold start and adoption

Before real outreach, satisfy §24. Ask five students and five graduates about their last actual decision and how they handled it. Choose a recurring non-sensitive topic only if at least two independent student accounts identify it and one qualified volunteer agrees to review the material. This is a recruitment rule, not an estimate of demand. Identify the facilitator, reviewer, publisher and two operators. Require a host and alternate for the clinic phase only. Confirm duties and availability before publishing. Use one cohort invitation through an approved CSE channel. Record refusals only as anonymous counts where permitted.

Use a verified member announcement as the standalone first offer. Test the host-supported option only after the need in §13 is demonstrated. Do not assume visitors can read a members-only notice. Explain the claim and timing cost before inviting them. If already too late for eligibility review, offer an approved public alternative if one exists and record the missed opportunity. A member can choose ordinary directory, private help or live booking without registering for the workshop. Pause new promotion when the review queue or host capacity exceeds the [pilot limits](IMPLEMENTATION-ROADMAP.md). No simulated members in the real service.

## 19. Technical constraints

Retain Next.js 16, React, TypeScript, Tailwind, session-bound Supabase Auth/Postgres/Storage and existing scheduled jobs. Use the current event and announcement records for the trial. A facilitator maintains a restricted run sheet outside the application under an approved study protocol. Do not instrument private interactions or add another database for the trial. Keep role-specific information out of shared caches. Filter and authorize before counting, ordering and paginating. On retry retrieve the authoritative result before repeating a mutation. Duplicate submissions must not create duplicate commitments.

Free tiers only. Before each cohort verify the current quota and observed usage for database, file storage, authentication mail, functions, hosting and delivery. Reserve capacity for authentication and cleanup first. Disable optional retrieval and secondary notifications before reaching a limit. If essential operations cannot run, suspend intake. No production dependency on a local model, paid inference or the developer's laptop. The [AI analysis](AI-OPPORTUNITY-ANALYSIS.md) gives a cost scenario. It is not a live bill.

## 20. Non-functional requirements

The following are proposed acceptance targets. Existing observations are recorded in [R-NFR-01–07](../Requirements.md).

| Requirement | Test and threshold |
|---|---|
| Access and integrity | Fresh isolated schema rebuild plus role and adversarial state tests. Zero unintended reads or writes, double bookings, duplicate seats or exposed secrets. Inspect returned data as well as controls. |
| Accessibility and recovery | At 375, 768 and 1280 CSS pixels, complete the core tasks with keyboard and visible focus, 200% text, reduced motion and working names. Zero serious or critical axe findings on those flows, no lost action or horizontal page overflow. Inspect layout manually as well. |
| Speed | Repeat five cold production-build runs per primary page and network profile on a fixed fixture. Target median LCP ≤2.5 s on Slow 4G and ≤5.5 s on Slow 3G with 4× CPU slowdown, CLS ≤0.1 each. Collect actual interactions separately, report p75 INP and target ≤200 ms when enough observations exist. Report sample size and missing measurements. |
| Search and failure | Preserve the 20-query lexical precision@10 and p95 latency protocol from the Master. Record load, data size and p95 under concurrency. Investigate >10% p95 regression versus same-environment baseline before acceptance. Apply separate AI gates in §12. |
| Resilience | Rehearse empty, loading, expired, permission-denied, double-tap, network loss and partial-read cases. No false success or empty queue on error. Declining push, an unavailable model and a failed external delivery cannot lose an in-app decision. |
| Operations | Record weekly backup and isolated restore tests before real intake, job health and escalation owner. Suspend affected operations on unauthorized disclosure or overdue deletion. Check real phones separately from emulation. |

## 21. Success metrics and data rules

**Primary pilot measure.** For each consenting eligible CSE seeker, pre-register one decision per cycle and their latest useful deadline, before choosing a route. Start the clock at the first attempt, including sign-up and approval delay. The cutoff is the earlier of that deadline or 168 hours later. If no personal deadline is stated use 168 hours. Include eligible participants who never pass review in time, find nothing, are full, decline exposure, receive no reply, cancel or miss follow-up. Separate ineligible people and those withdrawing consent per protocol. Deduplicate retries and route changes under the same participant code and decision.

Ask once at follow-up within 48 hours after cutoff, “By the deadline, did you receive guidance that gave you a specific next step?” Record yes, no or unknown, whether it arrived in time and the route credited by the participant. No advice text is required. Numerator is a confirmed yes in time. Denominator is all included person-decisions. Show counts, the fraction, unanswered follow-ups and the result among respondents separately. Zero denominator means unavailable. Credit only one primary route per decision, mark mixed attribution separately. A resource can produce an outcome if confirmed, but is never a personal reply. Do not infer outcomes from a click, booking, suggestion, automatic closure or current usefulness flag.

**Separate the member’s result from the service’s contribution.** For each comparison keep seekers in their original assigned arm through nonattendance, dropout and switching, subject to withdrawal of consent. Define N as included starters, Y as confirmed timely outcomes from any source, and A as the subset who confirm that the assigned route supplied a useful step by cutoff. Record actual exposure. A friend solving the problem counts toward Y only. Mixed cases with unclear attribution remain unknown for A. A cannot exceed Y. For the clinic comparison, record separately K, the subset of A who attended in time, still had an unresolved decision after guidance and confirm the workshop added a concrete step beyond the answer. An already resolved need never earns clinic credit. Do not infer causal effects.

At follow-up ask whether they acted on the step by the cutoff, with yes, no, too early or unknown. Report this separately from receiving useful advice. For participants who actually tried both routes record which they would choose for the same need, including neither, no preference and unknown. Report actual voluntary second contributions in a later cycle separately from promises. Do not collect question text to verify any of these answers.

- Report separately direct written answers by day seven, usefulness yes/no/missing per direct answer, suggestions, time offers, manually confirmed calls, auto-closures, workshop attendance and verified job decisions. Use the original creation timestamp for request latency. Existing booleans do not date ratings.
- For reach, report first attempts, unserved by reason, approval delays and those served outside their prior contacts. For effort, divide total reviewer, host, operator and follow-up minutes by confirmed on-time outcomes, reporting raw minutes if no one succeeds. Report repeat voluntary contributors among those invited back, plus avoidable notifications and safety cases.
- The approved run sheet uses random participant codes, topic code, arm, prior access to a senior, attempt and cutoff times, availability outcome, assigned route, actual exposure, prior resolution, timely usefulness, contribution, clinic increment, action taken, preference and minutes. Use coded choices only. Record repeat contributions under separate consented volunteer codes. Keep contact linkage separately with the study lead. No raw ID, questions, CVs, recordings or free-text answers. Purge linkage after the approved withdrawal window. A missing retention date blocks collection. Only release a consented aggregate to hosts for at least five distinct respondents, suppress identifiable breakdowns and complementary cells, and withhold the entire result when identification remains plausible.

## 22. Acceptance criteria and traceability

F01–F18 are the acceptance register. Each requires a successful allowed case, a denied or unavailable case, recovery and evidence against the exact revision. Use test IDs, role, data environment and build identifier. The [roadmap](IMPLEMENTATION-ROADMAP.md) maps these to release stages. A retained path inherits the corresponding source limits and role tests in the [feature inventory](FEATURE-AUDIT.md). Resolve any contrary documentation before changing behavior.

1. A private verified member can read approved guidance and join an eligible workshop without widening profile visibility. A nonmember cannot. Name visibility to the organiser and admins is disclosed before RSVP.
2. At capacity the last seat is allocated once and the next eligible person is wait-listed. A cancelled event offers no live meeting link. The guidance remains available if current.
3. A personal question is never redistributed. A full graduate, missed deadline or declined identity disclosure has a truthful no-service state. A person can leave without sending. Verify a private requester can consent once, remain absent from the directory, send to exactly one graduate and report a problem after closure. Test a different graduate, moderator, stale selection, forged sender, changed name, repeated confirmation, simultaneous withdrawal and answer, suspension, expiry before cleanup and deleted account. Expect one winning transition and zero newly authorized profile reads.
4. Reconcile a worked trial with three starters, one timely confirmed answer, one automatic closure with no confirmation and one missed verification deadline. Expected result is 1/3 with separate failure reasons. This is a test case only. Also test a person helped by a friend after missing the workshop. They increase Y but cannot increase A or K. An ambiguous source cannot decide expansion.
5. A marked deletion must prevent retrieval of the body through every ordinary reader. Old unread items must remain findable. A failed count must be visibly unknown. A single unauthorized disclosure fails release irrespective of score.

## 23. Risks and mitigations

| Risk signal | Accountable role and required response |
|---|---|
| No second host, repeated topics absent or one unanswered cohort | Facilitator pauses invitations, compares an existing community or a reviewed answer alone and records the gap. |
| New member misses deadline or private participant declines | Operator reports the lost outcome and provides the available alternative. No affiliation bypass or automatic visibility change. |
| Inappropriate group disclosure or abusive report | Moderator stops exposure, preserves authorized report evidence only and escalates to a second operator. Verify containment before restart. |
| File cleanup failure, missing operator or quota exhaustion | Technical owner stops affected intake, checks pending jobs and tests recovery with synthetic records. |
| Apparent success from self-selection, missing responses or demo records | Study lead separates cohorts, unresolved cases and data origins. Withhold comparative claims where exposures differ. |

## 24. Prioritized implementation roadmap

First protect the thesis demonstration, traceability and privacy. Complete O2 and the separate study approvals before recruiting. Respect the 25 December freeze. After defense require D-071 separation and recovery proof, then operate one staffed trial. Expand only on incremental benefit. [Delivery sequence and decision rules](IMPLEMENTATION-ROADMAP.md) are part of this specification.

## 25. Explicit exclusions

No paid plan, placement guarantee, public member directory, exposed section, automated identity or moderation decision, automatic forwarding, unsolicited direct messages, mandatory profile score, engagement leaderboard or general-purpose chatbot. Do not introduce donations, commerce, open feeds or recruitment automation. Reject timestamp-only deletion as a substitute for removing access. Excluding a proposal does not authorize removing existing code or data.

## 26. Future opportunities

Keep the [opportunity register](FEATURE-AUDIT.md#opportunity-register) outside the active build. Test an existing-channel resource, voluntary topic demand, a narrow private-introduction protocol and an agreed next action manually before adding infrastructure. Only F17 has a conditional AI experiment. Each new product scope requires evidence, an operator, its own permission model and acceptance tests.

## 27. Outstanding assumptions and validation

Do students lack a willing senior, does the verification cost outweigh the benefit, will graduates contribute twice, and does a clinic add anything beyond a reviewed answer? Use the [comparison protocol](IMPLEMENTATION-ROADMAP.md#comparison-and-stop-rules) and [counterarguments](ADVERSARIAL-REVIEW.md). A participant preferring private help is evidence against a universal group format. Keep separate questions about usability, useful help and retrieval quality. A successful thesis demonstration cannot settle adoption or institutional readiness.
