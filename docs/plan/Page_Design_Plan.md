# IIUC Connect · Page design and interaction plan

**22 December 2026 · Working proposal · ui-audit · baseline eb6a372 plus local changes**

প্রথমে শুধু **L1.1** দিন। একই ক্যাম্পাস, লোগো আর রং রেখে হিরোর ছবি, লেখা আর গ্লোবের জায়গা আলাদা করুন। ফোন ও ডেস্কটপে পাশাপাশি দেখুন। অনুমোদনের আগে পরের অংশে যাবেন না। এই নথির কোনো প্রস্তাবকে কাজ হয়ে গেছে বা কাজের অনুমতি দেওয়া হয়েছে বলে ধরবেন না।

## Start here

**The product test.** A visitor should recognize IIUC, understand who can join and see a clear next step. A member should be able to find a suitable person, ask for help, and return to the same results. An operator should be able to make a careful decision without losing the evidence. These require three different levels of visual emphasis.

**Why change how we work.** The heavy disk, centered copy and darkened campus compete for the same pixels. Adding an animation to each cannot decide which one matters. Use one person or model to compose the full screen, then let someone else try to break the flow. Parallel work is useful for independent, read-only checks. A larger model alone cannot resolve two conflicting briefs. The screenshots establish a visual problem, not which agent caused it.

**Authority.** Follow [Tasks](Tasks.md), [PRD v2](product-audit/FINAL-PRD.md), [decisions](Decision_Log.md), the [selected Network study](../evidence/2026-12-19_network-studio/README.md) and [rollout](product-audit/V2-ROLLOUT.md). This document translates them into assignable pieces. The current files include unfinished changes. Read the live route, its actions and its tests each time. Keep staged, unstaged and new files intact. Where an interaction below requires a missing server capability, use the current supported path and record the gap. Do not create a fake button, claim or statistic. The F numbers refer to the PRD, not shipped features.

**Navigation.** [Working agreement](#working-agreement) · [Source map](#source-map) · [Motion](#motion) · [Shell](#shell) · [Landing](#landing) · [Public](#public) · [Account](#account) · [Members](#members) · [Mentoring](#mentoring) · [Opportunities](#opportunities) · [Communication](#communication) · [Operations](#operations) · [Future capabilities](#future-capabilities) · [Verification](#verification)

## Working agreement

- **One assignment** means one ID, one owner, one route or one landing section, one checkable change. Split at the numbered passes within a large ID. No simultaneous edits to a route, shared CSS, tokens or layout. The designer chooses composition and approves before the next pass. A reviewer can inspect a saved diff while a tester uses isolated fixture data.
- **Use the smallest capable worker.** Reserve Neon High, if available, for L1/L2 composition and scroll, C1 concurrency, or multi-role review. Medium can implement an approved screen, form or card. A lighter model can inventory strings and run a fixed matrix. Verify availability first. A standalone person or agent can use exactly the same brief.
- **Baseline first.** Save current desktop and phone views with the same data, viewport, theme, scroll position and motion preference. Lock the text, hierarchy, hit areas and still image before animation. Compare beside the selected study. If the first screen fails, fix that screen. Do not retheme unrelated routes.
- **No implicit work.** No installation, global stylesheet replacement, SQL, migrations, live data, new permissions, removal of a feature, push or release from a visual assignment. A shared primitive defect gets its own scope and a check on a second caller. Follow the repository approval rules. Keep the existing Next.js server/client boundary and read the local versioned guide before implementation.
- **Suggested order.** L1 still → L1 motion → L2 → L3–L6 individually. Resolve C1 correctness before decorative Chat work. Check S1 shell and M5 Network as reference screens, then M6 → T1 → T2 → T3. Finish A1–A4 → M2 → M1 → M3–M4, J1–J3, E1–E3, C2–C4, P1–P4, O1–O7 and X1. Recheck the cross-page journeys below. Skip an already satisfactory screen after recording why. This is a design review order, not a new project backlog.

### Copy this assignment into a new chat

~~~text
IIUC Connect. Work on ID L1.1, still layout only. Read docs/plan/Page_Design_Plan.md,
especially Working agreement, Source map, Motion, the one assigned ID and Verification.
Read AGENTS.md, CLAUDE.md and the current diff first. Keep one writer.
State the one goal, allowed files, current behavior and screenshot criteria in 4 lines.
Use the existing components and exact route actions. Preserve other people's edits.
Do not regenerate the page, import a kit, alter access or edit a second screen.
Capture matching before/after views, including 375x812 and 1440x820, and check 320px.
Test keyboard, focus, both motion preferences, light/dark where supported and one failure.
Show files changed, evidence, untested states and any blocker. Stop for visual review.
If a shared or backend change is required, describe it separately. No push or deploy.
~~~

পরের কাজের জন্য প্রথম লাইনে শুধু আইডি আর নির্দিষ্ট ধাপ বদলাবেন। উদাহরণ — **C1.2, Send feedback only**। ফল দেখার সময় জিজ্ঞেস করুন, “কোথায় চাপব, চাপার পর কী হলো, ভুল হলে কীভাবে ফিরব?” তিনটার উত্তর স্ক্রিনেই পাওয়া চাই।

## Source map

### House style

- **Foundation.** `components.json` selects shadcn/ui **base-nova**, neutral, Tailwind and Lucide. The actual app uses a mix of local components and Base UI. Import the local exported names below. A shadcn example is a reference, not a second theme. Do not run a generator over existing files.
- **Colors.** Use semantic tokens in `app/globals.css`, with scoped styles in `app/studio.css` and `app/(app)/directory/network.css`. Dark background / surface / raised / border / text / muted / brand / on-brand are `#061713 / #0e251f / #1a352c / #28453b / #f5fbf6 / #aec7be / #9bf6bd / #062419`. Light background / surface / border / text / muted / brand / on-brand are `#f2f6ef / #fff / #c8d9cf / #0e2e24 / #415e52 / #006640 / #fff`. Keep status colors semantic plus a word or icon. Never paste a dark-only KPI fill into the light shell.
- **Type.** Keep local Plus Jakarta Sans for display, Geist for text and controls, Bengali fallbacks from the current stack. Use italic serif for one short discovery phrase at most. Target desktop / phone sizes in px — landing H1 76/40, page H1 36/28, H2 24/21, card title 18/17, body 16/16, metadata 14/14. Body line height 1.55, display 1.08. Allow more leading for Bangla. Use actual line wrapping at 200% zoom. No clipped Bengali marks, tiny low-contrast labels or forced line breaks inside translated strings.
- **Grid.** Public inner width 1200, gutters 48/24/16, desktop 12 columns with 24 gaps. Member pages use the available width inside the shell, not a second full viewport. Use 4/8/12/16/24/32/48/72 spacing. Above 1024 available pixels, lists can support a rail. At 768–1023 use two columns only if each has at least 288. On phones stack one. Keep 24px section gaps on mobile, 32px in member desktop, 56/96px between distinct public sections. Cards 14px radius, feature frames 24px, 16/24px internal padding, one border. No card around every field.
- **Recognition.** Keep the existing logo, campus photograph, original colored portraits, fine line motifs and mint action. Use one focal graphic per viewport. No stock people, fictional endorsements, invented usage numbers or generic gradient dashboard. Keep production interface copy in the existing language. The English examples here are copy proposals.

### Component recipes

Paths are relative to `components/` unless they begin with `app/`. The selectors below describe composition, not new packages or APIs.

| Recipe | Import or adapt here | Use it this way |
|---|---|---|
| Frame | `ui/page.tsx` Page, `ui/page-header.tsx` PageHeader, `ui/motif.tsx` Motif | wide for lists and split details, form for settings, reading for queues, narrow for one decision. One H1. Motif only on discovery or editorial pages. |
| Panel | `ui/card.tsx` Card + `ui/badge.tsx` Badge / Chip | One task per surface. Heading, evidence, action. Badge indicates state, Chip represents a property. Static panels never lift on hover. |
| Action | `ui/button.tsx` Button / LinkButton, `ui/icons.tsx` Icon, existing Lucide icons | LinkButton navigates, Button mutates with explicit submit type. One primary per decision group, quiet for secondary, ghost for tertiary. Use existing danger styles on destructive controls. |
| Person | `ui/avatar.tsx` Portrait / Avatar + `app/(app)/directory/member-card.tsx` | Portrait for a profile or directory. Avatar for dense rows. Name links to profile, other actions are siblings. Never nest buttons inside a link. |
| Browse | `ui/nav.tsx` Segmented / Pagination, `ui/browse.tsx` SidePanelLayout | URL-backed sections and back behavior. Rail becomes an inline panel on a phone. Keep active text visible. |
| Form | `app/(app)/field.tsx` Field, `components/form/section.tsx`, `form/error-summary.tsx`, `form/file-drop.tsx` | Keep existing wired inputs and native submit. Label, constraint, control, error. Group related fields. File picker works without drag. |
| Feedback | `ui/feedback.tsx` Skeleton / EmptyState / Alert | Reserve final geometry. Distinguish zero, denied and failed. Give one valid recovery. Announce success once. Never turn a failed query into zero. |
| Explanation | `ui/faq.tsx` FaqList + `content/faq-data.tsx`, `shell/info-page.tsx` | Shared answers, real links and native reading order. No separate answer copy for the landing teaser. |
| Motion | `motion/primitives.tsx`, `motion/flow.tsx`, `motion/pills.tsx`, existing CSS | Reuse Reveal, Scene, Grow, MovingList, CountUp and Pills selectively. No second animation engine or new global scroll handler. |

**Where to borrow details.** The [project catalogue](product-audit/COMPONENT-CATALOGUE.md) records these references. Compare [shadcn Base Field](https://ui.shadcn.com/docs/components/base/field) for form spacing, [Combobox](https://ui.shadcn.com/docs/components/base/combobox) for searchable skills, [Sheet](https://ui.shadcn.com/docs/components/base/sheet) for narrow filters, [Radio Group](https://ui.shadcn.com/docs/components/base/radio-group) for answer choices, [Alert Dialog](https://ui.shadcn.com/docs/components/base/alert-dialog) for destructive confirmation and [Table](https://ui.shadcn.com/docs/components/base/table) for audits. Compare [Magic UI Animated Beam](https://magicui.design/docs/components/animated-beam) only for line rhythm. Keep the local SVG path. None of these links instruct the implementer to install or copy a demo. First use the existing equivalent. If inadequate, document licensing, keyboard behavior and bundle impact before proposing a dependency.

## Motion

Keep the screen usable at frame zero. Use the existing ease-out `cubic-bezier(.16,1,.3,1)` for arrivals. Exit faster than arrival. These are targets per interaction, not permission to change the global defaults.

| Code | Trigger and movement | Duration and limits | Reduced motion |
|---|---|---|---|
| FX0 | Read, type, change focus, inspect evidence | No entrance delay. Ring appears immediately. | Same |
| FX1 | Press primary button, scale to .98 then release. Directional arrow travels 3px on hover | 100ms down, 160ms back. Fine pointer only for hover | Retain ring and contrast, no scale |
| FX2 | Actionable card gains border contrast and a soft shadow. Keep pointer targets stationary (D-038) | 180ms out, 150ms back. Avoid transforms on touch | Border only |
| FX3 | First visible editorial block rises 12px and settles. Secondary items follow by 45ms | 350–450ms, max three items. Once per section. Never hide the LCP heading | All visible immediately |
| FX4 | Selected tab indicator moves to label, list reconciles by stable ID | 200ms indicator, 240ms list. Keep height and focus stable. No cascade on refetch | Immediate update |
| FX5 | Open sheet from nearest edge, dim backdrop. Close restores trigger focus | 240ms enter, 180ms exit. Escape, outside dismissal where safe, inert background | Instant |
| FX6 | Open detail from a matching card. Optional portrait continuity, otherwise opacity only | 220–350ms once. Reverse on Back when possible. Skip on direct entry or unsupported browser | Native navigation |
| FX7 | Save, send or resolve. Keep button width and switch to a named pending state. Check appears after confirmation | 140ms icon fade, 300ms status emphasis. If slow, keep text visible. Never delay submission | Text and static icon |
| FX8 | Tiny route dot follows one SVG line, or one orbit within a heading | 1.6–2.4s once in view, then rest. Decorative, hidden from assistive tech | Dot fixed at endpoint |

**Runtime rules.** Check both the site preference and the operating system with `reducedNow` / `useReducedMotion` and the existing CSS. The local Windows browser reported reduced motion during inspection. Inspect both states deliberately. Respect a new preference without reload. Never force animation to compensate for a quiet machine. Pause offscreen and hidden-tab work. A page must remain readable without canvas, animation, JS hydration or a successful intersection callback. Avoid continuous blur, layout thrash, a second canvas, and concurrent looping demos. No **Resume** button. Keep existing user motion settings reachable independent of the hero. Verify a way to stop sustained movement and flag any accessibility gap before release.

## Shell

### S1 · Navigation and appearance

- **Sources.** `app/layout.tsx`, `app/(app)/layout.tsx`, `app/(auth)/layout.tsx`, their templates, `components/shell/` app-shell, nav-links, sidebar-nav, glass-bar, wave-dock, navigation-mode, member-shell.css, command-palette, display-controls, account-link, sign-out-button, skip-link, one-member-per-tab and push-guard. Work on one named component per assignment.
- **Desktop.** Preserve the existing navigation modes. Keep Home, Network, Mentoring, Jobs, Events and Chat discoverable. If grouping Opportunities later, expose both links by keyboard and maintain deep links. Retain Announcements, Notifications, Profile, help and sign out. Separate admin entry for eligible users only. Current location stays legible without color.
- **Phone.** Prioritize the current bottom destinations, show the remaining routes in the existing secondary navigation. Keep safe-area padding, 44px action targets, a reachable account control and readable unread labels. The keyboard cannot cover a form action. Suppress competing dock movement while typing. Only one navigation mode is focusable.
- **Interaction.** FX4 active indicator, FX5 palette. Escape restores focus. Theme changes keep scroll, draft and selection. A member switch clears the previous account’s content. Permission denial for alerts leaves in-app history usable. Test deep link after sign-in, Back, page refresh, sign-out, two tabs, keyboard-only navigation and system theme change.

### X1 · Loading, missing and failed pages

`app/error.tsx`, `app/not-found.tsx` and their `app/(app)/` equivalents. Use Frame narrow + Feedback. Keep the signed-in shell where present. Show a short reason, Retry on recoverable failure, and Home or the owning list as fallback. Do not expose record existence, stack traces or tokens. A route skeleton should match its final page width. FX0 on errors. Verify an unknown public path, missing member record, expired access and retry after a failed fetch. No endless skeleton.

## Landing

**L1–L6 · `/` · F01 · `app/page.tsx`.** One continuous journey. Use `components/landing/` for the sources below. Start with a still composition. Scope later tasks to the named section, even when sections share a file. The page has one main heading and one main element. Preserve authenticated destinations in JoinButton.

### L1 · Hero — ক্যাম্পাস আগে, গ্লোব পাশে

**Observed.** At 1440×820 a nearly opaque centered globe covers the campus. Three large lines, a verification pill and a repeated verification claim cover the globe. The last word “jobs.” sits alone. At 375px the top gap is disproportionate and the same orphan remains. This is a hierarchy and crop issue even in a still frame.

**L1.1 · Still composition.** `globe-hero.tsx`, `app/page.tsx` hero children, `components/shell/site-header.tsx` landing variant only if necessary. Keep `/brand/campus-aerial.webp`. Use a directional forest scrim over the copy side, fading from about 82% to 18% over the image, with a separate low-contrast top gradient for the logo. Reposition the crop so a recognizable landmark remains clear between copy and globe. Do not cover the central campus with an opaque circle. The real photo is the hero image.

~~~text
1440 × 820      inner span 1200                         375 × 812
┌───────────────────────────────────────────────┐       ┌───────────────────────┐
│ IIUC Connect                          Sign in │       │ IIUC Connect  Sign in │
│                                               │       │                       │
│  IIUC · CSE community         fine mint arc  ·│       │ IIUC · CSE community  │
│  Find your people             ·             · │       │ Find your people      │
│  at IIUC.                campus landmark   ·  │       │ at IIUC.              │
│  Two short lines of          visible       ·  │       │ One short explanation │
│  useful detail                            ·   │       │ [Create an account →] │
│  [Create an account →]                 ·      │       │                       │
│                     lawns and roofline        │       │ campus + dotted arc   │
└───────────────────────────────────────────────┘       └───────────────────────┘
~~~

- **Copy lock for the first comparison.** Eyebrow “IIUC · CSE community”. H1 “Find your people at IIUC.” Set “at IIUC.” in mint italic, the rest upright and near white. Support “Meet verified students and graduates. Ask a question or book a mentoring session.” Primary “Create an account” with the existing arrow. “Sign in” stays at top right. No second badge or generic slogan. Keep the existing signed-in action for a returning member.
- **Desktop.** Header about 80px high, align logo and copy at the same gutter. Place text across 5–6 columns, heading up to 620px, support up to 46ch, vertical rhythm 12/20/28. Keep the copy center near 47% viewport height. The rightmost quarter carries a thin arc of dots, no planet fill, labels, glow over text or city tooltip. Preserve open space around the mosque or central campus.
- **Phone.** Header 60–64px high. Start the eyebrow 40–64px below it. Text spans the inner width, CTA at least 48px tall and above the fold at normal text size. Use the lower third for the crop and arc. At 320×568 or zoom, let content increase the height naturally and reduce decorative art before reducing type. No fixed empty 200px spacer.
- **Acceptance.** Save the two matching crops without motion. Cover the arc temporarily during review. The photo, promise and action must still stand on their own. No lone final word in supporting text at 375 and 1440. Verify contrast over the brightest crop, logo hit box, correct account destination and no horizontal overflow.

**L1.2 · Motion only after L1.1 is accepted.** Use the existing canvas and `lib/landing/globe.ts`. Preserve the current 12°/s hero target, steady and perceptible. No drag, pointer capture, hover response, tab stop, Pause or Resume UI in the hero. Keep the heading visible from first paint. One FX3 accent on the eyebrow or support, FX1 on the CTA. With reduced motion retain the arc as a still graphic. Compare timestamps 0 and 2s with normal motion, then repeat with reduce. Landmarks should not move.

### L2 · Explore the globe — পরের অংশে নিয়ন্ত্রণ

**L2.1 · Transition.** Keep the same `globe-hero.tsx` canvas, `lib/landing/globe.ts` placement math and `#globe` deep link. Derive the anchor from the second section, replacing reliance on a fixed 1300px offset in a later scoped change. Measure usable height after header and zoom. Use native scroll. Over one short transition distance, fade out the copy and campus, move the arc to its new center and reveal the full sphere on forest. Fade the next copy in only when the previous heading clears. Scrolling backwards reverses the same interpolation. No scroll snap, mandatory wait, persistent wheel interception or separate duplicate globe. Prefer two normal blocks in reduced motion, landscape phones and short viewports.

**L2.2 · Resting frame and input.** Left 5 columns — “Where could a conversation take you?”, one line about finding people by skill or field, “Find people” → `/directory` with the existing sign-in return, and “Illustrative cities, not member locations.” Right 7 columns — whole sphere with at least 24px clearance to all edges. Diameter bounded by both available width and height. Phone order is heading, hint, centered sphere up to viewport width minus 40px, disclaimer, CTA. Let the section grow. The full sphere must be reachable on screen without cropping at rest.

- Activate hit testing only here. Free 16°/s, hover 3°/s, direct manipulation suspends drift. Drag horizontally to rotate. Vertical swipes scroll the page. Release without a jump or an explicit resume control. Tooltip stays inside the viewport and clears on exit, blur or Escape. Provide keyboard rotation on the focused globe with a short instruction, no trapping Tab. In reduce, only deliberate input moves it. No data depends on rotation.
- Test anchor load, fast scroll both ways, resize while halfway, phone orientation, drag off edge and release, Tab to CTA, no canvas support and background tab return. Record a short capture showing the transition plus pointer response. `e2e/landing.py` and `e2e/motion.py` are starting points.

### L3 · How it works

`how-it-works-stage.tsx`. Keep three stacked scenes, one human story. “Verify your IIUC details” → “Find a graduate” → “Request a time”. Left 4 columns for the active step and progress, right 8 for the associated local demo. Show a fictional verification outcome, a skill match and a proposed Dhaka time. Clearly label the example. A request is pending until accepted. Do not show an invented audit number or imply all reviews are instant.

Show all three in natural order on mobile and reduced motion. In a wide, tall viewport, transition the active example by 12px and 300ms opacity, with the old example leaving first. FX8 traces a single route once. Never stack invisible controls over the visible card. Check rapid scrolling, tab order, all text with motion off and no repeated empty pinned screen.

### L4 · Search, mentoring and extra tools

`demos.tsx` with `SearchDemo`, `RequestDemo`, `JobsDemo`, `NotifyDemo` and `PrivacyDemo`. Preserve the existing sections. Assign the two following passes separately.

1. **People and requests.** Two alternating 5/7 rows on desktop. Explain a concrete action in 1–2 lines beside its example. Show an example skill query with a matched chip, then a request for one time slot with its pending state. Use the same fictional person in both. Phone reads heading, purpose, example in that order. Animate the highlight once with FX4. Do not replay typing indefinitely.
2. **Tools.** Adapt existing tiles, jobs 4/6, notifications 2/6, privacy full row. Job title, employer and deadline. One notification points to the example request. Privacy demonstrates exactly who can see the example profile. On phones use three simple stacked previews. No live-looking form submission inside a static demo, no 3D tilt on text-heavy tiles. Test at 320 and 200% with no hidden CTA.

### L5 · Audience and trust

`audience-spotlight.tsx` and `trust-stack-3d.tsx`, one at a time. Keep the student and graduate viewpoints. Lead with one benefit for each, such as “Ask about your first interview” and “Offer one time that works for you.” Preserve existing selection semantics. FX4 on intentional selection, no timed switching.

Use the trust layers to answer “Who checks my ID?”, “Who can find me?” and “How can I report a problem?” Keep precise policy details linked to Privacy and Rules. Restrict perspective to decorative layers behind the text. Stack full-width readable rows on touch. A chosen row may rise 4px for 180ms, with its hit area stationary. Check every visible corner, tab order, light and dark contrast, and target overlap in axe. A focused recheck alone does not close the earlier full-suite failure.

### L6 · Connectors, FAQ and exit

`route-link.tsx` supplies the existing three connectors. Use FX8 on the default, tick and merge paths only as they enter the viewport. Keep a fine line and terminal dot when still. Do not accumulate extra scroll spacers on narrow screens. In `app/page.tsx` use Explanation for the FAQ teaser. Questions on the right, Help link and short heading on the left. Mobile stacks with an always-visible Help link. `components/shell/site-footer.tsx` closes the page with working public destinations. Check every internal link, Space/Enter to expand answers, focus visibility and no dead decorative controls. Keep the public page free of real member data.

## Public

P1–P4 use `components/shell/info-page.tsx` and the existing public header/footer. Keep the public return path available without sign-in. Sibling source filenames below resolve from the listed page unless explicitly qualified.

### P1 · `/about` · About · F01

**Source** · `app/about/page.tsx` and Explanation.

- **Desktop** — Use a short campus crop, one sentence on purpose, a readable timeline of the four existing steps and two plain sections about verification limits and authorship. Put project credits below the explanation.
- **Phone** — One column. Keep the numbers aligned left with the step titles. Collapse the crop height before shortening the description.
- **Behavior** — Move from email confirmation to submitted details, human review and appropriate discoverability. Distinguish a student project from university endorsement. Preserve real author credits and links.
- **Feedback** — FX3 once on the timeline, FX0 for policy text. Missing photo leaves a complete introduction.
- **Prove** — Follow each link anonymously. At 200% zoom the step order and the limits of verification remain clear.

### P2 · `/help` · Help · F01

**Source** · `app/help/page.tsx` and Explanation.

- **Desktop** — Top recovery and report links. A 240px topic rail on the left and FAQ groups on the right with stable anchors. Contact details remain outside collapsed answers.
- **Phone** — Topic links wrap above the first group. Give anchor targets room below the header.
- **Behavior** — Recover → `/forgot-password`. Report guidance → `/rules#after-heading`. Open a question with Enter or Space and retain the trigger on close. Use the same answer text as L6.
- **Feedback** — Chevron turns 90° in 160ms, disclosure opens within 200ms. FX0 with reduced motion. No focus jump.
- **Prove** — Open a topic URL directly, copy it, go Back, tab across expanded links and confirm recovery is visible with every question closed.

### P3 · `/privacy` · Privacy · F01/F16

**Source** · `app/privacy/page.tsx` and Explanation.

- **Desktop** — Reading column about 68ch. Summary first, then clearly headed policy paragraphs about visibility, tracking and project responsibility. Use anchors for long sections. Keep precise approved wording.
- **Phone** — Stack links in place. Wrap long URLs and email addresses. Keep essential disclosures expanded.
- **Behavior** — Separate choosing profile visibility from the information needed to verify an account. Link only to functioning controls. If retention wording disagrees with implementation, escalate the discrepancy and preserve approved copy.
- **Feedback** — FX0, immediate anchor navigation when reduced. No shrinking text or animated policy cards.
- **Prove** — Read at 200% and 320px. Check heading order, visibility claims, deletion claims against M4 and every contact link.

### P4 · `/rules` · Rules · F01/F16

**Source** · `app/rules/page.tsx` and Explanation.

- **Desktop** — Reading column with numbered conduct rules and a distinct, always-open section on what happens after a report. Use a thin divider instead of a grid.
- **Phone** — Keep numbering next to text and the report guidance in reading order.
- **Behavior** — Keep `#after-heading`. Explain how a member reports from the relevant item and how someone without access reaches help. Avoid promising specific moderation outcomes.
- **Feedback** — FX0. Visible anchor focus, no flashing or auto-expanding legal text.
- **Prove** — Open from Help and refresh. Confirm the target is visible below the header, then navigate to support using only keyboard.

## Account

A1–A4 share `components/shell/auth-layout.tsx` and `app/(auth)/actions.ts`. One 400–440px form beside a still campus crop on wide screens. On phones show the logo and form first. Keep browser autofill, paste, Enter, inline validation, a clear pending state and a visible route back. Do not record passwords, email tokens or sensitive URLs in evidence.

### A1 · `/sign-in` · Sign in · F01

**Source** · `app/(auth)/sign-in/page.tsx` with `../auth-form.tsx` and `../resend-confirmation.tsx`.

- **Desktop** — Email, password, recovery link, primary Sign in, secondary Create account. Put any confirmation failure above the inputs.
- **Phone** — Let the keyboard resize the viewport. Keep labels visible after autofill and the recovery link in thumb reach.
- **Behavior** — Submit once. Preserve the validated internal next destination. Show the existing generic failure and offer resend only in supported states. Keep the email after an error.
- **Feedback** — FX1 press and FX7 submitting. Announce a failed attempt without shaking the form.
- **Prove** — Autofill, wrong password, unconfirmed email, safe member deep link, external next rejection and slow double-submit. Use auth.py.

### A2 · `/sign-up` · Create account · F01

**Source** · `app/(auth)/sign-up/page.tsx` with `../auth-form.tsx`.

- **Desktop** — Explain that a personal login comes first, IIUC proof later. Email, password requirements, one CTA and existing legal links. After submission use the same frame for confirmation instructions.
- **Phone** — Stack the hint under the password label and the alternate Sign in link below the CTA. No extra survey or preview of member data.
- **Behavior** — Validate the existing rules, submit once, direct the user to check email. Use the supported resend flow. Confirmation goes through H1, then authorized onboarding.
- **Feedback** — FX7, move focus to the next heading on confirmed state change. No animated progress percentage.
- **Prove** — Short password, duplicate email response, resend delay, fresh and expired link, no protected content before clearance. Use signup.py.

### A3 · `/forgot-password` · Request recovery · F01

**Source** · `app/(auth)/forgot-password/page.tsx` with `forgot-form.tsx`.

- **Desktop** — One email field, Send link, Sign in. Replace the instruction with neutral delivery guidance after acceptance.
- **Phone** — Keep the same panel width and avoid a full-height empty column above the field.
- **Behavior** — Use the same acknowledgement for known and unknown email. Handle `notice=expired` near the heading. Distinguish a delivery failure from a completed request without revealing membership.
- **Feedback** — FX7, stable submission width. Show retry only when available.
- **Prove** — Compare known and unknown user copy, invalid format, repeat request, service failure and expired H2. Use recovery.py.

### A4 · `/reset-password` · New password · F01

**Source** · `app/(auth)/reset-password/page.tsx` with `reset-form.tsx`.

- **Desktop** — Show the current password requirements before input. Keep valid reset and expired link states mutually exclusive.
- **Phone** — No side art above the first field. Make the request-another-link action visible without searching.
- **Behavior** — Continue only with valid recovery context. On rejection show the field error. Stale proof returns to A3. Follow the existing successful reset destination and clear sensitive values.
- **Feedback** — FX0 for errors, FX7 for confirmed save. Do not navigate on a timer alone.
- **Prove** — Fresh, stale and reused link, refresh, invalid password, paste and successful subsequent sign-in. Use recovery.py.

### H1 and H2 · Email callbacks

- `/auth/confirm` → `app/auth/confirm/route.ts` uses `lib/auth/email-link.ts` and the signed-in default. Failure → `/sign-in?notice=confirm-failed`. Exercise both supported email link formats and an invalid return path.
- `/auth/reset` → `app/auth/reset/route.ts` leads to `/reset-password` or `/forgot-password?notice=expired`. Verify an expired or reused token cannot unlock a reset. These are handlers with no standalone UI. Show feedback on the destination, no artificial transition.

## Members

### M1 · `/dashboard` · Home · F10

**Source** · `app/(app)/dashboard/page.tsx` with `waiting.tsx` and `components/dashboard/events-and-jobs-carousel.tsx`.

- **Desktop** — Frame wide. Put welcome and the next actionable item first. Main 8 columns for relevant people and events/jobs. Rail 4 for week, profile completion and recent notifications. Keep the admin shortcut visually separate. Waiting members get one narrow status path.
- **Phone** — Order by urgency. Next task, week, useful people, opportunity preview, profile and notices. Keep manual carousel controls, no auto-advance while reading.
- **Behavior** — Separate passes for waiting, verified student and graduate. Waiting shows completed, current and next verification steps. Verified users can continue to exact records. Graduate emphasis is incoming help. Rank actual deadlines before truncation when supported. Distinguish unknown data from a quiet week.
- **Feedback** — FX2 linked cards, FX4 carousel, one progress update on changed values. No counter replay on return. Partial failure leaves unaffected panels useful.
- **Prove** — Test pending, correction, suspended, verified with zero or many items, graduate and admin. A failed count never shows zero. Check dashboard_visual.py and Back from an event.

### M2 · `/verify` · Verify affiliation · F02

**Source** · `app/(app)/verify/page.tsx` with `claim-form.tsx` and `actions.ts`.

- **Desktop** — Frame form. Status above form. Group full name, affiliation, ID, batch and applicable section or graduation year. Put document kind and file picker in the second section. Explain proof handling beside it.
- **Phone** — A vertical checklist, then only currently required fields. Long filenames wrap. Keep the native picker accessible.
- **Behavior** — Email first → student/graduate claim → evidence → submitted → review result. Keep pending, correction, missing roster, verified, graduate transition and suspension distinct. Graduation review preserves the current identity. Use real correction reasons and approved recourse. No second identity or fake ETA.
- **Feedback** — FX4 affiliation change, FX7 submission. Errors reference the exact field. Clarify when a file must be selected again.
- **Prove** — Try invalid proof, duplicate ID, missing record, conflicting claim, interrupted upload, correction and graduation check. Verify once-only decision with O2. Use verify.py and groups.py.

### M3 · `/profile` · My profile · F03

**Source** · `app/(app)/profile/page.tsx` with `profile-form.tsx`, `yours.tsx` and `components/profile/profile-cover.tsx`.

- **Desktop** — Profile cover and identity, Edit action, skills and biography, then groups, discoverability, verification and separated account deletion link. Edit mode uses Form with short guidance beside grouped inputs.
- **Phone** — Compact cover, primary edit link, visibility summary and groups before long optional detail. Keep save reachable without covering the final field.
- **Behavior** — `?edit=1` edits name, headline, role, company, city, industry, skills, bio, professional links and visibility. Distinguish verified fields from self-report. Return to read view after save. Group membership links to Chat only when allowed. Missing section explains the next action.
- **Feedback** — FX6 between modes only where focus is preserved. FX7 save. Keep values on recoverable error. Never use completion score to force public disclosure.
- **Prove** — Long Bangla name, invalid link, no optional fields, private view from another member, edit and reload, membership change. Use names.py, forms.py and privacy.py.

### M4 · `/profile/delete` · Delete account · F16

**Source** · `app/(app)/profile/delete/page.tsx` with `delete-form.tsx` and `actions.ts`.

- **Desktop** — Frame narrow. Use the actual What goes and What stays lists, then password and one danger action with safe return. Keep timing for document cleanup explicit.
- **Phone** — Stack both lists before confirmation. No pre-focused destructive button, swiping or sticky destructive footer.
- **Behavior** — Separate personal data, effects on other participants, future event cancellation and retained logs. Reauthenticate through the existing action. Invalid password stays on the page. On actual success clear session access. Do not alter retention as a design task.
- **Feedback** — FX0, FX7 pending. No confetti, false undo or premature redirect.
- **Prove** — Inspect recovery after a bad password and duplicate submit. For destructive execution use only separately approved disposable fixtures. Verify logged-out history cannot redisplay private content.

### M5 · `/directory` · Network · F04/F17

**Source** · `app/(app)/directory/page.tsx` with `campus-path.tsx`, `filter-panel.tsx`, `search-form.tsx`, `member-card.tsx` and `network.css`.

- **Desktop** — Protect the selected study. Campus header with quiet path, prominent search, member scope and removable filters. Left 240–264px rail. Up to three Person cards per row. Card order is portrait, name, verified affiliation, role, relevant skills and real availability. Keep match explanation near the matched fact.
- **Phone** — Two cards only when both fit. One at phone width. Put active count on Filters, use the existing narrow panel with Sheet behavior. Wrap chosen filters and keep Clear reachable. Focus search without zoom.
- **Behavior** — Pass 1 search and filter URL. Keep q, who, mentoring and field filters, remove one at a time, reset pagination when criteria change. Pass 2 card → M6 → Back with same query, page, position and triggering link. Distinguish verification required, no match, out-of-range page, no data and query failure. No fabricated match reason.
- **Feedback** — FX8 on campus path once. FX5 panel, FX4 results, FX2 person link and FX6 detail. No re-animation on Back. Preserve browser search and normal links.
- **Prove** — Exact and partial names, Bengali, long skills, keyboard filters, clear one, page two return, hidden profiles, late results and 200% zoom. Use directory.py, search.py and filters.py.

### M6 · `/members/[id]` · Member detail · F03/F07/F09

**Source** · `app/(app)/members/[id]/page.tsx` with `request-form.tsx`, `admin-panel.tsx` and `poster-switch.tsx`.

- **Desktop** — Portrait and verified identity at left, role, biography, skills and links in center, help choices at right. Written question and session request have different labels. Related people below. Admin controls in a distinct authorized block.
- **Phone** — Compact portrait, name, relevant expertise, available actions, biography and related profiles. Expand slot controls inline with no fixed cover over the keyboard.
- **Behavior** — Self → Edit profile. Eligible person → T1 or select a free time, length, goal and questions. Confirm the request as pending, not booked. Handle full, unavailable or stale slots. Preserve hidden/private boundaries. Separate admin decision and poster-grant work from presentation.
- **Feedback** — FX6 from Person. FX4 selected slot, FX7 submit. When a slot disappears explain and offer alternatives. No availability count when fetch failed.
- **Prove** — Self, student, graduate, private, suspended, eligible admin, open/closed mentoring, two requests for one slot and return to M5. Test mentorship.py and privacy.py.

## Mentoring

### T1 · `/members/[id]/ask` · Ask for written help · F07

**Source** · `app/(app)/members/[id]/ask/page.tsx` with `ask-form.tsx` and `app/(app)/sessions/help-actions.ts`.

- **Desktop** — Frame narrow. Show the recipient and response window first, then topic choices, first question, optional second question and link, optional willingness to talk and one Send action.
- **Phone** — Use a compact recipient row. Stack prompts under the chosen topic. Allow text expansion without hiding the send action.
- **Behavior** — Check self, verification, visible identity, existing open request, recipient capacity, repeat limit and sender cap first. State the actual block and give a valid exit to Profile, Network or Mentoring. A sent request appears in `/sessions#help-sent`. No implied booking.
- **Feedback** — FX4 on topic. Preserve typed text on error. FX7 once after send, no fake typing from the recipient.
- **Prove** — Switch topics with a draft. Try invalid URL, private sender, already-open and concurrent last-capacity requests. Reload and verify exactly one sent item. Use written_help.py.

### T2 · `/sessions` · Mentoring workspace · F07–F09

**Source** · `app/(app)/sessions/page.tsx` with `help-sections.tsx`, `help-settings-form.tsx`, `mentor-profile-form.tsx`, `rule-form.tsx`, `respond-form.tsx` and `feedback-form.tsx`.

- **Desktop** — Frame wide. Active and History at top. Main column for the next session, requests and written exchanges. Right column for mentor availability and help settings where eligible. Keep sent and received anchors. Use separate Panel groups for requests and confirmed meetings.
- **Phone** — Next meeting or pending decision first. Stack written help, scheduled history and configuration. Label each time zone and duration beside the time. Use inline details for secondary settings.
- **Behavior** — T2.1 Active versus `?view=history`, withdrawal and usefulness response for written help. T2.2 Mentor expertise, weekly limit, add/remove weekly rules, written availability and monthly cap. T2.3 Accept with valid meeting link or decline, cancel, join when eligible, record outcome and submit feedback once. Keep pending, declined, cancelled, elapsed and completed distinct. Recheck overlaps on acceptance.
- **Feedback** — FX4 views and selected rule, FX7 save. A failed section keeps other sections readable. No automatic scrolling on background changes. Empty state points to Network or setup according to role.
- **Prove** — With two users test double acceptance, invalid link, overlapping times, cancellation and unavailable join, duplicate feedback, withdrawal and expired help. Use mentorship.py and written_help.py.

### T3 · `/sessions/help/[id]` · Answer a question · F08

**Source** · `app/(app)/sessions/help/[id]/page.tsx` with `answer-form.tsx`.

- **Desktop** — Frame reading. Show the sender link, topic, question and optional resource above one decision group. Put the conditional input directly below the selected radio.
- **Phone** — Stack choices with large labels, keep question text selectable and links wrapping. No modal inside a sheet.
- **Behavior** — Recipient only. Show answer text, offer a time if eligible, suggest an available graduate, or say not now. A suggestion sends no question to the third person. An offer links back to real availability. No slot is reserved. For a resolved question show the result. Sender returns to sent help.
- **Feedback** — FX4 conditional section, FX7 per decision. Distinguish unavailable choices from a failed eligibility lookup. On stale submit refresh the decision state.
- **Prove** — Exercise all four decisions, no suitable graduate, slot gone, withdrawal during typing, someone else opening URL and seven-day expiry. Confirm sender sees the right result once.

## Opportunities

### J1 · `/jobs` · Jobs · F11

**Source** · `app/(app)/jobs/page.tsx` and `actions.ts`.

- **Desktop** — Frame wide. PageHeader plus eligible Post a job link. Segmented job type filter, one scan-friendly list of Panel rows. Company Avatar, role and employer left, location/type in center, deadline and existing application status right.
- **Phone** — Put role and employer first, deadline and application state on a second line. Wrap filter labels. Avoid separate competing Apply buttons on listing cards.
- **Behavior** — Use the existing `?type=` values. Keep job detail links stable. Show verification guidance to ineligible members and separate poster controls. Distinguish no listings, empty filter and load error. Never label an expired job open.
- **Feedback** — FX4 filter, FX2 linked row and FX6 detail. Keep the previous selection on Back.
- **Prove** — Verify filtered return, pending account, graduate publisher, student reader, closed listing, own application and missing company artwork. Use jobs.py.

### J2 · `/jobs/new` · Post a job · F11

**Source** · `app/(app)/jobs/new/page.tsx` with `../job-form.tsx`.

- **Desktop** — Frame form. Section one title, company, location and job type. Section two description and last application day. Explain who can apply beside Publish.
- **Phone** — Stack controls. Keep the date hint visible below the picker. No sticky submit covering field errors.
- **Behavior** — Only eligible verified graduates publish. Validate the description and deadline, retain safe inputs on rejection. After success follow the action’s real destination and expose the new record. One listing per submit.
- **Feedback** — FX1 and FX7. Jump focus to an error summary with links to invalid fields. No animated wizard.
- **Prove** — Student deep link, expired date, long title, Unicode employer, slow double-submit and role loss before submission. Verify new item and its detail.

### J3 · `/jobs/[id]` · Job detail · F11

**Source** · `app/(app)/jobs/[id]/page.tsx` with `../apply-form.tsx`, `../actions.ts` and Browse.

- **Desktop** — Company Avatar, role, status, location, poster and close date. Description and requirements in main column. Right panel switches between Apply, application status and Manage. Authorized applicant rows follow the description for the poster.
- **Phone** — Summary, jump link to Apply where valid, description and action panel. Stack each applicant’s message, CV access and decision. Keep destructive controls separated.
- **Behavior** — J3.1 Member may add an optional message and optional PDF CV. Recheck deadline, self-application, duplicate and file constraints. Show current status and allowed withdrawal. J3.2 Poster reviews and decides, closes or reopens where allowed. Keep admin takedown with reason distinct from poster closure. Never allow admin-closed content to reopen through an ordinary action.
- **Feedback** — FX6 arrival, FX7 on the specific record. Keep existing application visible on a failed status update. Show file selection loss after upload errors.
- **Prove** — No CV, valid PDF, fake extension, oversize, last-minute close, withdrawal, duplicate, poster decision, forbidden reopen and wrong-user file access. Use jobs.py and H3.

### E1 · `/events` · Events · F06

**Source** · `app/(app)/events/page.tsx` with `event-card.tsx`.

- **Desktop** — Frame wide. PageHeader, eligible Create event, Segmented views and existing EventCard grid. Date block, type, event title, audience, location and the reader’s status. Distinguish full capacity and cancelled status in text.
- **Phone** — One event per row. Put date beside title, audience and place underneath. Keep all view labels reachable without page-wide overflow.
- **Behavior** — Preserve `?show=` all, workshops, going, mine and past. Each has its own empty explanation. Mine includes the organizer’s review states. Opening an item preserves the selected view on return.
- **Feedback** — FX4 view change, FX2 card, FX6 detail. Never animate attendance counts from zero on every visit.
- **Prove** — Test each view, no events, workshop only, restricted audience, waiting review, cancellation and return. Use events.py.

### E2 · `/events/new` · Create event · F06

**Source** · `app/(app)/events/new/page.tsx` with `../forms.tsx`.

- **Desktop** — Frame form. Choose kind, title, workshop topic and speaker when applicable, description. Group start/end, place or meeting information, seats and the permitted audience. Explain who reviews it.
- **Phone** — Single column. Show unavailable audience reasons next to disabled choices. Keep time zone near both time inputs.
- **Behavior** — Validate membership, end after start, capacity, audience and meeting address. Submit for the applicable review. A waiting event is clearly distinct from a published event. Keep the organizer’s valid entries after errors.
- **Feedback** — FX4 conditional workshop fields. FX7 confirmed submission, focus the resulting notice.
- **Prove** — Switch kind, invalid interval, unauthorized section, missing workshop speaker and double submit. Follow through Mine and O4.

### E3 · `/events/[id]` · Event detail · F06

**Source** · `app/(app)/events/[id]/page.tsx` with `../forms.tsx`, `../actions.ts` and Browse.

- **Desktop** — Header with type, audience and title. Main details and schedule, side panel with capacity, position and permitted action. Put organizer change, attendees, decisions and cancel below the reader view.
- **Phone** — Schedule, status and Join or Leave above the long description. Show wait position in text. Separate the meeting link from the public description.
- **Behavior** — E3.1 Recheck audience, capacity and time on join. One final seat, another eligible member waits. Leave may promote the next person. E3.2 Organizer changes follow review rules. Show refusal reason when authorized. Cancellation removes access to joining. Display meeting links and attendee information only to authorized viewers.
- **Feedback** — FX7 per action. CountUp only from the last real value. Cancellation persists as a notice. A failed participant lookup cannot masquerade as an empty roster.
- **Prove** — Race two members for one seat, leave and verify promotion, test late join, cancellation, access after audience change and organizer/admin boundaries. Use events.py.

### H3 · `/jobs/[id]/cv/[applicationId]` · F11

`app/(app)/jobs/[id]/cv/[applicationId]/route.ts`. No standalone page. Open from J3 only with a real file. Match job and application, authorize the current viewer, then redirect to the short-lived file. Do not store or render a signed URL in analytics, screenshots or a public list. Check applicant, posting graduate, unrelated member, mismatched IDs, withdrawn application, expired link and absent file. Show a neutral unavailable outcome. Never infer permission from a visible button.

## Communication

### C1 · `/chat` · Group chat · F12/F21

**Source** · `app/(app)/chat/page.tsx` with `chat-room.tsx`, `messages.ts` and `lib/chat/chat.ts`.

- **Desktop** — Frame reading. Compact room selector for eligible section and batch, connection status, message transcript, Show earlier and composer. Message group label and time above the first bubble. Own messages use a quiet contrasting fill. Set readable maximum line length. No animated background, floating glyphs, typewriter or repeated entrance on history.
- **Phone** — Keep the composer above the keyboard and safe area. Auto-grow within a bound, then scroll the field. Keep Send a 44px target. Long Bangla, emoji and URLs wrap. Show message actions by keyboard and touch. Keep current room unmistakable.
- **Behavior** — Check room entitlement, explain missing placement with a Profile link. Differentiate no messages, reconnecting and denied. Keep drafts scoped to a room and account. Reconcile by stable server identity, mark read only for the relevant visible room. Do not expose a group to an admin solely because of role.
- **Feedback** — FX0 transcript. Animate just an intentional send or a small state change. Use the three passes under C1 implementation passes. No global page motion while reading.
- **Prove** — Use chat.py and the specific race cases below. Verify both clients, slow network, reconnect, direct room link and room change. Delivery animation is not delivery proof.

### C2 · `/announcements` · Official notices · F13

**Source** · `app/(app)/announcements/page.tsx` with `post-form.tsx` and `actions.ts`.

- **Desktop** — Frame reading. Official heading and publisher-only New announcement area. Dated Panel articles with title, source, body and permitted actions. Do not mix official messages with community updates.
- **Phone** — Stack title and source. Long body and links wrap. Place report and authorized deletion after content.
- **Behavior** — Reader sees real notices. Admin or authorized graduate may publish title and body. Revalidate grant on submit. Keep existing delete permissions and report link. No fake edit, expiry or discussion controls.
- **Feedback** — FX7 publish. Brief border emphasis on the new item. Preserve draft on failure. Differentiate empty feed from failed load.
- **Prove** — Reader, granted poster, revoked grant mid-edit, admin, unauthorized deletion, report and empty feed. Use announcements.py.

### C3 · `/notifications` · Notification center · F14

**Source** · `app/(app)/notifications/page.tsx` with `alerts-switch.tsx` and `actions.ts`.

- **Desktop** — Frame reading. All and Unread plus Mark all read, device alerts setting, day headings, icon, source, short description and time. Separate Open from Delete.
- **Phone** — Wrap actions into a second line. Keep the unread word visible alongside the indicator. Do not rely on swipe gestures.
- **Behavior** — Use `?show=unread` and pagination. Filter before paging. Open marks the relevant item and routes to an authorized destination. Missing destination gets an explanation. Mark all, delete and badge count reconcile. Handle denied or unsupported push independently of the feed.
- **Feedback** — FX4 day list, FX7 actions. Move focus to the next item or the empty heading after removal. Keep “Nothing yet” distinct from “All caught up”.
- **Prove** — Test multiple pages, last unread on page, duplicate notification, stale destination, permission denied and failure of mark all. Use notifications.py.

### C4 · `/report/[kind]/[id]` · Report · F16

**Source** · `app/(app)/report/[kind]/[id]/page.tsx` with `../../report-form.tsx`, `../../actions.ts` and `../../report-link.tsx`.

- **Desktop** — Frame narrow. Preview exactly the authorized target, then reason choices and a short incident note. Include a visible cancel path. No surrounding private conversation.
- **Phone** — Keep short evidence first. Wrap links, long text and names, stack reasons and separate Send from Cancel.
- **Behavior** — Support member, message, announcement, job and event. Reject invalid kind, self-target where disallowed, hidden or deleted evidence. Recheck on submit. Explain what reaches reviewers. Previously filed evidence has separate access from the live target.
- **Feedback** — FX0 preview, FX7 submit. Keep safe input on recoverable error. Success reports receipt only, never automatic punishment.
- **Prove** — Check all five kinds, a message deleted before submit, unauthorized deep link, duplicate send, safe return and O5 visibility. Use safety.py and chat.py.

### C1 implementation passes

1. **C1.1 · History before motion.** Earlier-page loading can lose its requested depth and scroll anchor when realtime refresh overtakes it. Track the first visible message ID and offset, the requested history depth and a room generation. Reconcile the newest valid response without discarding requested history. Scroll to bottom only when the reader was already there or sent a new message intentionally. Test two refresh orderings while an older page is loading. The same row should remain within 2px of its prior position when still present. Room change must discard late responses.
2. **C1.2 · Send.** Press down 90–100ms. Make the Lucide Send glyph move 4px up and right over 140ms within its fixed button. Name the pending state “Sending…” without a disappearing button. On confirmed send, restore the icon and briefly show a check or equivalent status for 300–450ms. A slow history refresh must not dim or repeat success. Failure retains text with Retry. No success on rejected RPC. Enter sends, Shift+Enter adds a line, composing Bangla text must never trigger an accidental send. Test 2s latency, repeated Enter, incoming realtime before acknowledgement and retry after disconnection. Reduced motion uses text alone.
3. **C1.3 · Delete.** Only an eligible author sees Delete. Confirm the specific message, disable duplicate requests, then replace it in place with “This message was deleted” on success. Keep a distinct moderation state. Remove original text, previews and actions from the visible row and accessibility tree. A late event cannot restore the body. Failed delete preserves the message. Verify both clients, refresh, earlier history, unread behavior and report-before versus report-after. The local SQL proposal covers future deletes only. Test legacy visibility and unread separately. Never apply migrations, rewrite old rows or destroy prior report snapshots from a UI ticket.

## Operations

All O pages use `app/admin/layout.tsx` and `components/admin/admin-shell.tsx`, not a public dashboard template. Keep the desktop rail stable and the phone menu dismissible with focus return. Preserve the cached guard and independent page/action checks. Verify signed-out return paths on a nested admin URL, including the known loss of the subpath. Re-authorize after sign-in. Never render protected content while resolving access. Use `e2e/admin.py` as the starting point with isolated authorized fixtures. Avoid decorative counting, auto-advancing evidence or shifting actions under the pointer.

### O1 · `/admin` · Overview · F15

**Source** · `app/admin/page.tsx` with `record.ts` and `record-list.tsx`.

- **Desktop** — Operational heading, priority queue links and compact counts above a two-column queue list and recent decisions. Make Verification, Student directory, Events, Reports, Suspended and full Audit easy to find.
- **Phone** — Urgent actions before statistics, one readable row per queue at small widths. Keep the number aligned with its label.
- **Behavior** — Open the precise queue. A failed or absent count is unavailable, never zero. Use themed surface tokens on every KPI in light mode. Show overdue only with real evidence. Do not add speculative graphs.
- **Feedback** — FX0 on counts, FX1 on navigation. Preserve the remaining queues when one query fails.
- **Prove** — Test all-zero, one failed count, multiple nonzero queues, light contrast, each destination, direct access as a member and sign-out.

### O2 · `/admin/verifications` · Review affiliation · F02/F15

**Source** · `app/admin/verifications/page.tsx` with `decision-form.tsx` and `actions.ts`.

- **Desktop** — Frame reading. Queue age and submitted identity, side-by-side claim versus roster where space allows. Restricted document access, discrepancy, notes and decision together. Distinguish document cleanup alerts.
- **Phone** — Label Submitted and Directory values separately instead of squeezing a wide table. Evidence precedes approval. Keep destructive decisions away from document links.
- **Behavior** — Show actual directory precedence when values conflict. Missing roster cannot look matched. Keep the explicit approval confirmation, validation and rejection reason. Resolve only once. Explain unavailable documents and do not store proof in a preview cache.
- **Feedback** — FX0 evidence and confirmation. FX7 after server result. Move focus to the next case heading only when resolved.
- **Prove** — Matching, missing and conflicting records, expired document, concurrent reviewers, rejection and resubmission, cleanup warning and student access denied. Compare result to M2 and O7.

### O3 · `/admin/directory` · Student records · F15

**Source** · `app/admin/directory/page.tsx` with `forms.tsx` and `actions.ts`.

- **Desktop** — Frame form. Separate CSV upload, listed differences and Correct a batch. One record per Panel with existing and official values explicitly labeled. Keep held count separate from discrepancy count.
- **Phone** — File picker first, stacked comparisons, then correction fields with the affected member’s name visible. Wrap long filenames.
- **Behavior** — Validate file and show real import results. Applying a roster difference and manual correction are separate actions. Choose member, correct batch and a reason visible to the member. Make impact clear before submission. Do not implement an unbacked preview step.
- **Feedback** — FX0 comparisons, FX7 per action. Preserve errors beside the affected record. A failed comparison query is distinct from nothing to settle.
- **Prove** — Malformed CSV, duplicate record, no changes, stale record, missing reason and resulting group visibility. Use disposable data with explicit import approval only.

### O4 · `/admin/events` · Event approvals · F06/F15

**Source** · `app/admin/events/page.tsx` with `decision-form.tsx` and `actions.ts`.

- **Desktop** — Soonest first. Panel per proposal with event kind, audience, organizer link, schedule, location and details, followed by decision and reason.
- **Phone** — Date beside title. Let details and reason use full width. Keep the submit control in the same proposal.
- **Behavior** — Verify audience and schedule before decision. Require a reason where the action requires one. On conflict show the resolved state and avoid a second action. Follow organizer-visible status to E3.
- **Feedback** — FX7 for the active item only. Keep other cases stationary until success, then focus the next heading.
- **Prove** — Two reviewers, event cancelled during review, rejection with missing reason, approval visible to proper audience and empty queue.

### O5 · `/admin/reports` · Safety reports · F15/F16

**Source** · `app/admin/reports/page.tsx` with `actions.ts` and existing note forms.

- **Desktop** — Queue by case. Kind, reason and date, reported evidence, reporter’s note, permissible context links and outcome controls. Distinguish evidence from interpretation with a labeled inset.
- **Phone** — Keep quote and notes readable without horizontal scroll. Label actions with their consequences, separate removal from closure.
- **Behavior** — Open the authorized target if available. Previously filed snapshot is restricted case evidence. Never expose an adjacent message. Remove an eligible message separately from closing a report. Respect live job and member status. Show exactly what the reporter will learn.
- **Feedback** — FX0 reading and decisions, FX7 result. Retain the case on failure and prevent duplicate closure.
- **Prove** — Deleted target with preserved prior report, no snapshot, unauthorized reader, already resolved case, closure notification and moderation effect on both chat clients.

### O6 · `/admin/suspended` · Suspended members · F15/F16

**Source** · `app/admin/suspended/page.tsx` and authorized controls on M6.

- **Desktop** — Frame reading. One linked Panel per suspended identity with only permitted status context. No bulk restore. Route to the existing member admin panel for decisions.
- **Phone** — Name wraps above available status details. Entire navigable row has one focus target. No swipe action.
- **Behavior** — Differentiate empty list and failed lookup. Confirm current status on the member detail before an eligible change. Retain the existing audit reason and never manufacture a scope selector.
- **Feedback** — FX0 rows. After returning refresh the list and restore focus to the next meaningful row or empty heading.
- **Prove** — Long name, empty, concurrent reinstatement, ordinary user denial and any permitted change reflected in the record.

### O7 · `/admin/audit` · Decision history · F15

**Source** · `app/admin/audit/page.tsx` with `../record.ts` and `../record-list.tsx`.

- **Desktop** — Read-only newest-first log. Keep view selection, time, actor, target, outcome and available reason. Use aligned columns when wide with wrapped details.
- **Phone** — Stack time and decision above actor and target. Give each record a distinct boundary. Older and newest links remain accessible.
- **Behavior** — Preserve the existing view and before cursor. No editable rows or raw proof documents. Keep actor/target context understandable when an identity no longer exists.
- **Feedback** — FX0 log, FX4 view indicator only. Keep a visible stale or failed-load message.
- **Prove** — Page forward to older, return to newest, refresh a cursor URL, equal timestamps, long reason, missing identity and unauthorized direct access.

## Future capabilities

**Design reservations only.** These are PRD requirements that extend beyond the current pages or require checking server support. No new routes, tabs, fake saves or database changes are authorized here. Before each feature, agree the state model, permissions, migration scope and failure cases. Use a separate ticket for each row. Pending work is tracked in Tasks, not by the presence of this table.

| Feature and placement | Proposed interaction, phone and motion | Release evidence |
|---|---|---|
| F03 profile evidence · M3/M6 | Portrait fallback always available. Show a self-reported achievement separately from linked evidence and an independently verified item. In a narrow view put the source link under the label. FX7 on save. | Optional fields can be skipped. A self-report cannot acquire a verified badge by styling. |
| F05 professional updates · M1/M6 | Author, date, milestone or lesson, source and one level of replies. Stack reply beneath parent. Offer report and authorized discussion controls. FX4 for disclosure. Keep notices separate. | Expired guidance leaves promoted slots. Private profile and blocked interaction rules hold. |
| F16 blocking and appeal · M6/C4/O5/O6 | State scope before confirming a block. In the restriction view show reason, permitted next action and an appeal receipt when supported. One case per reading panel. FX0. | Block survives alternate entry paths. Review can reverse only the authorized restriction. |
| F17 intelligent discovery · M5 | Reuse one field for English, বাংলা and Banglish. Keep conventional results available. On an eligible match show a short factual reason and actual capacity. Wrap reasons below names on phones. FX4 only after the latest query. | Compare identical audiences on conventional and ranked results. No guess about intent or expertise. Exercise stale responses and service outage. |
| F20 connections · M6/C1 | One contact action per pair. Pending → accept, silent decline or withdraw. Private connection list and remove action. Phone shows state instead of a second request button. FX7. | Simultaneous connection and message requests cannot bypass the single pending limit, a decline or a block. |
| F12/F21 expanded messaging · C1 | Keep confirmed rooms distinct from permissioned direct threads. Add mute/leave, reply context, safe file preview and unavailable attachment state in separate passes. On phone open one thread at a time. FX0 except Send. | Reconnect preserves order and unread counts. Revoked viewers cannot fetch prior files. Attachment size, type, failure and access tests precede enabling upload. |
| F13 notice lifecycle · C2 | Author-only edit and withdrawal, show source, corrected time and expiry. Confirm withdrawal with notice title. FX7. | Publisher grant loss takes effect immediately. Expired notices cannot impersonate active ones. |
| F14 optional delivery · C3 | In-app history first. Device, digest and email choices appear only for supported channels. Show permission and retry in place. FX7. | Opt-out and duplicate delivery checked per channel. |
| F15 operational health · O1 | Only measured queue age, cleanup failures, consumption and mentoring capacity. Link each actionable warning to a real queue. Mobile uses rows, no charts without a decision. FX0. | Unknown values remain unknown. Failed cleanup has an accountable next step. |
| F19 wider opportunities · J1/E1 | Type, source, eligibility, closing or review date, requirements and one accurate action. Scholarships, higher study, research and contests link to attributed sources. Projects collect voluntary interest and owner response. FX2. | External application is labeled external. Closed opportunities stay closed. No false application receipt. |
| F22 career plan · M1/M5 | Shared destination when supported. Reuse known facts, ask only for missing constraints, compare alternatives and edit milestone order. Stack paths on phone. FX7 save. | Manual plan works without generation. Impossible deadline gets a warning. No unsupported career claim. |
| F23 saved work · personal area | Store a private reference to the item and personal progress. On open check access again. Mark vanished resources unavailable. FX7 after durable confirmation. | Reopen on another device. Expired source keeps personal progress without a private content copy. No local-only bookmark presented as synced. |
| F18 optional study | No ordinary member navigation. Require separate approval, named staffing and consent before participant-facing design. | Product still works when no study runs. |

## Verification

### Evidence for every ID

1. Capture matched before and after at 375×812 and 1440×820. Inspect 320×568, 768×1024 and a short landscape screen. Use 200% zoom and long English and বাংলা names. Check dark and light where supported. Do not include private data.
2. Exercise first load, zero results, normal data, slow connection, failed request, lost access and retry as relevant. Test actual focus after navigation, Escape, Enter, Back and refresh. Ensure visible focus, no clipped text, no overlay interception, no horizontal page scroll and readable controls. Target at least 44×44px touch actions, 4.5:1 body text and 3:1 large text and control boundaries.
3. Observe the interaction with normal motion and reduced motion. Save a short recording or two timed frames for moving features. Check browser console and accessibility output. Re-test the same passing action without animation. A screenshot cannot prove rotation, sending, a successful delete or access control.
4. Use a local or explicitly approved test environment. Check each script’s destination and write behavior before running it. Existing `e2e/` scripts are starting points, not evidence of coverage by themselves. Run relevant project checks including lint, typecheck and tests for implementation. SQL, authorization and release checks retain their own gates. A missing check is unverified.
5. Present the result for review with one clear question about the assigned visual outcome. Record remaining defects before taking the next ID. No silent cross-page redesign.

### Fixture and journey matrix

| Isolated data | Journey | Required result |
|---|---|---|
| Visitor, confirmed account without proof, correction case, verified and graduating members | L1 → A2 → H1 → M2 → O2 → M1 | No leak while pending. A real decision changes only the correct account. |
| Two students, two graduates, private and unavailable profiles, more than one page of names | M5 → M6 → T1 → T3 → T2 → Back | Search and focus survive. Offer, suggestion and acceptance mean different things. |
| One free slot, two competing requests | M6 → T2 → C3 | At most one confirmed meeting. No stale join link after cancellation. |
| Two authorized room members, outsider, moderator, over two pages of history | C1 → C4 → O5 → C1 | One send after reconnect, stable earlier history, tombstone after deletion, restricted evidence only. |
| Graduate poster, applicant, unrelated member and dummy PDF | J2 → J1 → J3 → H3 | No self-application, duplicate, unauthorized or withdrawn file access. |
| One-seat workshop, two attendees, organizer and reviewer | E2 → O4 → E3 → C3 | Seat order, promotion and cancellation agree across screens. |
| Publisher, ordinary reader, suspended account and separate admin | C2 → C4 → O5 → O6 → O7 | No grant leakage. Only supported decisions appear in the log. |
| Simulated timeout, failed count, unavailable push and stale link | O1, M1, C3, X1 | A partial outage never looks like success, zero work or permanent deletion. |

### Return format for the next worker

~~~text
ID and single change
Files changed and files deliberately left alone
Before / after evidence at phone and desktop widths
Interaction observed with normal and reduced motion
Role, loading, empty, error and recovery tested
Commands and actual results, console and accessibility findings
Not tested, remaining risk and smallest next assignment
~~~

**First handoff.** L1.1 only. Compare the two still compositions first. If the campus cannot be recognized, the CTA is buried, or the headline collides with the globe, revise the same crop and text geometry. Do not advance to L1.2 to conceal a layout problem.
