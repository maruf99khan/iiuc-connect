# IIUC Connect · Version 2 rollout plan

19 December 2026 · D-096 approves the visual direction. The page changes below are proposed for review. [Tasks](../Tasks.md) governs authorization. [PRD v2](FINAL-PRD.md) governs behavior. [Roadmap](IMPLEMENTATION-ROADMAP.md) governs sequence.

[Desktop](../../evidence/2026-12-19_network-studio/studio-desktop.png) · [Phone](../../evidence/2026-12-19_network-studio/studio-phone.png) · [Light tablet](../../evidence/2026-12-19_network-studio/studio-tablet.png) · [Evidence and limits](../../evidence/2026-12-19_network-studio/README.md)

**The directory sets the visual standard.** Carry its typography, forest palette, fine contour lines, responsive layouts and quick feedback across the app. Reserve the campus portrait animation for discovery. Give people a stable screen when they read messages, submit evidence or make a decision.

## What carries over

| Element | Adopt from the approved preview | Adapt before shipping |
|---|---|---|
| Color and depth | Dark canvas #061713, panel #0E251F, text #F5FBF6, muted #AEC7BE, mint #9BF6BD. Light canvas #F2F6EF, white panels, text #0E2E24 and green #006640. | Map semantic roles in the [existing stylesheet](../../../app/globals.css). Check contrast on photos, focus rings, disabled controls, portals and both themes. Preserve warn and danger colors. |
| Typography | Plus Jakarta Sans for headings, Geist for controls and text, italic serif for one expressive phrase on discovery surfaces. | Keep existing Next font loading. Use a system serif fallback. Test Bangla glyphs, mixed-script wrapping, long names and 200% text. Keep controls in plain type. |
| Art | Keep the project logo, actual campus aerial, subtle linework and individualized avatar colors. | Example portraits are fictional. Use authorized profile media or initials. Default to decorative nodes on the campus. Real profile links require the same visibility, block and eligibility checks as directory results. No implied endorsement, live presence or ranking. |
| Layout | Desktop header, filter rail and three columns. Tablet uses two columns. Phone uses one column, a filter sheet and bottom navigation. | Preserve source order. Keep the primary action above the keyboard, with touch targets around 44 CSS px and room for safe areas. Fit to content between tested widths. |
| Motion | A light moves along the campus path. Reordering preserves position. Opening a profile carries the selected portrait into detail. A bookmark confirms a save. | Use local CSS and Web Animations API first. Stop decorative work offscreen, in a hidden tab, during dialogs and on pause. Reduced motion starts static. Keep state changes immediate. Avoid repeating entrances on every keystroke or incoming message. |
| Dependencies | [Free source catalogue](COMPONENT-CATALOGUE.md), local components and selective Base UI behavior. | No additional animation engine planned. Recheck licenses for any copied file. Keep demo image bundles, inline scripts, fictional records and machine-specific font paths out of the app. |

## Implementation order

1. **Baseline first, after approval.** Preserve the current worktree, index, untracked files and all three conflict stages. Compare the chat variants and the admin relocation using the [baseline inventory](../../evidence/2026-12-19_network-studio/README.md#baseline-inventory). Reconcile them separately from visual work. Establish repeatable checks and record pre-existing failures before changing shared CSS.
2. **Shared controls and trust.** Align focus, forms, buttons, feedback, type and themes on the public entry, verification and profile paths. Keep current destinations reachable. Prove that a pending member cannot see protected records.
3. **Network first among signed-in destinations.** Take the approved directory through a real authorized search, a member detail and Back. Verify the full journey before rolling out the new member shell, Home, messaging and notifications. Keep the existing full profile URL, including direct visits. Only add quick view if it preserves history, focus and access checks.
4. **Mentorship and matching.** Add explanation and capacity states only when their underlying fields and checks are present. Test fallback search, changing availability and duplicate requests.
5. **Opportunities, contributions and planning.** Apply the shared patterns to listings, actions, saved work and career tools. Retain the separate roadmap gates for defense, studies and real use.

### Navigation contract

| Destination | Target and continuity requirement |
|---|---|
| Home | `/dashboard`. Preserve waiting and verified states. Keep a visible route to career tools when functional. |
| Network | `/directory` and member detail. Keep exact URLs, active filters, list position and focus on return. |
| Mentoring | `/sessions`, member questions and help threads. Keep distinct written and scheduled choices. |
| Opportunities | Group Jobs and Events under one reachable control with both links. Keep both route families and deep links. Never point a tab at a missing page. |
| Messages | `/chat`. Preserve thread links and unread information. The chat conflict must be reconciled before changing navigation. |

The current [mobile tabs](../../../components/shell/nav-links.tsx) are Home, Network, Mentoring, Jobs and Profile. Keep Profile, settings and notifications directly accessible in the header on phones too. Keep Announcements, Help, sign out and permission-based administration reachable. Preserve keyboard search and a visible touch launcher. Compare the existing [desktop dock](../../../components/shell/app-shell.tsx) against the header before switching. No route, menu feature or data removal is included.

## Page-by-page work

Every row names an existing route. The final column is a future acceptance check. New behavior depends on the corresponding PRD feature, even when the styling can ship independently.

### Entry, trust and safety

| Route | Keep | Version 2 change | Acceptance check |
|---|---|---|---|
| `/` · F01 | Globe and three stacked scenes | Apply the expressive heading, forest depth and one path through How it works. Leave member data off public artwork. | Pause, touch and keyboard reveal the same content. Static version remains readable. |
| `/about` · F01 | Project purpose and authorship | Use the campus crop, short introduction and clear authorship. | No institutional endorsement implied. |
| `/help` · F01 | FAQ and contact links | Group by task with secondary detail expandable. | Recovery and contact stay visible without expansion. |
| `/privacy` · F01 | Policy wording | Use a quiet reading column with anchored headings. | Links and long text reflow at 200%. |
| `/rules` · F01 | Rules and enforcement information | Reuse the reading layout and highlight how to report. | Keyboard users can reach reporting help. |
| `/sign-in` · F01 | Personal login and return path | Use a compact form with a still campus crop. | Autofill, incorrect credentials and internal return paths work. |
| `/sign-up` · F01 | Account creation | Show the distinction between login and academic proof. | No extra goals questionnaire or private member preview. |
| `/forgot-password` · F01 | Recovery request | Give a stable confirmation and retry action. | Responses protect account existence. |
| `/reset-password` · F01 | Password reset | Show field requirements and expired-link recovery inline. | A stale link leads to a fresh request. |
| `/verify` · F02 | Claim and correction workflow | Show plain-language status, evidence and next action. | Missing roster remains pending. No invented progress. |
| `/profile` · F03 | Profile editing and optional media | Preview the directory identity alongside editable field groups. | Separate verified affiliation, self-reports and linked proof. Preserve drafts on failure. |
| `/profile/delete` · F16 | Dedicated consequence review | Use restrained danger styling and a safe cancel action. | No accidental default confirmation. Explain retention during review. |
| `/report/[kind]/[id]` · F16 | Target and evidence | Add a readable evidence preview and clear submit state. | Retrying never duplicates a report or reveals private context. |

### Home, people and communication

| Route | Keep | Version 2 change | Acceptance check |
|---|---|---|---|
| `/directory` · F04, F17 | Real search, URL filters, member links and pagination | Recreate the campus banner, portrait cards, saved indication when supported, phone sheet and visible match evidence. | Search, filter, open and return without losing context. Test no matches, blocked members, unavailable ranking and a slow response. |
| `/members/[id]` · F03, F20 | Canonical profile and contact restrictions | Carry through avatar color and linework. Place role, evidence and next permitted action first. | Direct entry works. A pending connection cannot be bypassed through messaging. |
| `/dashboard` · F10 | One Home with role-specific emphasis | Show the nearest actionable deadline first and a smaller discovery area. Compare the carousel with a list. | Sort before limiting. Unknown counts offer retry. No priority action rotates out of view. |
| `/chat` · F12, F21 | Room access, history, composer and unread state | Use quiet thread rows and quick send, retry and attachment feedback. | Keep the reading anchor, restore after reconnect and honor a block during delivery. |
| `/notifications` · F14 | History and destination links | Group by time, distinguish unread in text and provide an accessible filter. | Unread filtering precedes limits. A removed target has an explanation. |
| `/announcements` · F13 | Official notice content | Highlight source, audience, date, expiry and corrections. | Withdrawn notices lose promotion. Official and community posts remain distinct. |

### Mentorship and opportunities

| Route | Keep | Version 2 change | Acceptance check |
|---|---|---|---|
| `/members/[id]/ask` · F07 | Recipient and focused question | Summarize topic and expected response above the form. | Preserve draft if the offer closes. Prevent double send. |
| `/sessions` · F08, F09 | Offers, requests, appointments and availability | Group by next action. Use clear dated time choices and a visible pause state. | Shared workload, three outstanding requests across formats, Dhaka time and last-slot conflict work. |
| `/sessions/help/[id]` · F07, F08 | Written exchange | Put the goal and reply state above the thread. Keep withdrawal and next steps explicit. | A suggestion never forwards text or reserves time. |
| `/events` · F06 | Existing browse and eligibility | Share filters and card rhythm. Lead with date and seat state. | Full, wait-listed and closed events are distinct without color. |
| `/events/[id]` · F06 | Registration and withdrawal | Keep changed details and applicable RSVP action together. | Last seat resolves once. Changed events expose reconfirmation. |
| `/events/new` · F06 | Proposal and approval | Group audience, schedule and capacity with a final summary. | Invalid dates keep entered information. Submission shows review status. |
| `/jobs` · F11, F19 | Search, filters and job links | Share the opportunity layout with clear employer, eligibility and closing time. | Expired listings cannot appear open. |
| `/jobs/[id]` · F11 | Application status and restricted files | Place requirements, evidence and the next legal action together. | Duplicate, stale and self-applications fail safely. Verify correction and withdrawal. |
| `/jobs/new` · F11 | Publisher controls | Group role, requirements, audience and deadline. | Reject unauthorized publishing and retain recoverable form input. |

### Restricted operations

| Route | Keep | Version 2 change | Acceptance check |
|---|---|---|---|
| `/admin` · F15 | Separate guarded shell | Prioritize actionable queues and overdue work. Use stable rows. | A non-admin sees no queue data. Unknown counts stay unknown. |
| `/admin/audit` · F15 | Audit history | Emphasize actor, time, target and outcome with readable wrapping. | Mobile preserves record context and access boundaries. |
| `/admin/directory` · F15 | Record management | Separate lookup, proposed changes and confirmation. | Show conflicts and preserve the selected record after retry. |
| `/admin/events` · F15 | Review actions | Keep schedule, audience and reason next to the decision. | A second reviewer sees an already-resolved state. |
| `/admin/reports` · F15, F16 | Case review | Separate evidence, restriction and appeal history. | Protect unrelated messages and restore focus after review. |
| `/admin/suspended` · F15, F16 | Restriction review | Show scope, reason and reversal action in stable order. | Restore only the approved scope. |
| `/admin/verifications` · F02, F15 | Restricted identity review | Present submitted proof, conflict and decision together. | Missing records, concurrent review and corrections cannot bypass identity checks. |

## Capabilities without a dedicated page today

| Scope | Placement and condition |
|---|---|
| F05 · professional updates | Home and profile. Keep author, date, source, one reply level and reporting. Separate official notices. |
| F19 · wider opportunities | Extend the Jobs and Events grouping when sources and actions exist. Distinguish external applications and expressions of interest. |
| F22 · career planning | Reach the same tools from Home and search. Show goal, constraints, alternatives and editable milestones. Keep manual progress available during provider failure. |
| F23 · saved work | Show private references and stale destinations in the personal workspace. Recheck access on each open. Never present local-only bookmarks as durable saves. |
| F18 · optional study | No navigation or participant-facing clinic by default. Requires separate clearance and staffing. |

## Evidence required before rollout

- **Baseline and regression.** Capture the exact revision, dirty paths, fixtures, dependencies and test environment. Run lint, typecheck and unit tests. Review scripts for data writes before running any authorized browser checks. Archive pre-existing failures separately.
- **Join and protect.** Start with `e2e/landing.py`, `auth.py`, `recovery.py`, `verify.py`, `privacy.py`, `safety.py` and `admin.py`. Verify anonymous, pending, member and restricted views.
- **Discover and communicate.** Use `directory.py`, `filters.py`, `search.py`, `dashboard_visual.py`, `chat.py`, `groups.py` and `notifications.py`. Include changed intent, last available mentor, disconnect and block. Keep the lexical regression suite separate from multilingual evaluation.
- **Grow, advance and contribute.** Use `mentorship.py`, `written_help.py`, `events.py`, `jobs.py` and `announcements.py`. Extend coverage for changed goals, failed generation, graduation, regained access and pausing an offer. Existing scripts alone do not prove these scenarios.
- **Visual and interaction checks.** Compare approved references with real routes in both themes at 375, 768 and 1280 CSS px plus intermediate sizes. Check motion on and off, keyboard, screen reader, touch, contrast, 200% text, console and hydration. Capture loading, empty, denied, stale, error, retry and success states. Use `e2e/motion.py` and `e2e/zoom.py` as starting points.
- **Speed.** Follow the [PRD](FINAL-PRD.md) with five cold production runs per major page and profile, CPU throttled 4×. Median LCP ≤2.5 s on Slow 4G and ≤5.5 s on Slow 3G, CLS ≤0.1 per run, p75 INP ≤200 ms when enough interactions exist. Keep a static illustration if the animated version misses targets.
- **Release.** Require review and QA with recorded evidence before seeking separate release approval. Keep data changes, migration, recruitment and public launch outside this design decision.
