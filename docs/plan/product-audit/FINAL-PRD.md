# IIUC Connect · Master product requirements

**Version 2.0 · Final product specification · 19 December 2026 · D-094**

Maruf Khan and Md Minhajul Alam · IIUC CSE · Supervisor Jamil As-ad

**Authority.** All 15 interview rounds are closed. This document governs future product behavior. Later specific answers override earlier recommendations. The [165-decision register](DECISION-REGISTER.md) records the result. [Before and after](BEFORE-AFTER.md) separates current code, [v1.1](FINAL-PRD-v1.1.md) and the target. [Roadmap](IMPLEMENTATION-ROADMAP.md) covers sequencing. [Tasks](../Tasks.md) governs authorization. Documentation is complete. Implementation, redesign, migration, spending, recruitment and release remain outside this decision.

## 1. Executive summary

Build a verified professional network for IIUC CSE. A student with no contacts should be able to describe a real need, find a relevant and willing person or opportunity, act before a deadline and keep the relationship after graduation. A graduate can reconnect, get advice, hire or contribute on their own terms.

Start with one coherent path. A student asks in Banglish how to prepare for a backend interview on Friday. Search distinguishes an experienced graduate who is browsing from a peer who can help tonight. The student sees the evidence, asks one question, gets a clarification and updates a private preparation plan. If nobody is available, the student can still use an attributed resource, pursue a relevant opening or revise the plan. Never report a successful introduction on the strength of a click.

The flagship engineering contribution is explainable matching under limited mentor capacity. Career planning makes that intelligence useful over time. The network must still work with no paid model running.

## 2. Product vision

An excellent, sustainable university product comes first. Build from CSE to IIUC after evidence of operational readiness. Other universities are a later possibility. Preserve one account, professional history and confirmed communities across graduation. Give newcomers, peers and graduates independent reasons to return.

For the thesis, demonstrate one defensible computer science contribution in matching. Professional access, knowledge transfer and transition to work explain why it matters. Retain multilingual evaluation, evidence-grounded guidance and the literature review. Formal research questions and publication claims depend on supervisor direction. A simple method winning is a useful result. No claim of novelty, equity impact or improved employment follows from the specification.

## 3. Problem statement

A newcomer may know what they need but lack the name of a senior, a personal introduction, useful search vocabulary or permission to contact them. Existing group conversations can bury answers. An impressive profile can lead to someone who has no time. Graduates can lose their campus mailbox and cohort ties or be asked for open-ended commitments.

These are hypotheses about local need. Validate them against recent decisions and real workarounds. Preserve the [prior comparison research](COMPETITIVE-RESEARCH.md), [feature inventory](FEATURE-AUDIT.md) and [AI analysis](AI-OPPORTUNITY-ANALYSIS.md) as evidence, with their earlier scope recommendations superseded where they differ.

## 4. Target audience

First cohort — verified CSE undergraduates, recent and established graduates, including people without social connections, people who prefer not to exchange personal handles and professionals unwilling to mentor. Authorized departmental reviewers and operators support access. Prospective members can see public explanations and fictional examples. They cannot browse members. Employers outside the network receive no implicit account or recruiting access.

## 5. User personas

| Test persona | Situation | Useful outcome |
|---|---|---|
| First-year student | Incomplete profile, informal Banglish, low-end phone | Finds a peer or a concrete next step without a profile checklist |
| Final-year applicant | Interview this week, no alumni contacts | Gets actionable help in time or knows which route is unavailable |
| Research applicant | Choosing between industry and higher study | Compares prerequisites, time and relevant experiences |
| Graduate changing fields | Former email expired, declines mentoring | Recovers identity, reconnects and finds an opening |
| Busy contributor | Two hours available, requests concentrated on them | Limits work, answers once, pauses without disappearing |
| Department operator | Conflicting claims or serious report | Resolves an exception without access to unrelated conversations |

These are design scenarios. They confer no permissions.

## 6. Jobs to be done

| Job | First meaningful action | Completion |
|---|---|---|
| Join | Verify affiliation | Reach the correct network and understand group eligibility |
| Discover | Describe a need or find a known person | Choose an evidence-supported contact or a useful alternative |
| Communicate | Request or accept contact | Exchange messages safely without sharing social accounts |
| Grow | Set a goal and time budget | Complete a feasible step or obtain useful guidance |
| Advance | Compare a real opportunity to my evidence | Apply, register, collaborate or identify a requirement to resolve |
| Contribute | Offer a bounded service or publish experience | Help someone, see voluntary feedback and control future load |

## 7. Value proposition

Students get a route from an uncertain goal to a person, plan or opportunity. Graduates retain classmates, access opportunities and can offer as little as one useful answer. A verified affiliation establishes institutional membership. Job claims, skills and advice carry their own evidence. Departments can maintain accurate participation and handle harm without running every interaction.

## 8. Competitive positioning

| Existing route | Reason to try IIUC Connect | Comparison task |
|---|---|---|
| Facebook or batch groups | Confirmed communities and retrievable guidance | Find an applicable answer before a deadline |
| Messenger or WhatsApp | Contact without a personal social relationship | Approach and, if necessary, stop contact |
| LinkedIn or a directory | Shared CSE context, declared willingness and real capacity | Find someone relevant who can actually help this week |
| General AI assistant | Validated prerequisites, attributable local evidence and real actions | Produce and revise a feasible plan without invented openings |
| University notices | Relevant deadlines, eligibility evidence and saved progress | Find the right opportunity and complete its next action |

Compare completion, time, errors and usefulness against the strongest route available to that person. A trusted existing introduction may win. Consolidate or defer added work that fails this test.

## 9. Product principles

1. Let a member find value before asking for optional information. Ask only when the answer changes the result.
2. Separate finding a person, contacting them and obtaining help. Each carries different permissions.
3. Make one record authoritative. A feed item, reminder and search result lead to the same application, meeting or post.
4. Use explicit rules for facts and constraints. Spend inference only on a demonstrated improvement. Explain uncertainty.
5. Keep interaction lively and fast. Preserve keyboard, touch and reduced-motion access throughout.
6. Finish complete journeys. A polished screen with a broken next step fails acceptance.

## 10. Final feature architecture

These ten capability groups share data and permissions. They do not require ten navigation destinations.

| Capability group | Owns | Primary access |
|---|---|---|
| Identity and verification | Account, claim, cohort and transition | Entry and account |
| Professional profiles | Published profile, skills, journey and evidence | Profile and Network |
| Personalized Home | Commitments, professional feed and notices | Home |
| Network and intelligent discovery | Search, matching and connections | Network and global search |
| Messaging and communities | Requests, private threads and confirmed rooms | Messages |
| Mentorship | Written exchanges, appointments and offers | Mentoring |
| Opportunities | Jobs, events, scholarships, projects and collaboration | Opportunities |
| Intelligent career planning | Goals, prerequisites, comparisons and progress | Intelligent tools and Home |
| Notifications and personal workspace | Alerts, saved work and links to active records | Header and personal workspace |
| Administration and governance | Verification, reports, enforcement and operational checks | Restricted administration |

**Navigation.** Keep Home, Network, Mentoring, Opportunities and Messages predictable. Provide a prominent intelligent-tools destination and contextual access to the same operations. Desktop may expose a dedicated AI entry. Mobile keeps five primary destinations with obvious access from Home and search. Use an accurate label such as Career tools when AI is unavailable. No dead AI page, duplicate search product or generic chatbot. Profile, notifications and settings remain directly accessible. Validate placement during design.

**Visual direction.** Keep IIUC's forest palette, the landing globe and three stacked interactive sections. Preserve their liveliness through scroll, hover, touch and focus. Keep dark forest as dark mode, permit deeper shades and provide a coordinated light mode with readable contrast. Layouts and structures are open for a later redesign. Favor useful work over decorative counts. Retain a dashboard carousel only if it performs as well as simpler alternatives. Use cohesive typography and icons, real authorized campus imagery where it helps and related accent colors for intelligent tools. Give the landing page stronger motion, show meaningful processing progress, use fast animated feedback in messaging and keep repeated admin work restrained. No motion may obscure a deadline, delay a repetitive action or be required for understanding. Keep university identity without claiming endorsement.

## 11. Detailed functional requirements

Each ID owns a behavior across all entry points. P0 is foundational, P1 differentiates the product, P2 is expansion. Some P1 paths are essential to the defense (§24). For every row apply §14 state rules, §15 permissions, §16 data boundaries and §22 acceptance tests. The metrics below are measurements to collect, never reported results.

| ID | Actor, purpose and flow | Dependency, failure case and acceptance | Measure |
|---|---|---|---|
| F01 P0 | Visitor learns the value, creates a personal login and recovers it | Public help, operator contact, rules and accessible recovery. Expired proof offers a fresh start. Return paths must be authorized and internal. Use generic responses to unknown emails. Failed delivery allows safe retry. No member leak before verification | Recovery completion and failed sends |
| F02 P0 | Applicant establishes identity, sees status and corrects a claim | F01 and approved evidence. Handle duplicate ID, missing record, expired mailbox, correction and appeal without creating a second identity. Allow only one concurrent claim decision | Verified claims, delays, disputes |
| F03 P0 | Member publishes a professional identity and updates optional experience | F02. Name, department, batch, status and verification shown. Optional headline, role, company, skills, location, links, biography and photo. Initials, illustrations or faceless photos allowed. No impersonation. Separate academic verification, self-reports, linked evidence and independently checked credentials | Accurate lookup, corrections, stale records |
| F04 P0 | Member searches by person, skill or goal, filters and acts | F03 supplies the base directory. F17 adds ranking when available. Categorize people, posts, offers and opportunities. Keep exact search, typo tolerance, filters and conventional fallback. Explain empty results and unavailable assistance separately | Eligible Success@3, false suggestions, latency |
| F05 P1 | Member reads guidance or shares a professional update or journey | F03 and F13. Support attributed posts, milestones, challenges, lessons and resources. Allow comments and one reply level, reporting and controlled discussion. Expired guidance loses promotion. No compulsory workshop | Useful saves, next actions and reports |
| F06 P1 | Organizer proposes an event. Member registers, waits or leaves | F02 and review. Validate audience, capacity, changes and cancellations. One last seat has one winner. Waiting member sees status. Revoke cancelled meeting access | Attendance confirmed, promotions and missed changes |
| F07 P1 | Seeker asks a willing peer or graduate a focused question | F03, F04 and F08. Show recipient, topic, expected response window and optional link before send. One send, no separate identity prompt. Reject duplicates, blocked pairs and stale offers. Permit withdrawal | Direct useful answers, unanswered requests and expiry |
| F08 P1 | Mentor offers topics, responds, suggests a person, offers a time, declines or pauses | F02 and §14. All formats share workload. A suggestion neither forwards content nor reserves a slot. Optional feedback goes to the original helper. Decline needs no explanation | Minutes per answer, overload and repeat voluntary help |
| F09 P1 | Seeker chooses a free time, supplies a goal, requests a session and records outcome | F08. No written exchange prerequisite. Recheck the slot at acceptance. Provide controlled external meeting access and reminders. Distinguish cancellation, no-show and unknown attendance | Explicit completions and booking collisions |
| F10 P0 | Returning member resumes the most urgent action, then explores relevant activity | F02. Order by actual deadlines before limiting results. Use one Home with student and graduate emphasis. Begin with useful defaults. No registration or first-visit goals questionnaire. Failed counts show unknown and retry | Time to first useful action and missed deadlines |
| F11 P1 | Graduate posts a job or internship. Member applies and tracks a decision | F02, F19 and restricted files. Show audience and deadline. Prevent self-application and duplicates. Corrections, withdrawal and reopening follow §14. Recheck access to CVs | Complete applications, reviewed changes and stale listings |
| F12 P0 | Confirmed member participates in section and batch conversations after graduation | F02 establishes room entitlement. F21 supplies delivery. Verify placement on every read and send. Allow leave, mute, earlier history, own deletion and report. Explain pending placement. No automatic admin access | Wrong-audience reads, delivery failures, durable contacts |
| F13 P1 | Authorized publisher posts, updates or withdraws an official notice | F02 and publisher grant. Separate official from community posts. Show source, date and expiry. Discussion off by default. Revoke publication rights immediately on grant loss | Timely notices, stale notices and corrections |
| F14 P0/P1 | Member follows one notification to an authorized action | Source record and F02. Core in-app history is P0. Push, digests and optional email are P1. Filter unread before limiting, deduplicate retries and handle vanished destinations | Missed changes and duplicate notices |
| F15 P0 | Operator resolves claims, reports, stale listings or failed jobs | F02 and administrative grant. Surface verification backlog, open cases, overdue content, consumption, failed cleanup and mentoring supply. Routine cleanup automated. Record reasons, actor and outcome | Queue age, unresolved failures, operator effort |
| F16 P0 | Member reports harm, blocks another member, appeals or deletes an account | F15 and §16. Preview submitted evidence. Restrict only required actions. Test blocked re-entry, account deletion during review and revoked file access | Time to protection, successful appeals and purge failures |
| F17 P0 | Seeker expresses a need in English, Bangla or Banglish and inspects why a result fits | F04 and §12. Same audience for conventional and intelligent retrieval. Recalculate on changed intent. Never fabricate expertise or offer unavailable help | Quality by language, cost, coverage and zero unauthorized results |
| F18 Optional | Evaluator studies guidance alone versus a staffed topic session | Separate clearance, willing participants and named host. Use the [archived comparison protocol](IMPLEMENTATION-ROADMAP-v1.1.md#comparison-and-stop-rules) only for an approved study. Failure to staff it has no network effect | Timely outcomes, uncertainty and operator effort |
| F19 P1 | Member finds, saves or evaluates an opportunity and takes the relevant action | Verify publisher, type, scope, source, requirements, deadline or review date. Jobs and events use F11 and F06. Scholarships, higher studies, research openings, competitions and hackathons use attributable external application links or the appropriate internal job, collaboration or event record. Project listings accept voluntary interest and owner response. A closed record stays visibly closed | Eligible actions, unanswered interest and expired recommendations |
| F20 P0 | Member connects, requests contact, accepts, declines silently or removes a connection | F03 and F16. One pending unsolicited contact request per pair across connection and message requests. Resolve or withdraw it before submitting another. Never bypass a decline through another route. Connections list private. No popularity ranking | Accepted introductions, unwanted retries and reports |
| F21 P0 | Authorized participants exchange direct or group messages and recover after reconnect | F12 room entitlement or F20 direct permission. Real-time text, delivery state, unread counts, replies, images, PDFs, safe links, reporting, blocking and quick interaction feedback. Reconcile pending sends once. Expired attachments show unavailable | Lost or duplicate messages, reconnect recovery and send latency |
| F22 P1 | Member sets a goal, compares paths, completes milestones and revises a plan | F03, F17 and F19. Reuse facts and ask only for missing constraints. Persist progress, allow manual changes and work without generation. Warn when a deadline is infeasible | Feasible plans, unsupported claims and completed milestones |
| F23 P1 | Member resumes a saved resource, application, meeting or plan | F14 and owning records. Keep personal tasks and general calendars outside scope. Store references, check access again, preserve the member’s own progress if a linked source expires. No private copies through saves | Successful resumes and stale links |

**Publishing and communication scope.** Verified students and graduates can post appropriate professional content, collaboration calls and experience stories. Posting official notices, jobs and events follows separate grants. Order feed content by relevance, commitments and recency. No anonymous posts or engagement bait. Keep discussion controls with the publisher. Secondary messaging work after core reliability includes typing, reactions, edits, pinning, conversation search, controlled receipts and presence, mute and archive. Respect room notification controls from launch.

## 12. AI feature specifications

### Discovery and capacity-aware ranking

**Input.** A name, exact ID, skill, natural-language need, language, optional deadline, mode, filters and explicitly supplied goals. Normalize Unicode, Bangla and Latin spelling variants and reviewed aliases. Keep original text for the current interaction. Distinguish browsing, urgent help, mentoring, research collaboration and opportunity search. Ask a short clarification for ambiguous hard constraints. Never silently loosen them.

**Retrieval.** Resolve exact identifiers internally. Use normalized full-text, trigram and synonym retrieval as a baseline. Compare semantic vectors, hybrid retrieval and contextual reranking on the same authorized candidate pool. Combine lexical and semantic rank lists with a reproducible rank-fusion method. Retain direct exact-name and ID navigation. The first verified account gets working search, including a truthful empty peer result. No minimum directory size or separate indexing opt-in. If embedding or generation fails, return ordinary results without presenting them as model output.

**Eligibility before relevance.** Enforce membership, bilateral blocks, audience and published fields before retrieval and before display. For help, exclude self, wrong status when explicitly required, paused or stale offers, exhausted budget, unsuitable mode and unavailable times. Recheck again at submission. Unknown capacity cannot become an offer. Inactive members remain directory results for browsing. Require reconfirmation of active offers after 30 days without mentor activity, a tunable default. A current appointment survives a pause. Relevant peers, another time, a written option or a dated resource can be offered separately when constraints permit.

**Ranking.** Preserve a minimum independently judged relevance level. Use intent fit, evidenced expertise, topic overlap, willingness, feasible time, remaining capacity and competing demand. Score relevance first, then adjust among suitable candidates using projected load relative to declared capacity. Never route an unsuitable helper just to reduce load. Learn or tune weights only on development cases. Use stable identity as the last tie-breaker. Do not use follower counts or protected group attributes as ranking signals. A recommendation never consumes capacity.

**Output.** Show the source field or dated evidence for each reason, availability as of the last check, missing facts and permitted next actions. “Why this match?” must react to changed goals, filters and capacity. Show no invented compatibility percentage, unverified credential or guarantee. Allow feedback on relevance, stale information and incompatible goals. Adjust the member’s own preferences without silently training on their behavior.

### Planning and opportunity fit

| Operation | Deterministic work | Optional model work | Required fallback and test |
|---|---|---|---|
| Career roadmap | Compare a target competency set with supplied skills and evidence. Distinguish unknown from missing. Resolve prerequisite order and cycles, estimate hours, fit weekly capacity and deadlines, link relevant people and active opportunities | Interpret a goal or explain a validated milestone | Editable ordered milestones with sources, assumptions, completion criteria and progress. A cycle or impossible schedule must be surfaced with a correction |
| Path comparison | Recompute two routes using the same starting evidence. Recalculate effort and dates when time changes. Preserve completed steps | Explain trade-offs in plain language | Show changed gaps, time, resources and feasible next steps. Never predict employment or admission |
| Opportunity fit | Read current source, deadline, required versus preferred criteria and member-supplied evidence. Mark each met, unmet or unknown. Compute numerical thresholds directly | Extract complex requirements with source passages and correction controls | Show a checklist with evidence, missing facts and preparation suggestions. A closed posting cannot invite an application. Never declare official eligibility |
| Team suggestions, conditional | Compare complementary skills, project needs, willingness and overlapping availability against individual similarity | Interpret a project brief | Voluntary invitations only. Keep ordinary collaboration listings usable without recommendations |

**Engineering contract.** Maintain shared skills, career objectives, prerequisite edges, interests, evidence, opportunity criteria and capacity records. A recommendation references current source IDs, versions, relevant fields, checks and uncertainty. Plans are private, versioned and manually editable. A revision shows changes before replacing the saved version. Mark expired references, remove revoked details and preserve independent progress. No automatic regeneration on revisit. Validate structure, sources, eligibility, dates and contradictions before display. On validation failure omit the unsupported claim or return the deterministic result with an explanation.

## 13. User journeys and workflows

| Journey | End-to-end proof | Failure to rehearse |
|---|---|---|
| Join | Personal login → academic proof → verified profile → correct community | Missing record remains pending, no self-selected section |
| Discover | Search → evidence → change goal or deadline → new ranking → request | Best candidate fills up between reads. Return alternatives without double submission |
| Communicate | Accept connection or message request → exchange → disconnect → resume | Block during reconnect. No delayed message or cached profile bypass |
| Grow | Choose goal → inspect gaps → compare time budgets → ask mentor → complete step | Provider offline, milestone still editable, one optional clarification |
| Advance | Filter opportunity → verify requirements → apply or RSVP → monitor changes | Missing evidence stays unknown, deadline changes, wait-list seat reassigned once |
| Contribute | Confirm graduation → retain cohort → publish experience or offer help → answer → pause | University email expires. Personal login and confirmed ties survive |

**Defense sequence.** Use resettable fictional members and actual functioning paths. First show verification and automatic placement. Next change a Banglish query and mentor capacity live, explain the changed ranking and complete a guidance exchange. Finally compare career paths, act on a relevant opportunity, confirm graduation and return as a contributor. Each flagship demonstration includes the input, algorithm, actual supporting fields, output, changed input, failed case, fallback, latency and measured inference usage. Keep technical diagnostics isolated from ordinary members. Clearly label synthetic, prerecorded, cached and live results.

## 14. State and business rules

**Identity.** Verify a personal email for lifelong authentication and recovery. Undergraduates prove control of their own ID-based @ugrad.iiuc.ac.bd mailbox with a short-lived single-use code or link. Extract the normalized ID from that verified address. Check uniqueness and approved individual records. A missing roster permits pending registration only. Staff can repair records or help recover access. Any alternative to undergraduate email proof requires a separately approved institutional route. No discretionary bypass.

Alumni verify their chosen personal address and match department records by ID, name and batch. Establish that the claimant owns the identity via a department-controlled confirmation or independently reviewed certificate and ownership evidence. A known ID, directory facts, an invitation or a friend’s assertion cannot suffice. Prior verified students transition on confirmed graduation without re-registering. Batch prompts review. Mailbox loss or elapsed time never confers graduate rights. For uncertainty, withhold status-specific grants, notify and permit correction. For contested identity freeze affected changes, notify the existing account, seek independent evidence and a second reviewer, then allow appeal. No automatic transfers.

**Claims.** Draft → submitted → approved, returned for correction, rejected or withdrawn. Flag undecided claims at day 7. At day 30 notify and withdraw unresolved claims with a route to resubmit. Only authorized records populate batch and section. Keep historical confirmed enrollment after graduation. Group assignment needs approved placement even after general membership is verified.

**Contact.** Connections are mutual. Acceptance explicitly enables messaging by default. A non-connection can send one short purpose request if the recipient allows it. One switch disables new non-connection message requests. The recipient may silently decline. No message delivery before acceptance. A separate accepted conversation can exist without a connection. Removing a connection ends its automatic chat permission. Either party can stop messaging while connected. A direct restriction takes precedence over a new connection. Room membership, accepting help and event attendance never authorize private messages. Connection and message requests share a single pending record per unordered pair. A reverse approach opens that record for a decision. After a decline, apply a seven-day cooldown to the original sender approaching that recipient across both contact types and both mentoring formats. A recipient can still initiate contact. While a request is pending, never use a parallel unsolicited channel to approach that person. Existing accepted conversations remain governed by their own permission. Do not inspect private text to infer intent. A block overrides all contact. Existing reports and access to essential notices remain available.

**Messaging.** A send progresses from local pending to server accepted, then delivered only on acknowledgement, or failed with safe retry. Reuse a stable send ID. Reconnect from the last acknowledged position, merge missed messages and deletions, suppress duplicates and fall back to slower authorized refresh if needed. Recheck permissions on fetch, subscription, queued send and attachment retrieval. Do not queue sensitive writes offline as successful. Replies cannot resurrect deleted content.

**Mentor supply.** Display actual status, relevant experience and current availability without implying certified expertise. Verified peers and graduates may opt into topics such as CV review, mock interviews, research and portfolio feedback, written assistance, scheduled meetings or both. Use one shared workload limit across topics and formats, actual bookable times for live work and one pause control. Operational default — count open written exchanges, pending bookings and upcoming accepted appointments once each against a mentor’s chosen concurrent limit. Hold one workload unit while clarification is offered. Release it on closure or expiry. Pausing or lowering the limit preserves existing holds and commitments. Admit no new work until unpaused and below the limit. Submission atomically reserves the mentor unit and any required slot. Acceptance revalidates permissions, hold ownership and expiry, then atomically converts that exact hold to a commitment without requiring a free second slot or workload unit. A retry returns the original decision. Release each unit exactly once on expiry, withdrawal, decline, cancellation, closure or scheduled end as appropriate.

**Requester limits.** At most three outstanding requests across formats and one pending per pair. Accepted appointments are separate commitments. No additional member-facing monthly counters. Decline, expiry, withdrawal or answer releases the requester slot immediately. One optional clarification may stay open for seven days after an answer if the mentor permits it. On expiry close the exchange even without a reply. It consumes no new requester slot and prevents a parallel request to that mentor. Either person can close it. A clarification answer closes the exchange. A declined request cannot be immediately reissued in another format.

**Written guidance.** Open with a topic, one focused question of 10–500 characters, optional second question and optional HTTPS resource. Expire unanswered requests after seven days even if cleanup is late. Sender can withdraw while pending. Recipient can answer, decline, report, suggest an eligible person or offer a time. Suggestion and time offer close the original without reserving a slot, disclosing the question or automatically contacting anyone. Revalidate on use. Only the asker may give one voluntary usefulness response.

**Meetings.** Show future Dhaka times from a rolling 14-day window, with a minimum 30-minute lead. A 15, 20 or 30-minute meeting occupies a full 30-minute slot. Ask for goal and question. Pending hold ends at the earlier of start or 72 hours after submission. Acceptance requires a valid approved HTTPS meeting link and continued eligibility. One accepted booking per slot. Authorized participants alone can retrieve the link from the app. A copied external URL cannot be recalled by hiding it. On cancellation, block or loss of eligibility, revoke application access immediately and require the host to invalidate or replace the external link or enforce admission controls. Track host confirmation separately. Never claim provider-side revocation without proof. Apply this to external event links too. Decline, expiry or cancellation frees the reservation. No silent rescheduling. Record explicit completion or no-show, auto-close unconfirmed after three days and route disputes to support. Allow one optional rating each, revealed after both respond or seven days after closure.

**Jobs and opportunities.** Verified graduates post jobs and internships. Verified members may propose projects, teams and startup collaborations. External scholarships, research openings and competitions require an accountable source and an admin or designated publisher. One application per applicant and opening. Use Dhaka closing dates within 365 days and accept through the closing day while active. Preserve the maximum of 20 submitted or shortlisted job applications per applicant. Poster may shortlist a submission or reject a submitted or shortlisted application. Applicants may withdraw either active state. Only active postings count toward the limit. At deadline or closure, any remaining submitted or shortlisted item becomes closed without a recorded decision, even before cleanup. Terminal states release that quota and revoke poster file access immediately. Allow corrections only while submitted and before deadline. Notify a poster who already reviewed the changed submission. After withdrawal or rejection the poster may explicitly reopen one attempt on a still-active posting. A resubmission rechecks the deadline, capacity and permission, uses a fresh file grant and retains prior disposition history on the same application. Never revive a closed posting implicitly or allow duplicate active attempts. Closed postings accept no submissions. Collaboration interest can be accepted, declined or withdrawn. A referral or assignment is never automatic.

**Events.** A verified member can propose up to three upcoming pending or approved events, 24 hours to 180 days ahead. Admin review is required unless an authorized admin publishes directly with a logged reason and at least an hour’s lead. Audience choices use verified network, confirmed batch or confirmed section scope. Never broaden an approved audience silently. At capacity use a first-in eligible wait-list. Recheck eligibility and uniqueness on promotion, release and cancellation. Major changes to schedule, location, mode or participation requirements prompt reconfirmation. Display the deadline and hold seats for 48 hours or until one hour before the new start, whichever comes first. If no usable window exists, cancel and issue a new invitation. Release unconfirmed seats in order. Minor corrections and link replacements only notify. Cancellation revokes live links and never counts as attendance.

**Editorial defaults.** The decline cooldown, shared workload accounting, inactive-offer window, reply depth, application closure handling and reconfirmation window are product defaults chosen during reconciliation. Test them with realistic load and user scenarios before treating them as optimized values.

## 15. Roles and permissions

| Principal | Authority | Boundaries |
|---|---|---|
| Visitor or pending applicant | Public information, personal authentication and own claim | No roster, network, peer profiles, conversations, applications or group material |
| Member | Verified internal discovery, publishing, connection and eligible workflows | Status, current grants, placement, capacity and blocks narrow individual actions |
| Admin | Review claims and events, handle submitted cases, restrict and restore capabilities, oversee operations | No self-approval, general inbox access or privilege assignment to self. Escalate disputed ownership and lasting sanctions |
| Super Admin | Manage administrator grants, ensure independent review, resolve escalations and govern handover | Protect the last active administrator, log changes, require another qualified reviewer for own conflicts |
| Restricted, banned or deleted | A restricted account retains unaffected functions. Banned users retain appeal and authorized exit routes | Deny affected reads, writes and pending actions. Deleted users retain no session or peer access |

Only Member, Admin and Super Admin are roles. Applicant and enforcement states are separate. Student, graduate, mentor, organizer and designated publisher describe status or scoped authority. Organizers see only their event’s attendees. Posters see only their own authorized applications. Official notices require an admin or a designated graduate publisher. Group participation requires actual membership even for admins.

**Discovery.** Every verified, participating member is searchable inside the network, including inactive professionals. Show verified name, department, batch, status and badge plus voluntarily published details. Exact full-ID lookup is permitted internally without general display or inclusion in generated explanations. Keep section, gender, personal email, phone, raw records and credentials outside ordinary discovery. No public indexing, ordinary hidden profile or separate AI visibility choice. The same published fields are eligible for conventional and intelligent discovery. No per-request identity consent screen. Show who is involved at the point of action.

**Blocking.** Exclude the pair in both directions from profile URLs, ID lookup, suggestions, mentions, invites, connection and help requests, ordinary messages and targeted contact. Close pending approaches, revoke future meeting access and issue neutral cancellation notices without exposing a reason. Suppress blocked messages for the blocker in shared rooms by default. Explain possible residual group visibility. Preserve essential notices. Existing formal applications or event obligations go through authorized administrative handling if direct contact is unsafe. Unblocking never auto-restores permissions or relationships.

**Cohorts.** Preserve current confirmed section and same-gender batch room boundaries, with voluntary participation and notifications. Keep section placement and associated eligibility internal. Confirmed batch is sufficient for batch events. Section events require confirmed section and corresponding eligibility. An additional voluntary shared professional batch room is conditional on university permission and moderation capacity. No automatic merger.

## 16. Trust, security and privacy

Validate identity, state, ownership, limits and inputs server-side and enforce access in database policies, storage and live delivery. Keep privileged keys out of browsers. Use short-lived file access, rate limits on identifier lookup, verification, messages and reports, safe return URLs and generic recovery responses. Never put private results in a shared cache. Recheck on every read, queued action and permission change. Log privileged decisions without copying private content. A visible profile cannot establish account ownership.

**Data boundaries and target retention.** Confirm institutional and storage feasibility before real use. Use a published schedule, remove access immediately when required, verify physical cleanup independently and pause affected intake on overdue purge. Historical promises require a migration review before changing real records. No automatic exposure of live data, retroactive retention extension or user-by-user discovery opt-in is authorized by this document.

| Data | Who can use it | Lifecycle |
|---|---|---|
| Department register and verification evidence | Authorized reviewers for identity and placement only | No unregistered person enters discovery. Validate approved formats and maximum 5 MiB for exceptional evidence. Remove decided evidence after 30 days, clean orphans daily. Retain the minimum approved identity record |
| Published profile and search index | Eligible verified viewers, with pairwise blocks | Remove stale fields and derived results from access on edit, withdrawal of information, account closure or ban. Version indexes so obsolete jobs cannot republish old data |
| Direct text | Permitted conversation participants | While accounts remain open, subject to deletion. On account deletion remove that sender’s messages and uploads for both sides. The remaining person retains their own contributions. Inactivity alone is not deletion |
| Batch and section text | Confirmed room participants | Rolling 12 months, earlier on sender deletion or account deletion. Authorization applies to older pages, replies and subscriptions |
| Messaging attachments | Same authorized participants | 90 days maximum or earlier on message removal, sender deletion or access loss. Validate file signatures, type, size and content. Editorial default ceilings are 5 MiB per image and 10 MiB per PDF pending storage tests. Compress images, restrict PDFs and disallow executable and arbitrary archive uploads |
| Mentoring exchange, calendar and links | Assigned pair | Revoke meeting access on cancellation or closure. Remove private exchange with either account, subject to separately submitted evidence |
| Applications and CVs | Applicant and authorized poster for active submitted or shortlisted applications | Withdraw, reject or close to revoke poster access immediately. Purge superseded or released CVs in the daily cleanup after 24 hours. No use for matching or training |
| Saved resources and personal plans | Owner | Retain until removed or account deletion. References become unavailable on source removal or lost authorization. Saves never extend file life |
| Reports and appeals | Assigned, unconflicted moderators and reviewers | Capture only deliberately submitted evidence and selected context after preview. Preserve open investigations through deletion and appeal. Subject to approval, keep a restricted case-to-identity link until final resolution. Route a matching new claim to independent review without presuming guilt. Apply a confirmed sanction across linked accounts, then discard the temporary link. Purge case evidence 12 months after final closure under approved policy |
| Confirmed ban marker | Restricted enforcement process | Minimal protected identifier sufficient to prevent re-registration, separate from case content, only with institutional approval. Retain while sanction stands and review continued authority. Clear if overturned |

**Enforcement.** Use Restrict, Unrestrict and Ban. Warn where proportionate. Limit only implicated capabilities where possible. For immediate danger, temporarily restrict all interactions pending review. Confirm serious harassment, impersonation or repeated abuse through human investigation, independent review and an appeal route. A report alone cannot ban someone. Deliberate fabrication requires evidence. Never automate identity or sanction decisions. Provide a functioning support route for restricted members and supervised deletion, including last-admin handover. Revoke sessions, links, live streams and cached reads immediately on deletion and verify ordinary account/file cleanup within two days. Preserve only the defined evidence exceptions. Keep this release blocked if enforcement cannot survive subject deletion as specified.

**AI processing.** Internal discovery uses published professional fields by default. Exclude raw registers, credentials, private conversations, confidential applications, CVs, moderation material and unpublished drafts. Keep exact identity lookup internal. Explain any external processing before submission and send only necessary, minimized, permitted information. No bulk directory export. Separate research participation, publication approval and optional alerts from basic membership. Do not store private prompts in analytics or the repository.

## 17. Engagement and retention strategy

Start Home with the next meaningful commitment and a useful discovery action. Notify once per state change, route to the owning record and preserve an in-app history. Use optional push for time-sensitive activity, verified email for account events and optional summaries, and category or digest controls when needed. Never expose private content in previews. Handle denied notifications gracefully. Let volunteers pause or see voluntary outcome feedback. Avoid streaks, pressure and artificial activity. Measure returns driven by an opportunity, reply, milestone, contribution or relationship.

## 18. Cold-start and adoption

Begin with selected CSE batches, confirmed sections, peer helpers, recent graduates and experienced alumni. Prepare attributed guidance, current opportunities and willing mentors before inviting a real group. Peer projects, existing classmates, useful posts and career planning must work with sparse graduate supply. If the directory has one member, search still runs and explains absence of peers. Never seed fictional activity in a real community.

After the full defense and §27 gates, recruit through authorized academic channels. Monitor unmet requests and volunteer load before widening invitations. If supply fails, pause the affected offers and surface alternatives. The prior single-topic workshop is optional evaluation material. Its host, participant count, questionnaire and comparative results are not launch prerequisites.

## 19. Technical constraints

- Reuse Next.js 16, React, TypeScript, Tailwind, Supabase Auth, PostgreSQL, row policies, Storage, Realtime, scheduled work and Vercel where supported. Preserve useful existing search, session, event, job and administration behavior. Use one structured knowledge model in PostgreSQL. Defer graph infrastructure, multi-tenant administration and provider fleets until a measured need appears.
- Use transactional uniqueness and concurrency checks for identities, requests, capacity, bookings, applications and seats. Treat server time as authoritative. Store instants consistently and show deadlines in Asia/Dhaka with explicit timezone. Never depend on a scheduled cleanup to enforce expiry.
- Use one replaceable model interface and tested conventional fallbacks. Retrieve and filter before inference. Use the smallest adequate model. Reuse outputs only under unchanged inputs, access, evidence and version. Track calls, tokens, latency, failure and actual incremental cost per operation. A deterministic check such as minimum CGPA makes no model call.
- Support a two-to-three-day thesis demonstration with very low incremental spend, independently switchable enhancements and verified provider/API entitlements. No fixed $10 allowance. No purchase approved. Use quotas and fail closed on unapproved spend. Preserve useful search, scheduling, rules, workspaces and saved plans after costly enhancements are disabled. Funded production may enable only enhancements with demonstrated value within its operating budget. Confirm free-tier terms, headroom, backup and restore before any real cohort. Reassess based on measured costs and funding.
- Isolate development, demonstration and real-member data under D-071. Rehearse reset, restore and outages in three levels. Start with hosted live inference, fall back to an isolated local environment with real core workflows, then use clearly labeled recordings of verified paths if neither is available. Never present a recording as a live inference. No member records on a projected examination screen.
- Treat the current worktree as unfinished. Preserve staged, unstaged and untracked work. Resolve the existing chat merge separately before baselining any future build. Check local Next.js guidance before future code changes. Schema changes and releases need separate authorization.

## 20. Non-functional requirements

| Attribute | Acceptance target and evidence |
|---|---|
| Interaction and visual quality | Mobile-first interaction, equally complete desktop and tablet. Test 375, 768 and 1280 CSS px plus intervening widths, touch, mouse, keyboard and orientation. No clipped essential controls, accidental scroll traps or hover-only tasks. Test both themes |
| Accessibility | Target WCAG 2.2 AA. Check semantics, focus order and restoration, announced status, contrast, keyboard paths, readable errors, 200% text and reduced motion manually alongside automated checks. Provide static alternatives to globe and motion effects |
| Speed | Five cold production-build runs per primary page and profile. Target median LCP ≤2.5 s on Slow 4G and ≤5.5 s on Slow 3G with 4× CPU slowdown, CLS ≤0.1 per run. Target p75 INP ≤200 ms with sufficient interactions. Record environment and sample counts |
| Search | Retain the 20-query lexical precision@10 and p95 latency regression suite. Measure concurrent load, investigate over 10% p95 regression on identical fixtures. Target ≥95% technical completion and p95 ≤2.5 s for enhanced retrieval. Ordinary results survive timeout |
| Integrity | Zero unauthorized reads or writes, double allocations or duplicate side effects in the adversarial suite. Test DB policy, endpoint, storage and browser. No raw private data in logs |
| Resilience | Installable web experience, fast revisits, usable empty, loading, error, offline and retry states. No invented data or false saves. A signed-out shared device cannot reopen private content |
| Operations | Verify scheduled work, weekly backup and isolated restoration before intake. Document incident owner, rollback, capacity warnings and escalation. Stop the affected operation on unsafe failure |

## 21. Success metrics and data rules

**Product outcome.** Report monthly meaningful participation among verified eligible members. Count distinct people completing at least one substantive action during a Dhaka calendar month divided by distinct verified members eligible during that month. Qualifying actions include mutually acknowledged useful professional contact, confirmed useful guidance, an attended session, accepted collaboration, application advancement or a completed career milestone. Count a contributor when their exchange or session qualifies. Sending messages or accepting a connection alone does not qualify. Exclude page views, generated suggestions, tests, duplicate retries and passive notifications. Use minimal event metadata. Report join timing, cohort size and missingness. Measure repeat contribution and sustained useful relationships across later months separately. A short session cannot establish lasting benefit.

**Timely help.** For opted-in evaluation, record one need and its deadline before route choice. Ask once within 48 hours after cutoff whether usable guidance arrived in time. Divide confirmed timely outcomes by all eligible starters, including the unserved. Report unknowns, source of help, action taken, prior contacts, volunteer effort and uncertainty separately. Do not attribute outside help to the platform. The full comparison protocol applies only if that study runs.

**Technical contribution.**

1. Compare keyword, keyword plus reviewed aliases, translated or normalized queries, multilingual embeddings, hybrid, contextual and load-aware methods. Remove each contextual factor in turn. Fix authorized candidates, judgments, intent families and constraints across comparators. Include exact identity, novices, ambiguous requests, scarce and absent supply, stale offers and cold starts.
2. Begin with provisional 200–300 fictional CSE profiles, 60–100 independent intents, matched English, Bangla and Banglish variants and at least two independent judges where cleared. Separate tuning and test families before paraphrasing. Record disagreement and adjudication. Pilot workload and precision before settling size. These figures are targets.
3. Primary retrieval endpoint **Eligible Success@3** is the proportion of answerable intents whose top three contain an independently relevant, eligible and actionable candidate at query time. Report all-intent coverage, no-answer false suggestions, missed valid candidates, Precision@5, Recall@10, MRR, nDCG@5, language groups, cost and latency. Keep the proposed 10-percentage-point improvement over the strongest credible baseline with a positive paired 95% lower bound as an evidence threshold for a claimed material retrieval win. It never gates basic search.
4. Separately simulate simultaneous demand under identical arrival orders, capacity, expiry and acceptance assumptions. Count distinct learners obtaining suitable assistance, overload, wait and worst group change. Compare with relevance-only and capacity-filtered baselines. Use a declared minimum relevance grade and predeclare a non-inferiority margin before testing. Initial design default — at least 2 on a 0–3 relevance scale, and no more than a five-percentage-point absolute drop in Eligible Success@3. Prefer greater suitable coverage within those limits. A coverage gain is distinct from a retrieval win. Report sensitivity to the margin and keep human outcomes separate from simulations.
5. Compare planning against rules alone, generic generation, personalized generation and locally grounded guidance. Hold the model constant where possible. Blind reviewers to method and assess feasibility, actionability, correctness, unsupported claims, freshness and source traceability. Benchmark every model step against a credible cheaper alternative. Use the simpler option when it performs as well or better.
6. Version fixtures, split, seed, rubrics, model, settings, prompts without personal records, costs, hardware, timing, failures and uncertainty by independent intent. Preserve negative findings. No fabricated measurements, real-world impact or independent research claim without evidence.

## 22. Acceptance criteria and traceability

Every F01–F23 entry needs an allowed case, denial or unavailability, recovery and repeatable evidence on the tested revision. A deferred or unexercised path stays explicitly unverified. Pass functional, visual, interaction, responsive, accessibility, security, integrity, reliability, performance and demonstration checks together. Use a fixed browser rubric for hierarchy, comprehension, task completion, friction, accessibility, responsiveness, motion, speed, failure recovery and distinctive professional quality. Keep the prior version if a proposed change fails to improve the intended outcome. Browser evidence cannot substitute for real user testing. For each journey record the actor, fixture, expected state, observed outcome, screenshots or trace, console results and regression identifier.

| Adversarial fixture | Required observable result |
|---|---|
| First-year student, incomplete profile, no connections | Verified access leads to a useful action with no mandatory goals form |
| Graduate unwilling to mentor, returning after years | Account recovery preserves ties. Discoverable profile never appears as immediate help without availability |
| Informal Banglish or impossible constraints | Show evidence or clarify. No fabricated person, expertise or date |
| Unwanted contact and a pending cross-channel approach | Decline cannot be bypassed. Block removes exact lookup, suggestions, deep links and queued sends |
| Mentor overwhelmed, two last-slot attempts | One reservation, consistent remaining load, truthful alternatives. Clarification cannot double charge |
| Low-end Android, unstable network and motion sensitivity | Usable static equivalent, recoverable sends, no duplicate delivery or hidden task |
| AI service unavailable or invalid response | Search, rules and existing plans work. Unsupported claims are withheld. Usage report distinguishes attempted and completed calls |
| Account deletion during a case | Private content disappears as specified. Authorized case evidence survives. Banned identity cannot register anew where enforcement is approved |
| Last event seat, material change, withdrawn application, stale CV link | Single promotion, timely notice, no duplicate reapplication and denied stale file access |
| Changed graduation, revoked grant, logged-out browser | Correct placement and current privileges on next read across all surfaces |

Use the [register](DECISION-REGISTER.md) for owner intent, the [comparison](BEFORE-AFTER.md) for reuse boundaries and the [verification report](../../evidence/2026-12-19_prd-v2-verification.md) for document checks. Software acceptance still requires future execution.

## 23. Risks and mitigations

| Signal | Responsible party and required action |
|---|---|
| Missing permission or disputed identity | Department liaison pauses affected placement. Reviewer verifies independently. No roster exposure |
| Unwanted contact or ban evasion | Moderator restricts promptly, preserves selected evidence, escalates conflicts and offers appeal |
| Popular mentors repeatedly overloaded | Product owner reduces intake for that offer, measures capacity and supplies peer or asynchronous alternatives |
| Stale, biased or unsupported recommendations | Matching owner checks exclusions, evidence and language breakdown, switches to stronger safe fallback |
| Data cleanup, delivery or cost failure | Technical owner stops affected processing, verifies purge or restore and reopens only after proof |
| Demonstration breadth threatens quality | Team protects the three stories and postpones conditional extras. Disclose incomplete paths and failed trials |
| Institutional handover fails | Maintain named current operator, documented recovery and a closure plan. Do not promise institutional operation without acceptance |

## 24. Prioritized implementation roadmap

**Next step is planning only.** Inventory reusable local and external components, interaction patterns and motion resources. Evaluate fit, licenses, maintenance, bundle impact, Next.js compatibility, accessibility, theming and customization before selecting anything. Keep shadcn/ui as the base and one coherent motion library. No dependencies or screens are authorized here.

P0 secures identity, professional profiles, Home, discovery, connections, messaging, core notices, safety and operations. P1 adds mentoring, professional feed, contributions, opportunities, jobs, events, career planning and advanced notifications. P2 covers optional deeper relationships, referrals, extended tracking, extra media and expansion. These are dependency priorities. Deliver complete journeys across them.

The owner specified January 16 for the pre-defense. The planning date is **16 January 2027**, with the year inferred from the current academic timeline. The earlier December 25 freeze is superseded. Protect §13’s three stories and interactive ranking explanations. Prioritize path simulation followed by opportunity fit. Automated team formation is conditional. Keep quality gates even under schedule pressure. For sequencing and fallback decisions see the [roadmap](IMPLEMENTATION-ROADMAP.md).

## 25. Explicitly excluded functionality

Exclude a public member directory, anonymous entertainment feed, popularity competitions, forced profile scores, mandatory portrait, separate AI discovery choice, open unsolicited inbox, inbox mining, automatic sanctions or identity approval, unrestricted file delivery, general chatbot, fabricated compatibility percentages, job guarantees, automated assignment and paid dependency for basic participation. No in-app investment, fundraising, marketplace or donations. No blanket revival of the original ten AI features. Existing code, routes and stored data are preserved until separately authorized.

## 26. Future opportunities

| Candidate | Activation condition and bounded trial |
|---|---|
| Long-term mentoring | After a useful exchange both opt into a goal, duration and cadence. Either can exit without penalty. Measure completed goals and burden |
| Referrals | Only a specific opportunity and an explicitly willing professional with capacity. Private decision, no endorsement guarantee. Measure useful responses and unwanted approaches |
| Research and project teams | Test complementary suggestions against similarity using voluntary participation and real availability. Measure accepted, suitable collaborations. Never assign people |
| Entrepreneurship | Use existing startup listings, co-founder searches, mentoring and stories. Consider separate administration only after sustained demand |
| Additional communication and expansion | Defer built-in calls, voice messages, advanced media, large transfers, native apps and multi-university administration. Require evidence that current links, installable web and existing workflows fall short |

## 27. Outstanding assumptions and validation plans

| Gate | Evidence required | Applies to |
|---|---|---|
| O2 · supervisor and research | Confirm ethics, consent, AI use, reporting expectations, date and any formal research requirements. After clearance conduct separate interviews with five students and five graduates, plus two usability rounds of five. Record recent incidents and observed tasks | Human studies, recruitment for research and academic claims |
| O6 · department | Written authority for roster use, campus proof route, placement fields, individual graduation updates and any additional mixed room | Real verification and affected groups |
| Real members · D-071 | Full defense completed, isolated environment, authorized migration policy, validated recovery, institutional retention and ban approval, independent operator coverage, tested appeal contact, idle-account handling and file cleanup | Live intake and real data transitions |
| Service evidence | Confirm deployment access, current limits, sender delivery, real phone push, API entitlement, cost per capability and sustainable operator time | Claiming operational readiness or scaling |
| Product evidence | Measure sparse usage, blocked access, mentor capacity, local language quality and repeated professional benefit against realistic alternatives | Widening beyond CSE and making impact claims |
| Stewardship | Institution-controlled accounts, named maintainers, departmental representatives, successor training, funding, tested backup restoration, support and written handover agreement | University takeover and any wider expansion |

These are external facts or future tests. Product decisions are closed for this edition. No research result, departmental permission, operational approval or implemented capability is implied by this document.
