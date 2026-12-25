# IIUC Connect · Antigravity prompts

**শুরু করুন [L1.1](#landing) দিয়ে।** প্রতিবার শুধু একটি কোড ব্লকের ভেতরের পুরো লেখা কপি করে Antigravity-তে দিন। একই চ্যাট বা নতুন চ্যাট, দুটোতেই চলবে। অন্য কোনো প্রম্পট বা পুরো ফাইল পেস্ট করার প্রয়োজন নেই।

প্রতিটি কাজের ফল দেখে তারপর পরের ব্লক দিন। সংশোধন লাগলে একই ব্লকের শেষে সমস্যাটি এক লাইনে লিখুন। একবারে একজনই ফাইল বদলাবেন। প্রম্পটগুলোর ভিত্তি [Page Design Plan](Page_Design_Plan.md)। বড় কাজের শেষে .1, .2 ইত্যাদি দিয়ে ছোট ধাপ বোঝানো হয়েছে। যেমন L4.1 ও L4.2 দুটোই মূল প্ল্যানের L4।

**প্রথম ৬৪টি** ব্লক বর্তমান পেজ ও রুটের জন্য। H1–H3 শুধু যাচাইয়ের জন্য। এরপর QA ব্লকগুলো পুরো যাত্রা যাচাই করে। সবশেষে Future অংশে শুধু প্রস্তাব তৈরির নির্দেশনা আছে। কাজ শেষ হওয়া বা অনুমোদন পাওয়ার দাবি কোনো ব্লকেই করা হয়নি।

- [ল্যান্ডিং পেজ](#landing) — 11 prompts
- [চ্যাট](#chat) — 3 prompts
- [ন্যাভিগেশন ও অ্যাপ শেল](#shell) — 4 prompts
- [নেটওয়ার্ক ও মেন্টরিং](#network) — 9 prompts
- [অ্যাকাউন্ট, ড্যাশবোর্ড ও প্রোফাইল](#account) — 12 prompts
- [চাকরি ও আবেদন](#jobs) — 5 prompts
- [ইভেন্ট](#events) — 4 prompts
- [ঘোষণা, নোটিফিকেশন ও রিপোর্ট](#communication) — 3 prompts
- [তথ্য ও সহায়তা](#public) — 4 prompts
- [অ্যাডমিন](#operations) — 7 prompts
- [লোডিং ও ত্রুটি](#fallbacks) — 2 prompts
- [পুরো ফ্লো যাচাই](#verification) — 8 prompts
- [ভবিষ্যতের ফিচার, শুধু পরিকল্পনা](#future) — 13 prompts

## Landing

### L1.1 · Hero still composition · /

```text
IIUC Connect | C:\dev\iiuc-connect | L1.1 only | Hero still composition · /
Read AGENTS.md, CLAUDE.md, the required trackers and the complete docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the L1 section, limited to the pass described below. Follow the Landing rules and keep the campus identity.

Start at app/page.tsx, components/landing/globe-hero.tsx and the landing variant of components/shell/site-header.tsx only if needed. Capture the original first. Keep /brand/campus-aerial.webp, the logo, real account destinations and forest palette. Use the L1.1 wireframes and exact copy. Put “Find your people at IIUC.” and one CTA on the left, keep a recognizable campus landmark clear, and place a fine dotted arc on the right without the opaque central disk. On phone put the arc below the CTA. Fix dead space and orphan words. Keep the existing motion logic and second section unchanged. No new animation or controls.
Check — Compare matched stills at 320×568, 375×812, 768×1024, 1280×800 and 1440×820. Check 200% zoom, signed-in and visitor CTA destinations, legibility over the brightest crop and no horizontal overflow.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### L1.2 · Hero motion · /

```text
IIUC Connect | C:\dev\iiuc-connect | L1.2 only | Hero motion · /
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the L1 section, limited to the pass described below. Follow the Landing rules and keep the campus identity.

Preserve L1.1 geometry and copy. In components/landing/globe-hero.tsx and lib/landing/globe.ts use the existing single canvas. Target 12°/s. Keep the photo and heading stationary. Use FX3 once on support and FX1 on CTA. No globe controls, tab stop, hover or drag in the hero. Keep the next section interactive. Respect live motion settings and suspend hidden work.
Check — Compare 0s and 2s frames with normal and reduced motion. Confirm stationary landmarks, a still reduced arc, working CTA and no Pause or Resume button.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence including timed frames, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### L2.1 · Scroll between sections · /

```text
IIUC Connect | C:\dev\iiuc-connect | L2.1 only | Scroll between sections · /
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the L2 section, limited to the pass described below. Follow the Landing rules and keep the campus identity.

In components/landing/globe-hero.tsx and lib/landing/globe.ts scope changes to the L1 → L2 transition. Keep one canvas and #globe. Derive placement from section geometry. Move the arc into the full sphere with native reversible scrolling. Clear outgoing copy before incoming text. No wheel capture, snap or forced pause. Short and reduced views get natural flow.
Check — Record forward and reverse scroll. Test direct #globe, rapid scroll, halfway resize, zoom and landscape. Keep both resting frames stable.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence including timed frames, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### L2.2 · Interactive globe · /

```text
IIUC Connect | C:\dev\iiuc-connect | L2.2 only | Interactive globe · /
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the L2 section, limited to the pass described below. Follow the Landing rules and keep the campus identity.

Work only on the second globe section in app/page.tsx, components/landing/globe-hero.tsx and lib/landing/globe.ts. Implement the L2.2 copy, 5/7 composition, 24px clearance, phone order and illustrative-city disclaimer. Fit the entire sphere. Target 16°/s free, 3°/s hover, horizontal drag, keyboard rotation and native vertical touch scrolling. In reduced motion allow deliberate input only. Keep the hero noninteractive.
Check — Check tooltip bounds, Escape, drag off edge, release, orientation, Tab, canvas fallback and Find people → /directory with return after sign-in. Capture motion.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence including timed frames, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### L3 · How it works · /

```text
IIUC Connect | C:\dev\iiuc-connect | L3 only | How it works · /
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the L3 section. Follow the Landing rules and keep the campus identity.

In components/landing/how-it-works-stage.tsx present the three examples in order. Wide layout uses 4/8 columns and a single active example. Phone and reduced motion use natural reading order. Show verification, a match and a pending request. Clearly mark illustrative data. Use the planned 12px/300ms transition and one FX8 trace.
Check — Check fast scrolling, all content without motion, no overlapping targets or blank pinned viewport, and readable order at 200%.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### L4.1 · Search and mentoring demos · /

```text
IIUC Connect | C:\dev\iiuc-connect | L4.1 only | Search and mentoring demos · /
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the L4 section, limited to the pass described below. Follow the Landing rules and keep the campus identity.

Implement L4 pass 1 only in components/landing/demos.tsx and the two corresponding rows in app/page.tsx. Pair SearchDemo and RequestDemo around one fictional person. Alternate 5/7 columns, then stack heading, purpose and example on mobile. Use a single FX4 highlight. Keep the example request pending.
Check — Verify the skill and person match across demos, Dhaka time, no endless replay or real submission, and no changes to tool tiles.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### L4.2 · Jobs, notifications and privacy previews · /

```text
IIUC Connect | C:\dev\iiuc-connect | L4.2 only | Jobs, notifications and privacy previews · /
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the L4 section, limited to the pass described below. Follow the Landing rules and keep the campus identity.

Implement L4 pass 2 only. Compose JobsDemo, NotifyDemo and PrivacyDemo in components/landing/demos.tsx and their app/page.tsx tiles. Use the planned 4/6, 2/6 and full row arrangement. Make the notification refer to the previous example. Keep privacy scope legible. No live-looking fake controls or heavy tilt.
Check — Test one-column previews at 320px, 200% zoom, wrapping, visible deadlines, no misleading clicks and unchanged L4.1.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### L5.1 · Student and graduate viewpoints · /

```text
IIUC Connect | C:\dev\iiuc-connect | L5.1 only | Student and graduate viewpoints · /
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the L5 section, limited to the pass described below. Follow the Landing rules and keep the campus identity.

Use L5 audience guidance only. Work in components/landing/audience-spotlight.tsx. Keep both perspectives, one concrete benefit per person and the existing selection semantics. Use FX4 only on deliberate selection. Leave trust layers alone.
Check — Verify touch and keyboard selection, readable labels, stable content and no automatic switching.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### L5.2 · Trust layers · /

```text
IIUC Connect | C:\dev\iiuc-connect | L5.2 only | Trust layers · /
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the L5 section, limited to the pass described below. Follow the Landing rules and keep the campus identity.

Use L5 trust guidance only in components/landing/trust-stack-3d.tsx. Answer who checks ID, visibility and reporting in human language. Keep policy links. Put perspective behind the copy and keep hit areas stationary. Use full-width touch rows. Limit selected movement to 4px over 180ms.
Check — Check corners, keyboard, contrast, overlap in axe and the full local landing suite where available. Identify any checks skipped.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### L6.1 · Route connectors · /

```text
IIUC Connect | C:\dev\iiuc-connect | L6.1 only | Route connectors · /
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the L6 section, limited to the pass described below. Follow the Landing rules and keep the campus identity.

Work on the three existing paths in components/landing/route-link.tsx. Use FX8 for default, tick and merge once on entry. Leave a fine line with its terminal dot on reduced motion. Do not add a scroll spacer or duplicate loops.
Check — Compare timed frames for all three connectors, including reduced motion, rapid scrolling, narrow screens and no blocked clicks.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence including timed frames, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### L6.2 · FAQ and footer · /

```text
IIUC Connect | C:\dev\iiuc-connect | L6.2 only | FAQ and footer · /
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the L6 section, limited to the pass described below. Follow the Landing rules and keep the campus identity.

Finish only the L6 FAQ teaser and exit in app/page.tsx and components/shell/site-footer.tsx where necessary. Reuse FaqList and the shared answers. Keep Help directly visible. Stack naturally on mobile. Preserve existing public destinations.
Check — Test Enter, Space, tab order, Help, every footer link, long answers, and anonymous access without member data.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

## Chat

### C1.1 · History and scroll stability · /chat

```text
IIUC Connect | C:\dev\iiuc-connect | C1.1 only | History and scroll stability · /chat
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the C1 section, limited to the pass described below.
Inspect app/(app)/chat/page.tsx with chat-room.tsx, messages.ts and lib/chat/chat.ts.

Read C1 and C1 implementation passes. Reproduce the Show earlier versus realtime refresh race first. Scope to history in chat-room.tsx and messages.ts. Preserve requested depth and first visible ID/offset, ignore late responses from old rooms, deduplicate by server ID and follow the bottom only where intended. Leave Send and Delete untouched.
Check — Use local fixtures with over two pages. Reverse both response orders, reconnect and switch rooms. Require the same anchor within 2px when still present. Report failing-before and passing-after evidence.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### C1.2 · Send microinteraction · /chat

```text
IIUC Connect | C:\dev\iiuc-connect | C1.2 only | Send microinteraction · /chat
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the C1 section, limited to the pass described below.
Inspect app/(app)/chat/page.tsx with chat-room.tsx, messages.ts and lib/chat/chat.ts.

Read C1 and C1 implementation passes. Work only on the composer in chat-room.tsx. Press 90–100ms, move Lucide Send 4px up/right over 140ms, show Sending… until acknowledgement, then one 300–450ms success cue. Keep a slow refresh independent of the button. Retain failed drafts and Retry. Keep the transcript still. Preserve IME composition.
Check — Test Enter, Shift+Enter, Bangla composition, repeated submit, 2s delay, realtime before acknowledgement, failed send and retry. Confirm one message and reduced-motion text only with local fixtures.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence including timed frames, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### C1.3 · Own message deletion · /chat

```text
IIUC Connect | C:\dev\iiuc-connect | C1.3 only | Own message deletion · /chat
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the C1 section, limited to the pass described below.
Inspect app/(app)/chat/page.tsx with chat-room.tsx, messages.ts and lib/chat/chat.ts.

Read C1 and C1 implementation passes. Inspect the current delete contract and existing local SQL read-only. Scope work to the Chat UI and local regression tests. Confirm the selected message, guard repeats, replace it in place only after success, and keep moderation distinct. Prevent stale refresh from restoring deleted text. Preserve existing report snapshots. Report backend gaps separately.
Check — Using approved isolated fixtures only, verify author versus outsider, two clients, failed delete, refresh, earlier history, unread handling, accessible text and reports before/after. No live or legacy data changes.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

## Shell

### S1.1 · Desktop navigation

```text
IIUC Connect | C:\dev\iiuc-connect | S1.1 only | Desktop navigation
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the S1 section, limited to the pass described below.

Read S1. Inspect components/shell/ and select one desktop navigation component for this pass. Maintain all existing modes, keyboard links, current location, unread labels and restricted admin entry. Preserve existing deep links and destinations.
Check — Check desktop focus, Back, direct entry, role visibility and that only one navigation mode is focusable.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### S1.2 · Phone navigation

```text
IIUC Connect | C:\dev\iiuc-connect | S1.2 only | Phone navigation
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the S1 section, limited to the pass described below.

Read S1. Scope to one existing mobile navigation component in components/shell/. Keep secondary destinations and account access reachable. Respect bottom safe areas, 44px targets and the on-screen keyboard. Avoid competing dock movement while typing.
Check — Test 320px, landscape, keyboard open, long labels, focus restoration and no hidden form action.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### S1.3 · Command palette

```text
IIUC Connect | C:\dev\iiuc-connect | S1.3 only | Command palette
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the S1 section, limited to the pass described below.

Apply S1 to components/shell/command-palette.tsx only. Preserve the current destinations and permission boundaries. Use FX5, sensible initial focus, keyboard choice, Escape and trigger focus return.
Check — Test no results, keyboard-only navigation, open/close, unauthorized destinations and both motion preferences.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### S1.4 · Appearance controls

```text
IIUC Connect | C:\dev\iiuc-connect | S1.4 only | Appearance controls
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the S1 section, limited to the pass described below.

Use S1 and Motion for components/shell/display-controls.tsx. Preserve supported theme and motion settings, clear labels, current selection and system preference handling. Never force animation. Keep focus, drafts and scroll intact.
Check — Switch theme and system preference mid-session. Check persistent settings, reduced motion, contrast and no layout jump. Inspect account-switch and sign-out behavior without modifying auth.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

## Network

### M5.1 · Search and filters · /directory

```text
IIUC Connect | C:\dev\iiuc-connect | M5.1 only | Search and filters · /directory
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the M5 section, limited to the pass described below.
Inspect app/(app)/directory/page.tsx with campus-path.tsx, filter-panel.tsx, search-form.tsx, member-card.tsx and network.css.

Apply M5 pass 1 only. Preserve the selected Network study. Work on search-form.tsx and filter-panel.tsx with the existing URL contract. Keep q, who, mentoring, active chips, single removal and pagination reset. Distinguish no matches, invalid page, unavailable service and access restrictions. Use FX5 for narrow filters.
Check — Test Bangla, long skills, keyboard selection, clear one, mobile focus return, 200% text and late results with directory.py, search.py and filters.py where available.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### M5.2 · Person cards and return · /directory

```text
IIUC Connect | C:\dev\iiuc-connect | M5.2 only | Person cards and return · /directory
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the M5 section, limited to the pass described below.
Inspect app/(app)/directory/page.tsx with campus-path.tsx, filter-panel.tsx, search-form.tsx, member-card.tsx and network.css.

Apply M5 pass 2 only. Use member-card.tsx, the scoped network.css and existing Portrait. Keep verified identity, skills, real availability and factual matches readable. Use stationary FX2 and optional FX6. Preserve search and filters. Do not redesign M6.
Check — Open a profile from page two and return. Verify exact query, page, scroll, focused link, no animation replay, privacy boundaries and one-column phone cards.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### M6.1 · Member detail · /members/[id]

```text
IIUC Connect | C:\dev\iiuc-connect | M6.1 only | Member detail · /members/[id]
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the M6 section, limited to the pass described below.
Inspect app/(app)/members/[id]/page.tsx with request-form.tsx, admin-panel.tsx and poster-switch.tsx.

Apply M6 to the read-only profile composition first. Use Portrait, verified identity, expertise, links and optional related people. Make supported written help and scheduled requests distinct. Preserve self, hidden and admin boundaries. Do not change grants or request logic.
Check — Check own, student, graduate, private, suspended and eligible admin views. Test return to M5, long names, phone ordering and hidden links.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### M6.2 · Session request · /members/[id]

```text
IIUC Connect | C:\dev\iiuc-connect | M6.2 only | Session request · /members/[id]
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the M6 section, limited to the pass described below.
Inspect app/(app)/members/[id]/page.tsx with request-form.tsx, admin-panel.tsx and poster-switch.tsx.

Apply M6 to request-form.tsx only. Present real available times, duration, goal and questions. Use FX4 and FX7. Keep pending distinct from booked. Handle stale slots, a failed lookup and full capacity without changing access rules.
Check — Exercise closed availability, two clients selecting one time, submission failure, keyboard navigation and pending state in T2.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### T1 · Ask for written help · /members/[id]/ask

```text
IIUC Connect | C:\dev\iiuc-connect | T1 only | Ask for written help · /members/[id]/ask
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the T1 section.
Inspect app/(app)/members/[id]/ask/page.tsx with ask-form.tsx and app/(app)/sessions/help-actions.ts.

Frame narrow. Show the recipient and response window first, then topic choices, first question, optional second question and link, optional willingness to talk and one Send action.
Phone — Use a compact recipient row. Stack prompts under the chosen topic. Allow text expansion without hiding the send action.
Flow — Check self, verification, visible identity, existing open request, recipient capacity, repeat limit and sender cap first. State the actual block and give a valid exit to Profile, Network or Mentoring. A sent request appears in /sessions#help-sent. No implied booking.
Feedback — FX4 on topic. Preserve typed text on error. FX7 once after send, no fake typing from the recipient.
Check — Switch topics with a draft. Try invalid URL, private sender, already-open and concurrent last-capacity requests. Reload and verify exactly one sent item. Use written_help.py.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### T2.1 · Active, history and written help · /sessions

```text
IIUC Connect | C:\dev\iiuc-connect | T2.1 only | Active, history and written help · /sessions
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the T2 section, limited to the pass described below.
Inspect app/(app)/sessions/page.tsx with help-sections.tsx, help-settings-form.tsx, mentor-profile-form.tsx, rule-form.tsx, respond-form.tsx and feedback-form.tsx.

Implement T2.1 only. Separate Active and History, preserve ?view=history and sent/received anchors. Order upcoming meetings and pending decisions before configuration. Show existing written withdrawal and usefulness options.
Check — Check both roles, empty and expired states, withdrawal, usefulness once, direct anchors and Back.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### T2.2 · Mentor settings · /sessions

```text
IIUC Connect | C:\dev\iiuc-connect | T2.2 only | Mentor settings · /sessions
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the T2 section, limited to the pass described below.
Inspect app/(app)/sessions/page.tsx with help-sections.tsx, help-settings-form.tsx, mentor-profile-form.tsx, rule-form.tsx, respond-form.tsx and feedback-form.tsx.

Implement T2.2 only. Use mentor-profile-form.tsx, rule-form.tsx and help-settings-form.tsx for expertise, weekly limit, availability rules, written availability and monthly cap. Group settings separately and retain valid input on failure.
Check — Check overlapping rules, invalid times, add/remove, pause and save failure with isolated data. Confirm student view is unaffected.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### T2.3 · Meeting decisions and feedback · /sessions

```text
IIUC Connect | C:\dev\iiuc-connect | T2.3 only | Meeting decisions and feedback · /sessions
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the T2 section, limited to the pass described below.
Inspect app/(app)/sessions/page.tsx with help-sections.tsx, help-settings-form.tsx, mentor-profile-form.tsx, rule-form.tsx, respond-form.tsx and feedback-form.tsx.

Implement T2.3 only. Use respond-form.tsx and feedback-form.tsx with the existing action contract. Clarify accept with meeting link, decline, cancel, permitted join, outcome and one-time feedback. Keep statuses precise.
Check — Test both parties, conflicting acceptance, invalid link, cancelled join, unavailable action, duplicate feedback and return to History.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### T3 · Answer a question · /sessions/help/[id]

```text
IIUC Connect | C:\dev\iiuc-connect | T3 only | Answer a question · /sessions/help/[id]
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the T3 section.
Inspect app/(app)/sessions/help/[id]/page.tsx with answer-form.tsx.

Frame reading. Show the sender link, topic, question and optional resource above one decision group. Put the conditional input directly below the selected radio.
Phone — Stack choices with large labels, keep question text selectable and links wrapping. No modal inside a sheet.
Flow — Recipient only. Show answer text, offer a time if eligible, suggest an available graduate, or say not now. A suggestion sends no question to the third person. An offer links back to real availability. No slot is reserved. For a resolved question show the result. Sender returns to sent help.
Feedback — FX4 conditional section, FX7 per decision. Distinguish unavailable choices from a failed eligibility lookup. On stale submit refresh the decision state.
Check — Exercise all four decisions, no suitable graduate, slot gone, withdrawal during typing, someone else opening URL and seven-day expiry. Confirm sender sees the right result once.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

## Account

### A1 · Sign in · /sign-in

```text
IIUC Connect | C:\dev\iiuc-connect | A1 only | Sign in · /sign-in
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the A1 section. Preserve autofill, native submit and validated redirects.
Inspect app/(auth)/sign-in/page.tsx with ../auth-form.tsx and ../resend-confirmation.tsx.

Email, password, recovery link, primary Sign in, secondary Create account. Put any confirmation failure above the inputs.
Phone — Let the keyboard resize the viewport. Keep labels visible after autofill and the recovery link in thumb reach.
Flow — Submit once. Preserve the validated internal next destination. Show the existing generic failure and offer resend only in supported states. Keep the email after an error.
Feedback — FX1 press and FX7 submitting. Announce a failed attempt without shaking the form.
Check — Autofill, wrong password, unconfirmed email, safe member deep link, external next rejection and slow double-submit. Use auth.py.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### A2 · Create account · /sign-up

```text
IIUC Connect | C:\dev\iiuc-connect | A2 only | Create account · /sign-up
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the A2 section. Preserve autofill, native submit and validated redirects.
Inspect app/(auth)/sign-up/page.tsx with ../auth-form.tsx.

Explain that a personal login comes first, IIUC proof later. Email, password requirements, one CTA and existing legal links. After submission use the same frame for confirmation instructions.
Phone — Stack the hint under the password label and the alternate Sign in link below the CTA. No extra survey or preview of member data.
Flow — Validate the existing rules, submit once, direct the user to check email. Use the supported resend flow. Confirmation goes through H1, then authorized onboarding.
Feedback — FX7, move focus to the next heading on confirmed state change. No animated progress percentage.
Check — Short password, duplicate email response, resend delay, fresh and expired link, no protected content before clearance. Use signup.py.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### H1 · Confirmation callback

```text
IIUC Connect | C:\dev\iiuc-connect | H1 only | Confirmation callback
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.

Read H1 and H2, then verify H1 only at /auth/confirm in app/auth/confirm/route.ts and lib/auth/email-link.ts. Use simulated local callback data. This is a read-only contract check. Do not modify auth, send email, log tokens or add a visual page.
Check — Check both supported formats, default destination, unauthorized next and failure → /sign-in?notice=confirm-failed. Give evidence without sensitive URLs and list any fix separately.
Return observed results, gaps and any required follow-up. No application edits, live requests, migrations, commits, deployment or delegation. Stop here for review.
```

### A3 · Request recovery · /forgot-password

```text
IIUC Connect | C:\dev\iiuc-connect | A3 only | Request recovery · /forgot-password
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the A3 section. Preserve autofill, native submit and validated redirects.
Inspect app/(auth)/forgot-password/page.tsx with forgot-form.tsx.

One email field, Send link, Sign in. Replace the instruction with neutral delivery guidance after acceptance.
Phone — Keep the same panel width and avoid a full-height empty column above the field.
Flow — Use the same acknowledgement for known and unknown email. Handle notice=expired near the heading. Distinguish a delivery failure from a completed request without revealing membership.
Feedback — FX7, stable submission width. Show retry only when available.
Check — Compare known and unknown user copy, invalid format, repeat request, service failure and expired H2. Use recovery.py.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### A4 · New password · /reset-password

```text
IIUC Connect | C:\dev\iiuc-connect | A4 only | New password · /reset-password
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the A4 section. Preserve autofill, native submit and validated redirects.
Inspect app/(auth)/reset-password/page.tsx with reset-form.tsx.

Show the current password requirements before input. Keep valid reset and expired link states mutually exclusive.
Phone — No side art above the first field. Make the request-another-link action visible without searching.
Flow — Continue only with valid recovery context. On rejection show the field error. Stale proof returns to A3. Follow the existing successful reset destination and clear sensitive values.
Feedback — FX0 for errors, FX7 for confirmed save. Do not navigate on a timer alone.
Check — Fresh, stale and reused link, refresh, invalid password, paste and successful subsequent sign-in. Use recovery.py.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### H2 · Reset callback

```text
IIUC Connect | C:\dev\iiuc-connect | H2 only | Reset callback
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.

Read H1 and H2, then verify H2 only at /auth/reset in app/auth/reset/route.ts and lib/auth/email-link.ts. Use simulated local inputs. Read-only contract check. Do not send email, log secrets or add a standalone page.
Check — Validate fresh proof → /reset-password and stale or reused proof → /forgot-password?notice=expired. Confirm no reset access after rejection.
Return observed results, gaps and any required follow-up. No application edits, live requests, migrations, commits, deployment or delegation. Stop here for review.
```

### M2 · Verify affiliation · /verify

```text
IIUC Connect | C:\dev\iiuc-connect | M2 only | Verify affiliation · /verify
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the M2 section.
Inspect app/(app)/verify/page.tsx with claim-form.tsx and actions.ts.

Frame form. Status above form. Group full name, affiliation, ID, batch and applicable section or graduation year. Put document kind and file picker in the second section. Explain proof handling beside it.
Phone — A vertical checklist, then only currently required fields. Long filenames wrap. Keep the native picker accessible.
Flow — Email first → student/graduate claim → evidence → submitted → review result. Keep pending, correction, missing roster, verified, graduate transition and suspension distinct. Graduation review preserves the current identity. Use real correction reasons and approved recourse. No second identity or fake ETA.
Feedback — FX4 affiliation change, FX7 submission. Errors reference the exact field. Clarify when a file must be selected again.
Check — Try invalid proof, duplicate ID, missing record, conflicting claim, interrupted upload, correction and graduation check. Verify once-only decision with O2. Use verify.py and groups.py.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### M1.1 · Waiting dashboard · /dashboard

```text
IIUC Connect | C:\dev\iiuc-connect | M1.1 only | Waiting dashboard · /dashboard
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the M1 section, limited to the pass described below.
Inspect app/(app)/dashboard/page.tsx with waiting.tsx and components/dashboard/events-and-jobs-carousel.tsx.

Apply M1 to waiting.tsx and its dashboard branch only. Show accurate completed, current and next verification steps. Preserve correction, waiting and suspended outcomes. No speculative ETA or private verified content.
Check — Test pending, correction, missing data, suspended and the correct next action for each. Compare the verified branch for regressions.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### M1.2 · Student dashboard · /dashboard

```text
IIUC Connect | C:\dev\iiuc-connect | M1.2 only | Student dashboard · /dashboard
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the M1 section, limited to the pass described below.
Inspect app/(app)/dashboard/page.tsx with waiting.tsx and components/dashboard/events-and-jobs-carousel.tsx.

Apply M1 to the verified student view. Keep the next useful action first, the 8/4 grid, week and profile summary, relevant people, manually controlled carousel and notices. Use real dates, no invented counts. Preserve waiting and graduate views.
Check — Test no items, many items, one failed count, carousel keyboard control, deadline ordering, mobile priority and Back from an event.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### M1.3 · Graduate dashboard · /dashboard

```text
IIUC Connect | C:\dev\iiuc-connect | M1.3 only | Graduate dashboard · /dashboard
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the M1 section, limited to the pass described below.
Inspect app/(app)/dashboard/page.tsx with waiting.tsx and components/dashboard/events-and-jobs-carousel.tsx.

Apply M1 to the verified graduate emphasis within the same dashboard. Prioritize incoming help and obligations from real available data. Keep administrative shortcuts authorized and distinct. Preserve the student layout and shared controls.
Check — Check graduate with and without pending help, admin overlap, failed counts, a direct Mentoring link, phone reading order and student regression.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### M3 · My profile · /profile

```text
IIUC Connect | C:\dev\iiuc-connect | M3 only | My profile · /profile
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the M3 section.
Inspect app/(app)/profile/page.tsx with profile-form.tsx, yours.tsx and components/profile/profile-cover.tsx.

Profile cover and identity, Edit action, skills and biography, then groups, discoverability, verification and separated account deletion link. Edit mode uses Form with short guidance beside grouped inputs.
Phone — Compact cover, primary edit link, visibility summary and groups before long optional detail. Keep save reachable without covering the final field.
Flow — ?edit=1 edits name, headline, role, company, city, industry, skills, bio, professional links and visibility. Distinguish verified fields from self-report. Return to read view after save. Group membership links to Chat only when allowed. Missing section explains the next action.
Feedback — FX6 between modes only where focus is preserved. FX7 save. Keep values on recoverable error. Never use completion score to force public disclosure.
Check — Long Bangla name, invalid link, no optional fields, private view from another member, edit and reload, membership change. Use names.py, forms.py and privacy.py.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### M4 · Delete account · /profile/delete

```text
IIUC Connect | C:\dev\iiuc-connect | M4 only | Delete account · /profile/delete
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the M4 section.
Inspect app/(app)/profile/delete/page.tsx with delete-form.tsx and actions.ts.

Frame narrow. Use the actual What goes and What stays lists, then password and one danger action with safe return. Keep timing for document cleanup explicit.
Phone — Stack both lists before confirmation. No pre-focused destructive button, swiping or sticky destructive footer.
Flow — Separate personal data, effects on other participants, future event cancellation and retained logs. Reauthenticate through the existing action. Invalid password stays on the page. On actual success clear session access. Do not alter retention as a design task.
Feedback — FX0, FX7 pending. No confetti, false undo or premature redirect.
Check — Inspect recovery after a bad password and duplicate submit. For destructive execution use only separately approved disposable fixtures. Verify logged-out history cannot redisplay private content.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

## Jobs

### J1 · Jobs · /jobs

```text
IIUC Connect | C:\dev\iiuc-connect | J1 only | Jobs · /jobs
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the J1 section.
Inspect app/(app)/jobs/page.tsx and actions.ts.

Frame wide. PageHeader plus eligible Post a job link. Segmented job type filter, one scan-friendly list of Panel rows. Company Avatar, role and employer left, location/type in center, deadline and existing application status right.
Phone — Put role and employer first, deadline and application state on a second line. Wrap filter labels. Avoid separate competing Apply buttons on listing cards.
Flow — Use the existing ?type= values. Keep job detail links stable. Show verification guidance to ineligible members and separate poster controls. Distinguish no listings, empty filter and load error. Never label an expired job open.
Feedback — FX4 filter, FX2 linked row and FX6 detail. Keep the previous selection on Back.
Check — Verify filtered return, pending account, graduate publisher, student reader, closed listing, own application and missing company artwork. Use jobs.py.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### J2 · Post a job · /jobs/new

```text
IIUC Connect | C:\dev\iiuc-connect | J2 only | Post a job · /jobs/new
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the J2 section.
Inspect app/(app)/jobs/new/page.tsx with ../job-form.tsx.

Frame form. Section one title, company, location and job type. Section two description and last application day. Explain who can apply beside Publish.
Phone — Stack controls. Keep the date hint visible below the picker. No sticky submit covering field errors.
Flow — Only eligible verified graduates publish. Validate the description and deadline, retain safe inputs on rejection. After success follow the action’s real destination and expose the new record. One listing per submit.
Feedback — FX1 and FX7. Jump focus to an error summary with links to invalid fields. No animated wizard.
Check — Student deep link, expired date, long title, Unicode employer, slow double-submit and role loss before submission. Verify new item and its detail.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### J3.1 · Job application · /jobs/[id]

```text
IIUC Connect | C:\dev\iiuc-connect | J3.1 only | Job application · /jobs/[id]
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the J3 section, limited to the pass described below.
Inspect app/(app)/jobs/[id]/page.tsx with ../apply-form.tsx, ../actions.ts and Browse.

Apply J3.1 to applicant-facing detail and ../apply-form.tsx. Show the permitted action, status, optional message and optional PDF. Preserve self-application, deadline, duplicate and withdrawal rules. On phone keep the jump link usable.
Check — Check no CV, valid sample PDF, invalid extension, too large, deadline closing, repeat submission and withdrawal with disposable fixtures.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### J3.2 · Publisher decisions · /jobs/[id]

```text
IIUC Connect | C:\dev\iiuc-connect | J3.2 only | Publisher decisions · /jobs/[id]
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the J3 section, limited to the pass described below.
Inspect app/(app)/jobs/[id]/page.tsx with ../apply-form.tsx, ../actions.ts and Browse.

Apply J3.2 to the job management panel. Keep applicant context, permitted decisions and close or reopen actions clear. Separate admin takedown and reason from poster closure. Use only existing permitted actions. Keep the applicant flow unchanged.
Check — Test the authorized poster, unrelated viewer, withdrawn CV, failed update, stale decision and forbidden reopen. No real destructive operations.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### H3 · CV access

```text
IIUC Connect | C:\dev\iiuc-connect | H3 only | CV access
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.

Read H3 at /jobs/[id]/cv/[applicationId]. Inspect app/(app)/jobs/[id]/cv/[applicationId]/route.ts read-only. Use mock authorization and dummy files locally. Do not change file policies, persist signed URLs or create a standalone page.
Check — Verify applicant and poster access, unrelated viewer denial, mismatched IDs, absent file, withdrawn application and expired URL. Redact all links in evidence.
Return observed results, gaps and any required follow-up. No application edits, live requests, migrations, commits, deployment or delegation. Stop here for review.
```

## Events

### E1 · Events · /events

```text
IIUC Connect | C:\dev\iiuc-connect | E1 only | Events · /events
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the E1 section.
Inspect app/(app)/events/page.tsx with event-card.tsx.

Frame wide. PageHeader, eligible Create event, Segmented views and existing EventCard grid. Date block, type, event title, audience, location and the reader’s status. Distinguish full capacity and cancelled status in text.
Phone — One event per row. Put date beside title, audience and place underneath. Keep all view labels reachable without page-wide overflow.
Flow — Preserve ?show= all, workshops, going, mine and past. Each has its own empty explanation. Mine includes the organizer’s review states. Opening an item preserves the selected view on return.
Feedback — FX4 view change, FX2 card, FX6 detail. Never animate attendance counts from zero on every visit.
Check — Test each view, no events, workshop only, restricted audience, waiting review, cancellation and return. Use events.py.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### E2 · Create event · /events/new

```text
IIUC Connect | C:\dev\iiuc-connect | E2 only | Create event · /events/new
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the E2 section.
Inspect app/(app)/events/new/page.tsx with ../forms.tsx.

Frame form. Choose kind, title, workshop topic and speaker when applicable, description. Group start/end, place or meeting information, seats and the permitted audience. Explain who reviews it.
Phone — Single column. Show unavailable audience reasons next to disabled choices. Keep time zone near both time inputs.
Flow — Validate membership, end after start, capacity, audience and meeting address. Submit for the applicable review. A waiting event is clearly distinct from a published event. Keep the organizer’s valid entries after errors.
Feedback — FX4 conditional workshop fields. FX7 confirmed submission, focus the resulting notice.
Check — Switch kind, invalid interval, unauthorized section, missing workshop speaker and double submit. Follow through Mine and O4.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### E3.1 · Attendance and waiting list · /events/[id]

```text
IIUC Connect | C:\dev\iiuc-connect | E3.1 only | Attendance and waiting list · /events/[id]
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the E3 section, limited to the pass described below.
Inspect app/(app)/events/[id]/page.tsx with ../forms.tsx, ../actions.ts and Browse.

Apply E3.1 only to attendee-facing detail. Put schedule, status, seat availability, wait position and allowed Join or Leave first. Preserve current time, audience and capacity rules. Show real counts and in-place feedback.
Check — Test two local users competing for one seat, promotion after leaving, restricted audience, late join and a cancelled meeting link.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### E3.2 · Organizer controls · /events/[id]

```text
IIUC Connect | C:\dev\iiuc-connect | E3.2 only | Organizer controls · /events/[id]
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the E3 section, limited to the pass described below.
Inspect app/(app)/events/[id]/page.tsx with ../forms.tsx, ../actions.ts and Browse.

Apply E3.2 only to organizer and authorized admin panels. Preserve change review rules, participant privacy and authorized reasons. Separate cancellation from edits. Keep the reader view intact.
Check — Use simulated records to check failed roster lookup, cancellation, changes awaiting review, refusal reason visibility and authorization boundaries.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

## Communication

### C2 · Official notices · /announcements

```text
IIUC Connect | C:\dev\iiuc-connect | C2 only | Official notices · /announcements
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the C2 section.
Inspect app/(app)/announcements/page.tsx with post-form.tsx and actions.ts.

Frame reading. Official heading and publisher-only New announcement area. Dated Panel articles with title, source, body and permitted actions. Do not mix official messages with community updates.
Phone — Stack title and source. Long body and links wrap. Place report and authorized deletion after content.
Flow — Reader sees real notices. Admin or authorized graduate may publish title and body. Revalidate grant on submit. Keep existing delete permissions and report link. No fake edit, expiry or discussion controls.
Feedback — FX7 publish. Brief border emphasis on the new item. Preserve draft on failure. Differentiate empty feed from failed load.
Check — Reader, granted poster, revoked grant mid-edit, admin, unauthorized deletion, report and empty feed. Use announcements.py.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### C3 · Notification center · /notifications

```text
IIUC Connect | C:\dev\iiuc-connect | C3 only | Notification center · /notifications
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the C3 section.
Inspect app/(app)/notifications/page.tsx with alerts-switch.tsx and actions.ts.

Frame reading. All and Unread plus Mark all read, device alerts setting, day headings, icon, source, short description and time. Separate Open from Delete.
Phone — Wrap actions into a second line. Keep the unread word visible alongside the indicator. Do not rely on swipe gestures.
Flow — Use ?show=unread and pagination. Filter before paging. Open marks the relevant item and routes to an authorized destination. Missing destination gets an explanation. Mark all, delete and badge count reconcile. Handle denied or unsupported push independently of the feed.
Feedback — FX4 day list, FX7 actions. Move focus to the next item or the empty heading after removal. Keep “Nothing yet” distinct from “All caught up”.
Check — Test multiple pages, last unread on page, duplicate notification, stale destination, permission denied and failure of mark all. Use notifications.py.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### C4 · Report · /report/[kind]/[id]

```text
IIUC Connect | C:\dev\iiuc-connect | C4 only | Report · /report/[kind]/[id]
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the C4 section.
Inspect app/(app)/report/[kind]/[id]/page.tsx with ../../report-form.tsx, ../../actions.ts and ../../report-link.tsx.

Frame narrow. Preview exactly the authorized target, then reason choices and a short incident note. Include a visible cancel path. No surrounding private conversation.
Phone — Keep short evidence first. Wrap links, long text and names, stack reasons and separate Send from Cancel.
Flow — Support member, message, announcement, job and event. Reject invalid kind, self-target where disallowed, hidden or deleted evidence. Recheck on submit. Explain what reaches reviewers. Previously filed evidence has separate access from the live target.
Feedback — FX0 preview, FX7 submit. Keep safe input on recoverable error. Success reports receipt only, never automatic punishment.
Check — Check all five kinds, a message deleted before submit, unauthorized deep link, duplicate send, safe return and O5 visibility. Use safety.py and chat.py.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

## Public

### P1 · About · /about

```text
IIUC Connect | C:\dev\iiuc-connect | P1 only | About · /about
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the P1 section.
Inspect app/about/page.tsx and Explanation.

Use a short campus crop, one sentence on purpose, a readable timeline of the four existing steps and two plain sections about verification limits and authorship. Put project credits below the explanation.
Phone — One column. Keep the numbers aligned left with the step titles. Collapse the crop height before shortening the description.
Flow — Move from email confirmation to submitted details, human review and appropriate discoverability. Distinguish a student project from university endorsement. Preserve real author credits and links.
Feedback — FX3 once on the timeline, FX0 for policy text. Missing photo leaves a complete introduction.
Check — Follow each link anonymously. At 200% zoom the step order and the limits of verification remain clear.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### P2 · Help · /help

```text
IIUC Connect | C:\dev\iiuc-connect | P2 only | Help · /help
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the P2 section.
Inspect app/help/page.tsx and Explanation.

Top recovery and report links. A 240px topic rail on the left and FAQ groups on the right with stable anchors. Contact details remain outside collapsed answers.
Phone — Topic links wrap above the first group. Give anchor targets room below the header.
Flow — Recover → /forgot-password. Report guidance → /rules#after-heading. Open a question with Enter or Space and retain the trigger on close. Use the same answer text as L6.
Feedback — Chevron turns 90° in 160ms, disclosure opens within 200ms. FX0 with reduced motion. No focus jump.
Check — Open a topic URL directly, copy it, go Back, tab across expanded links and confirm recovery is visible with every question closed.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### P3 · Privacy · /privacy

```text
IIUC Connect | C:\dev\iiuc-connect | P3 only | Privacy · /privacy
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the P3 section.
Inspect app/privacy/page.tsx and Explanation.

Reading column about 68ch. Summary first, then clearly headed policy paragraphs about visibility, tracking and project responsibility. Use anchors for long sections. Keep precise approved wording.
Phone — Stack links in place. Wrap long URLs and email addresses. Keep essential disclosures expanded.
Flow — Separate choosing profile visibility from the information needed to verify an account. Link only to functioning controls. If retention wording disagrees with implementation, escalate the discrepancy and preserve approved copy.
Feedback — FX0, immediate anchor navigation when reduced. No shrinking text or animated policy cards.
Check — Read at 200% and 320px. Check heading order, visibility claims, deletion claims against M4 and every contact link.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### P4 · Rules · /rules

```text
IIUC Connect | C:\dev\iiuc-connect | P4 only | Rules · /rules
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the P4 section.
Inspect app/rules/page.tsx and Explanation.

Reading column with numbered conduct rules and a distinct, always-open section on what happens after a report. Use a thin divider instead of a grid.
Phone — Keep numbering next to text and the report guidance in reading order.
Flow — Keep #after-heading. Explain how a member reports from the relevant item and how someone without access reaches help. Avoid promising specific moderation outcomes.
Feedback — FX0. Visible anchor focus, no flashing or auto-expanding legal text.
Check — Open from Help and refresh. Confirm the target is visible below the header, then navigate to support using only keyboard.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

## Operations

### O1 · Overview · /admin

```text
IIUC Connect | C:\dev\iiuc-connect | O1 only | Overview · /admin
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the O1 section. Read the shared Operations rules. Keep role checks and server actions intact.
Inspect app/admin/page.tsx with record.ts and record-list.tsx.

Operational heading, priority queue links and compact counts above a two-column queue list and recent decisions. Make Verification, Student directory, Events, Reports, Suspended and full Audit easy to find.
Phone — Urgent actions before statistics, one readable row per queue at small widths. Keep the number aligned with its label.
Flow — Open the precise queue. A failed or absent count is unavailable, never zero. Use themed surface tokens on every KPI in light mode. Show overdue only with real evidence. Do not add speculative graphs.
Feedback — FX0 on counts, FX1 on navigation. Preserve the remaining queues when one query fails.
Check — Test all-zero, one failed count, multiple nonzero queues, light contrast, each destination, direct access as a member and sign-out.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### O2 · Review affiliation · /admin/verifications

```text
IIUC Connect | C:\dev\iiuc-connect | O2 only | Review affiliation · /admin/verifications
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the O2 section. Read the shared Operations rules. Keep role checks and server actions intact.
Inspect app/admin/verifications/page.tsx with decision-form.tsx and actions.ts.

Frame reading. Queue age and submitted identity, side-by-side claim versus roster where space allows. Restricted document access, discrepancy, notes and decision together. Distinguish document cleanup alerts.
Phone — Label Submitted and Directory values separately instead of squeezing a wide table. Evidence precedes approval. Keep destructive decisions away from document links.
Flow — Show actual directory precedence when values conflict. Missing roster cannot look matched. Keep the explicit approval confirmation, validation and rejection reason. Resolve only once. Explain unavailable documents and do not store proof in a preview cache.
Feedback — FX0 evidence and confirmation. FX7 after server result. Move focus to the next case heading only when resolved.
Check — Matching, missing and conflicting records, expired document, concurrent reviewers, rejection and resubmission, cleanup warning and student access denied. Compare result to M2 and O7.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### O3 · Student records · /admin/directory

```text
IIUC Connect | C:\dev\iiuc-connect | O3 only | Student records · /admin/directory
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the O3 section. Read the shared Operations rules. Keep role checks and server actions intact.
Inspect app/admin/directory/page.tsx with forms.tsx and actions.ts.

Frame form. Separate CSV upload, listed differences and Correct a batch. One record per Panel with existing and official values explicitly labeled. Keep held count separate from discrepancy count.
Phone — File picker first, stacked comparisons, then correction fields with the affected member’s name visible. Wrap long filenames.
Flow — Validate file and show real import results. Applying a roster difference and manual correction are separate actions. Choose member, correct batch and a reason visible to the member. Make impact clear before submission. Do not implement an unbacked preview step.
Feedback — FX0 comparisons, FX7 per action. Preserve errors beside the affected record. A failed comparison query is distinct from nothing to settle.
Check — Malformed CSV, duplicate record, no changes, stale record, missing reason and resulting group visibility. Use disposable data with explicit import approval only.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### O4 · Event approvals · /admin/events

```text
IIUC Connect | C:\dev\iiuc-connect | O4 only | Event approvals · /admin/events
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the O4 section. Read the shared Operations rules. Keep role checks and server actions intact.
Inspect app/admin/events/page.tsx with decision-form.tsx and actions.ts.

Soonest first. Panel per proposal with event kind, audience, organizer link, schedule, location and details, followed by decision and reason.
Phone — Date beside title. Let details and reason use full width. Keep the submit control in the same proposal.
Flow — Verify audience and schedule before decision. Require a reason where the action requires one. On conflict show the resolved state and avoid a second action. Follow organizer-visible status to E3.
Feedback — FX7 for the active item only. Keep other cases stationary until success, then focus the next heading.
Check — Two reviewers, event cancelled during review, rejection with missing reason, approval visible to proper audience and empty queue.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### O5 · Safety reports · /admin/reports

```text
IIUC Connect | C:\dev\iiuc-connect | O5 only | Safety reports · /admin/reports
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the O5 section. Read the shared Operations rules. Keep role checks and server actions intact.
Inspect app/admin/reports/page.tsx with actions.ts and existing note forms.

Queue by case. Kind, reason and date, reported evidence, reporter’s note, permissible context links and outcome controls. Distinguish evidence from interpretation with a labeled inset.
Phone — Keep quote and notes readable without horizontal scroll. Label actions with their consequences, separate removal from closure.
Flow — Open the authorized target if available. Previously filed snapshot is restricted case evidence. Never expose an adjacent message. Remove an eligible message separately from closing a report. Respect live job and member status. Show exactly what the reporter will learn.
Feedback — FX0 reading and decisions, FX7 result. Retain the case on failure and prevent duplicate closure.
Check — Deleted target with preserved prior report, no snapshot, unauthorized reader, already resolved case, closure notification and moderation effect on both chat clients.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### O6 · Suspended members · /admin/suspended

```text
IIUC Connect | C:\dev\iiuc-connect | O6 only | Suspended members · /admin/suspended
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the O6 section. Read the shared Operations rules. Keep role checks and server actions intact.
Inspect app/admin/suspended/page.tsx and authorized controls on M6.

Frame reading. One linked Panel per suspended identity with only permitted status context. No bulk restore. Route to the existing member admin panel for decisions.
Phone — Name wraps above available status details. Entire navigable row has one focus target. No swipe action.
Flow — Differentiate empty list and failed lookup. Confirm current status on the member detail before an eligible change. Retain the existing audit reason and never manufacture a scope selector.
Feedback — FX0 rows. After returning refresh the list and restore focus to the next meaningful row or empty heading.
Check — Long name, empty, concurrent reinstatement, ordinary user denial and any permitted change reflected in the record.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### O7 · Decision history · /admin/audit

```text
IIUC Connect | C:\dev\iiuc-connect | O7 only | Decision history · /admin/audit
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the O7 section. Read the shared Operations rules. Keep role checks and server actions intact.
Inspect app/admin/audit/page.tsx with ../record.ts and ../record-list.tsx.

Read-only newest-first log. Keep view selection, time, actor, target, outcome and available reason. Use aligned columns when wide with wrapped details.
Phone — Stack time and decision above actor and target. Give each record a distinct boundary. Older and newest links remain accessible.
Flow — Preserve the existing view and before cursor. No editable rows or raw proof documents. Keep actor/target context understandable when an identity no longer exists.
Feedback — FX0 log, FX4 view indicator only. Keep a visible stale or failed-load message.
Check — Page forward to older, return to newest, refresh a cursor URL, equal timestamps, long reason, missing identity and unauthorized direct access.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

## Fallbacks

### X1.1 · Public fallback views

```text
IIUC Connect | C:\dev\iiuc-connect | X1.1 only | Public fallback views
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the X1 section, limited to the pass described below.

Use X1 on app/error.tsx and app/not-found.tsx only. Keep a narrow reading frame, plain reason, valid retry or home destination and immediate focus. Never reveal stack traces or private data.
Check — Check anonymous invalid path, recoverable failure, Back, keyboard focus and no endless skeleton.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

### X1.2 · Member fallback views

```text
IIUC Connect | C:\dev\iiuc-connect | X1.2 only | Member fallback views
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Use the X1 section, limited to the pass described below.

Use X1 on app/(app)/error.tsx and app/(app)/not-found.tsx only. Preserve the signed-in shell where available. Show a neutral unavailable state and valid retry or list destination. Prevent disclosure of hidden records.
Check — Verify missing record, expired access, failed fetch then retry, focus order and skeleton width.

Capture before, state the intended change briefly, then implement only this scope if needed. Reuse local components. Keep other screens and approved behavior intact. If already correct, demonstrate it without rewriting. No delegation, new dependencies, permission changes, database changes, live writes, commit, push or deploy.
Use safe local fixtures. Compare before/after at 375×812 and 1440×820, check 320px, keyboard, themes, both motion settings and console. Run relevant checks. Return changed files, evidence, failures and untested states. Update required trackers. Stop for my review before any other task.
```

## Verification

### QA1 · L1 → A2 → H1 → M2 → O2 → M1

```text
IIUC Connect | C:\dev\iiuc-connect | QA1 only | L1 → A2 → H1 → M2 → O2 → M1
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Read-only cross-page QA. Follow the Verification matrix. Use isolated, approved local fixtures only — Visitor, confirmed account without proof, correction case, verified and graduating members.
Exercise L1 → A2 → H1 → M2 → O2 → M1. Expected — No leak while pending. A real decision changes only the correct account. Check the failure path too. Verify phone, desktop, keyboard, console and reduced motion where applicable. No real user actions, production access, commits, delegation or app edits.
Return observed versus expected, redacted evidence, gaps and the smallest responsible task ID. Stop without fixing anything.
```

### QA2 · M5 → M6 → T1 → T3 → T2 → Back

```text
IIUC Connect | C:\dev\iiuc-connect | QA2 only | M5 → M6 → T1 → T3 → T2 → Back
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Read-only cross-page QA. Follow the Verification matrix. Use isolated, approved local fixtures only — Two students, two graduates, private and unavailable profiles, more than one page of names.
Exercise M5 → M6 → T1 → T3 → T2 → Back. Expected — Search and focus survive. Offer, suggestion and acceptance mean different things. Check the failure path too. Verify phone, desktop, keyboard, console and reduced motion where applicable. No real user actions, production access, commits, delegation or app edits.
Return observed versus expected, redacted evidence, gaps and the smallest responsible task ID. Stop without fixing anything.
```

### QA3 · M6 → T2 → C3

```text
IIUC Connect | C:\dev\iiuc-connect | QA3 only | M6 → T2 → C3
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Read-only cross-page QA. Follow the Verification matrix. Use isolated, approved local fixtures only — One free slot, two competing requests.
Exercise M6 → T2 → C3. Expected — At most one confirmed meeting. No stale join link after cancellation. Check the failure path too. Verify phone, desktop, keyboard, console and reduced motion where applicable. No real user actions, production access, commits, delegation or app edits.
Return observed versus expected, redacted evidence, gaps and the smallest responsible task ID. Stop without fixing anything.
```

### QA4 · C1 → C4 → O5 → C1

```text
IIUC Connect | C:\dev\iiuc-connect | QA4 only | C1 → C4 → O5 → C1
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Read-only cross-page QA. Follow the Verification matrix. Use isolated, approved local fixtures only — Two authorized room members, outsider, moderator, over two pages of history.
Exercise C1 → C4 → O5 → C1. Expected — One send after reconnect, stable earlier history, tombstone after deletion, restricted evidence only. Check the failure path too. Verify phone, desktop, keyboard, console and reduced motion where applicable. No real user actions, production access, commits, delegation or app edits.
Return observed versus expected, redacted evidence, gaps and the smallest responsible task ID. Stop without fixing anything.
```

### QA5 · J2 → J1 → J3 → H3

```text
IIUC Connect | C:\dev\iiuc-connect | QA5 only | J2 → J1 → J3 → H3
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Read-only cross-page QA. Follow the Verification matrix. Use isolated, approved local fixtures only — Graduate poster, applicant, unrelated member and dummy PDF.
Exercise J2 → J1 → J3 → H3. Expected — No self-application, duplicate, unauthorized or withdrawn file access. Check the failure path too. Verify phone, desktop, keyboard, console and reduced motion where applicable. No real user actions, production access, commits, delegation or app edits.
Return observed versus expected, redacted evidence, gaps and the smallest responsible task ID. Stop without fixing anything.
```

### QA6 · E2 → O4 → E3 → C3

```text
IIUC Connect | C:\dev\iiuc-connect | QA6 only | E2 → O4 → E3 → C3
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Read-only cross-page QA. Follow the Verification matrix. Use isolated, approved local fixtures only — One-seat workshop, two attendees, organizer and reviewer.
Exercise E2 → O4 → E3 → C3. Expected — Seat order, promotion and cancellation agree across screens. Check the failure path too. Verify phone, desktop, keyboard, console and reduced motion where applicable. No real user actions, production access, commits, delegation or app edits.
Return observed versus expected, redacted evidence, gaps and the smallest responsible task ID. Stop without fixing anything.
```

### QA7 · C2 → C4 → O5 → O6 → O7

```text
IIUC Connect | C:\dev\iiuc-connect | QA7 only | C2 → C4 → O5 → O6 → O7
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Read-only cross-page QA. Follow the Verification matrix. Use isolated, approved local fixtures only — Publisher, ordinary reader, suspended account and separate admin.
Exercise C2 → C4 → O5 → O6 → O7. Expected — No grant leakage. Only supported decisions appear in the log. Check the failure path too. Verify phone, desktop, keyboard, console and reduced motion where applicable. No real user actions, production access, commits, delegation or app edits.
Return observed versus expected, redacted evidence, gaps and the smallest responsible task ID. Stop without fixing anything.
```

### QA8 · O1, M1, C3, X1

```text
IIUC Connect | C:\dev\iiuc-connect | QA8 only | O1, M1, C3, X1
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Read-only cross-page QA. Follow the Verification matrix. Use isolated, approved local fixtures only — Simulated timeout, failed count, unavailable push and stale link.
Exercise O1, M1, C3, X1. Expected — A partial outage never looks like success, zero work or permanent deletion. Check the failure path too. Verify phone, desktop, keyboard, console and reduced motion where applicable. No real user actions, production access, commits, delegation or app edits.
Return observed versus expected, redacted evidence, gaps and the smallest responsible task ID. Stop without fixing anything.
```

## Future

### F03 · profile evidence · M3/M6

```text
IIUC Connect | C:\dev\iiuc-connect | F03 only | profile evidence · M3/M6
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Planning only. Read Future capabilities, the F03 requirement in docs/plan/product-audit/FINAL-PRD.md and current behavior.
Portrait fallback always available. Show a self-reported achievement separately from linked evidence and an independently verified item. In a narrow view put the source link under the label. FX7 on save.
Evidence required — Optional fields can be skipped. A self-report cannot acquire a verified badge by styling.
Return a short gap analysis, UI states, dependencies, approval needs, smallest safe implementation steps and tests. Do not edit files, enable features, contact users, delegate or run live operations. Stop for review.
```

### F05 · professional updates · M1/M6

```text
IIUC Connect | C:\dev\iiuc-connect | F05 only | professional updates · M1/M6
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Planning only. Read Future capabilities, the F05 requirement in docs/plan/product-audit/FINAL-PRD.md and current behavior.
Author, date, milestone or lesson, source and one level of replies. Stack reply beneath parent. Offer report and authorized discussion controls. FX4 for disclosure. Keep notices separate.
Evidence required — Expired guidance leaves promoted slots. Private profile and blocked interaction rules hold.
Return a short gap analysis, UI states, dependencies, approval needs, smallest safe implementation steps and tests. Do not edit files, enable features, contact users, delegate or run live operations. Stop for review.
```

### F16 · blocking and appeal · M6/C4/O5/O6

```text
IIUC Connect | C:\dev\iiuc-connect | F16 only | blocking and appeal · M6/C4/O5/O6
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Planning only. Read Future capabilities, the F16 requirement in docs/plan/product-audit/FINAL-PRD.md and current behavior.
State scope before confirming a block. In the restriction view show reason, permitted next action and an appeal receipt when supported. One case per reading panel. FX0.
Evidence required — Block survives alternate entry paths. Review can reverse only the authorized restriction.
Return a short gap analysis, UI states, dependencies, approval needs, smallest safe implementation steps and tests. Do not edit files, enable features, contact users, delegate or run live operations. Stop for review.
```

### F17 · intelligent discovery · M5

```text
IIUC Connect | C:\dev\iiuc-connect | F17 only | intelligent discovery · M5
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Planning only. Read Future capabilities, the F17 requirement in docs/plan/product-audit/FINAL-PRD.md and current behavior.
Reuse one field for English, বাংলা and Banglish. Keep conventional results available. On an eligible match show a short factual reason and actual capacity. Wrap reasons below names on phones. FX4 only after the latest query.
Evidence required — Compare identical audiences on conventional and ranked results. No guess about intent or expertise. Exercise stale responses and service outage.
Return a short gap analysis, UI states, dependencies, approval needs, smallest safe implementation steps and tests. Do not edit files, enable features, contact users, delegate or run live operations. Stop for review.
```

### F20 · connections · M6/C1

```text
IIUC Connect | C:\dev\iiuc-connect | F20 only | connections · M6/C1
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Planning only. Read Future capabilities, the F20 requirement in docs/plan/product-audit/FINAL-PRD.md and current behavior.
One contact action per pair. Pending → accept, silent decline or withdraw. Private connection list and remove action. Phone shows state instead of a second request button. FX7.
Evidence required — Simultaneous connection and message requests cannot bypass the single pending limit, a decline or a block.
Return a short gap analysis, UI states, dependencies, approval needs, smallest safe implementation steps and tests. Do not edit files, enable features, contact users, delegate or run live operations. Stop for review.
```

### F12/F21 · expanded messaging · C1

```text
IIUC Connect | C:\dev\iiuc-connect | F12/F21 only | expanded messaging · C1
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Planning only. Read Future capabilities, the F12/F21 requirement in docs/plan/product-audit/FINAL-PRD.md and current behavior.
Keep confirmed rooms distinct from permissioned direct threads. Add mute/leave, reply context, safe file preview and unavailable attachment state in separate passes. On phone open one thread at a time. FX0 except Send.
Evidence required — Reconnect preserves order and unread counts. Revoked viewers cannot fetch prior files. Attachment size, type, failure and access tests precede enabling upload.
Return a short gap analysis, UI states, dependencies, approval needs, smallest safe implementation steps and tests. Do not edit files, enable features, contact users, delegate or run live operations. Stop for review.
```

### F13 · notice lifecycle · C2

```text
IIUC Connect | C:\dev\iiuc-connect | F13 only | notice lifecycle · C2
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Planning only. Read Future capabilities, the F13 requirement in docs/plan/product-audit/FINAL-PRD.md and current behavior.
Author-only edit and withdrawal, show source, corrected time and expiry. Confirm withdrawal with notice title. FX7.
Evidence required — Publisher grant loss takes effect immediately. Expired notices cannot impersonate active ones.
Return a short gap analysis, UI states, dependencies, approval needs, smallest safe implementation steps and tests. Do not edit files, enable features, contact users, delegate or run live operations. Stop for review.
```

### F14 · optional delivery · C3

```text
IIUC Connect | C:\dev\iiuc-connect | F14 only | optional delivery · C3
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Planning only. Read Future capabilities, the F14 requirement in docs/plan/product-audit/FINAL-PRD.md and current behavior.
In-app history first. Device, digest and email choices appear only for supported channels. Show permission and retry in place. FX7.
Evidence required — Opt-out and duplicate delivery checked per channel.
Return a short gap analysis, UI states, dependencies, approval needs, smallest safe implementation steps and tests. Do not edit files, enable features, contact users, delegate or run live operations. Stop for review.
```

### F15 · operational health · O1

```text
IIUC Connect | C:\dev\iiuc-connect | F15 only | operational health · O1
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Planning only. Read Future capabilities, the F15 requirement in docs/plan/product-audit/FINAL-PRD.md and current behavior.
Only measured queue age, cleanup failures, consumption and mentoring capacity. Link each actionable warning to a real queue. Mobile uses rows, no charts without a decision. FX0.
Evidence required — Unknown values remain unknown. Failed cleanup has an accountable next step.
Return a short gap analysis, UI states, dependencies, approval needs, smallest safe implementation steps and tests. Do not edit files, enable features, contact users, delegate or run live operations. Stop for review.
```

### F19 · wider opportunities · J1/E1

```text
IIUC Connect | C:\dev\iiuc-connect | F19 only | wider opportunities · J1/E1
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Planning only. Read Future capabilities, the F19 requirement in docs/plan/product-audit/FINAL-PRD.md and current behavior.
Type, source, eligibility, closing or review date, requirements and one accurate action. Scholarships, higher study, research and contests link to attributed sources. Projects collect voluntary interest and owner response. FX2.
Evidence required — External application is labeled external. Closed opportunities stay closed. No false application receipt.
Return a short gap analysis, UI states, dependencies, approval needs, smallest safe implementation steps and tests. Do not edit files, enable features, contact users, delegate or run live operations. Stop for review.
```

### F22 · career plan · M1/M5

```text
IIUC Connect | C:\dev\iiuc-connect | F22 only | career plan · M1/M5
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Planning only. Read Future capabilities, the F22 requirement in docs/plan/product-audit/FINAL-PRD.md and current behavior.
Shared destination when supported. Reuse known facts, ask only for missing constraints, compare alternatives and edit milestone order. Stack paths on phone. FX7 save.
Evidence required — Manual plan works without generation. Impossible deadline gets a warning. No unsupported career claim.
Return a short gap analysis, UI states, dependencies, approval needs, smallest safe implementation steps and tests. Do not edit files, enable features, contact users, delegate or run live operations. Stop for review.
```

### F23 · saved work · personal area

```text
IIUC Connect | C:\dev\iiuc-connect | F23 only | saved work · personal area
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Planning only. Read Future capabilities, the F23 requirement in docs/plan/product-audit/FINAL-PRD.md and current behavior.
Store a private reference to the item and personal progress. On open check access again. Mark vanished resources unavailable. FX7 after durable confirmation.
Evidence required — Reopen on another device. Expired source keeps personal progress without a private content copy. No local-only bookmark presented as synced.
Return a short gap analysis, UI states, dependencies, approval needs, smallest safe implementation steps and tests. Do not edit files, enable features, contact users, delegate or run live operations. Stop for review.
```

### F18 · optional study

```text
IIUC Connect | C:\dev\iiuc-connect | F18 only | optional study
Read AGENTS.md, CLAUDE.md, the required trackers and docs/plan/Page_Design_Plan.md (Working agreement, Source map, Motion, assigned section and Verification). Check Git status and the live diff. Preserve all prior edits.
Planning only. Read Future capabilities, the F18 requirement in docs/plan/product-audit/FINAL-PRD.md and current behavior.
No ordinary member navigation. Require separate approval, named staffing and consent before participant-facing design.
Evidence required — Product still works when no study runs.
Return a short gap analysis, UI states, dependencies, approval needs, smallest safe implementation steps and tests. Do not edit files, enable features, contact users, delegate or run live operations. Stop for review.
```
