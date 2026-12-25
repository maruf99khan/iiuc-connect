# IIUC Connect · Free component catalogue

19 December 2026 · Planning proposal D-095 · [Product requirements](FINAL-PRD.md) · [Sourcing brief](IMPLEMENTATION-ROADMAP.md#next-session--component-and-motion-sourcing)

**Start with the directory.** Someone looking for a mentor should be able to narrow a long list of skills on a phone, see why a member matched and return from their profile without losing the search. Three reusable controls cover that journey. Keep the existing search, member cards and navigation.

## Five previews to review first

| Open the demo | Try this | Recommendation |
|---|---|---|
| 1. [Combobox](https://ui.shadcn.com/docs/components/base/combobox) | Type part of a skill, choose with arrows and Enter, then clear it. Look at the multiple-selection example. | **Adapt** for long filter lists. Leave free-form intent in the search box. |
| 2. [Sheet](https://ui.shadcn.com/docs/components/base/sheet) | Open the side panel. Picture the same filters below a short phone header with Apply and Reset within reach. | **Adapt** for mobile only. Keep the desktop panel visible. |
| 3. [Collapsible](https://ui.shadcn.com/docs/components/base/collapsible) | Expand a detail without leaving the list. | **Adapt** for “Why this match?” Show a specific published skill or open offer. Keep availability visible when collapsed. |
| 4. [Command](https://coss.com/ui/docs/components/command) | Search, arrow through groups, dismiss, check where focus returns. | **Borrow the interaction** for the existing palette. Preserve navigation and permission checks. |
| 5. [Animated Beam](https://magicui.design/docs/components/animated-beam) | Watch how a line connects two fixed elements. Imagine one path from a student through a shared topic to a mentor. | **Optional landing reference** for How it works. Prefer a single locally drawn path. Keep the globe as the main visual. |

These are public examples for visual review. No demo code, paid assets, templates or packages were imported. The preview pages and linked source were reviewed as documents. Interaction, bundle size and compatibility still need a separate prototype.

## Page catalogue

Each route below corresponds to a page in the working tree. Brackets stand for dynamic route segments. **Keep** uses local work, **adapt** proposes a specific pattern and **defer** avoids a new dependency until there is evidence of need. The last table separates future PRD capabilities from existing routes.

### Public and account

| Pages | Keep and adapt | Test before adoption |
|---|---|---|
| `/` · F01 | Keep GlobeHero, AudienceSpotlight, HowItWorksStage and TrustStack3D. Compare the beam above with a static line. Preserve the current logo, forest backgrounds and three stacked scenes. | All content readable in document order. Touch, keyboard and reduced motion must work without dragging or forced scroll. |
| `/about`, `/help`, `/privacy`, `/rules` · F01 | Keep the public shell, readable headings, FAQ and direct help links. Use [Collapsible](https://ui.shadcn.com/docs/components/base/collapsible) only for secondary answers. | Keep contact, deadlines and essential policy text visible. Check heading navigation and text zoom. |
| `/sign-in`, `/sign-up`, `/forgot-password`, `/reset-password` · F01 | Adapt [Field](https://ui.shadcn.com/docs/components/base/field) spacing, labels and error associations around existing inputs. Preserve native submission, password managers and recovery links. | Check autofill, paste, invalid input, expired links and safe retry with a visible error summary. |
| `/verify` · F02 | Field plus local Alert and Badge. Show submitted, correction needed and appeal states in text. | A pending review has no known percentage. Read the status aloud and put the next action beside it. |

### Home, discovery and relationships

| Pages | Keep and adapt | Test before adoption |
|---|---|---|
| Shared shell · F04, F10, F14 | Keep the shell, dock, skip link and command data. Pair [Dialog](https://ui.shadcn.com/docs/components/base/dialog) with [Base UI Combobox](https://base-ui.com/react/components/combobox) if the palette needs focus or active-option repair. Use ordinary links for destinations. | Five primary mobile destinations, visible access to career tools and a tappable search trigger. Escape closes the popup before the dialog. Return focus to the launcher. |
| `/dashboard` · F10 | Keep PageHeader, Skeleton and Alert. Put the nearest actionable deadline first. Compare a stable list with the existing pausable events/jobs carousel. [Tabs](https://ui.shadcn.com/docs/components/base/tabs) fit only same-page panels. | No rotating priority task. Show unavailable counts as unknown with retry. Retain the carousel only if finding the next deadline is as easy as with a list. |
| `/directory` · F04, F17 | Use previews 1–3 with the existing SearchForm, FilterPanel, MovingList and pagination. Keep filters in the URL. Long lists get search, short lists get native controls. | Preserve Bangla, English and Banglish text during composition. Distinguish no matches from enhanced search unavailable. Restore query, position and focus on Back. |
| `/members/[id]`, `/profile` · F03, F20 | Keep Avatar, Badge and profile sections. Adapt Field for editing and Collapsible for evidence. Separate verified identity, self-reported skills and linked evidence. | No hover-only proof. Show one pending contact state across Connect and Message. Recheck access before revealing details. |
| `/members/[id]/ask`, `/sessions/help/[id]` · F07, F08 | Keep a focused form or thread. Use [Input Group](https://ui.shadcn.com/docs/components/base/input-group) as a layout reference for the question, optional link and send action. | Read recipient, topic and reply window before send. Keep drafts on error. Repeated taps must submit once. |
| `/sessions` · F08, F09 | Use a dated list with [Radio Group](https://ui.shadcn.com/docs/components/base/radio-group) for actual free times. Keep Dhaka time and the existing weekly availability editor. Defer [Calendar](https://ui.shadcn.com/docs/components/base/calendar). | Check a lost slot, no slots, keyboard selection and both mentorship formats sharing capacity. A calendar earns its cost only if dense schedules become hard to scan. |

### Messaging, opportunities and operations

| Pages | Keep and adapt | Test before adoption |
|---|---|---|
| `/chat` · F12, F21 | Preserve local history, Bubble and Composer as evaluation targets. Use [Dropdown Menu](https://ui.shadcn.com/docs/components/base/dropdown-menu) for message actions and Input Group for composer spacing. Defer virtualization until long-history traces justify it. | Keep the reading anchor on prepend and unread position on reconnect. Announce a failed send once, offer retry, preserve IME entry and keep actions reachable without hover. Resolve the Git conflict separately first. |
| `/announcements`, `/notifications` · F13, F14 | Keep badge, links and list. Use Tabs only for local panels. Use real URLs for shareable filters. Show official source, expiry and unread status as text. | Filter before limiting. Handle a removed destination gracefully. No animation replay across the full list. |
| `/events`, `/events/[id]`, `/events/new` · F06 | Reuse browse controls, Field and status labels. Show date, eligibility and seat state before registration. | Last-seat change updates the action and announces the result. Wait-list position must be real. |
| `/jobs`, `/jobs/[id]`, `/jobs/new` · F11, F19 | Reuse the same browsing and form patterns. Keep application deadline, source and closed state visible. Use a native file input with Field for a CV. | Expired access, rejected file, retry and withdrawal. No fake progress or hidden deadline. |
| `/report/[kind]/[id]`, `/profile/delete` · F16 | Field for evidence preview and consequences. Reserve [Alert Dialog](https://ui.shadcn.com/docs/components/base/alert-dialog) for a final irreversible action. | Focus the safe choice, label the exact action, allow cancel and return focus. Avoid duplicate confirmation on a dedicated page. |
| `/admin`, `/admin/audit`, `/admin/directory`, `/admin/events`, `/admin/reports`, `/admin/suspended`, `/admin/verifications` · F15, F16 | Keep record and decision forms pending route reconciliation. Use [Table](https://ui.shadcn.com/docs/components/base/table) as a reference for captions and headers, with labeled stacked records on small screens. | Preserve actor, reason, outcome and queue position. No animated reordering under the operator. Check restricted access and focus after a decision. |

### Planned capabilities without a new route assumption

| PRD scope | Reusable pattern | Avoid |
|---|---|---|
| Professional posts and saved work · F05, F23 | Local cards, one reply level, source link, menu and inline save state. Preserve personal progress when a source expires. | Infinite autoplay feeds and private copies of expired content. |
| Other opportunities · F19 | Use the jobs/events listing structure with a clear source, eligibility and appropriate internal or external action. | Making every opportunity look like a job application. |
| Career planning · F22 | Labeled comparison rows, [Checkbox](https://ui.shadcn.com/docs/components/base/checkbox) milestones and [Progress](https://ui.shadcn.com/docs/components/base/progress) with completed and total counts. Keep manual editing available. | Invented match percentages, generated completion estimates and color-only comparisons. |
| Optional study · F18 | No component needed for this pass. Keep study authorization and staffing separate. | Implying that a staffed clinic is available. |

## Source and license sheet

Checked 19 December 2026. Dates apply to every entry. Source links track upstream versions. Pin the exact file revision, check its notices and transitive dependencies, and keep applicable copyright and permission notices with any copied or substantially adapted MIT code. MIT allows adaptation and redistribution under those conditions. No paid tier is needed for the recommended patterns.

### Existing application

- [Package manifest](../../../package.json) and [registry settings](../../../components.json) specify Next 16.4.6, React 19.3, Tailwind 4, shadcn Base Nova, Base UI, Lucide, CVA (class-variance-authority) and tw-animate-css. Motion is absent from direct dependencies. A package declaration alone does not establish runtime use.
- [Local controls](../../../components/ui) already cover buttons, cards, feedback, icons, avatars, badges, browse and pagination. Avoid generator overwrites. [Registry class helper](../../../lib/utils.ts) and [local class helper](../../../lib/ui/cn.ts) differ. Adapt imports and verify disabled, focus and error styles.
- [Root layout](../../../app/layout.tsx) declares Geist and Plus Jakarta Sans with Latin subsets. Check Bangla fallback, line height and wrapping on real devices before changing fonts. [Forest tokens](../../../app/globals.css) include surface, ink, brand, border, muted, danger and warn. Map examples to these roles, including popup surfaces and focus rings. Check both dark and proposed light palettes. Avoid carrying over demo colors.
- [Landing assets](../../../assets/iiuc-connect-asset-manifest.md), [landing components](../../../components/landing), [shell](../../../components/shell) and [motion utilities](../../../components/motion) are the comparison baseline. The globe already observes visibility. Local code covers reveals, tilt, pointer glow, counts, transitions, moving rows and the sliding indicator. Verify actual behavior after reconciliation.

### Controls with source attached

The 14 examples below come from [shadcn/ui, maintained by shadcn and contributors](https://github.com/shadcn-ui/ui/blob/main/LICENSE.md) and use the [Base UI family, maintained by MUI](https://github.com/mui/base-ui/blob/master/LICENSE). Both are MIT. [Next.js setup](https://ui.shadcn.com/docs/installation/next) and [Base UI guidance](https://base-ui.com/react/overview/quick-start) support this approach. Source links show the upstream templates, including registry-only imports. They are not drop-in files.

All 14 source templates declare a client boundary. Keep data, authorization and page structure on the server. Isolate interactive controls and pass only allowed serializable data. Field and Table can serve as markup references without their client wrappers. Dependencies below assume React and the existing class helper. Reconcile Button, icons and other nested controls with local equivalents. Exact Next 16.4.6 builds are untested.

Cost estimates pair **incremental browser work / adaptation and maintenance risk**. Low indicates simple markup or state, medium involves positioning, focus, list size or coupled controls, higher adds a separate feature dependency. These are judgments for prioritization.

| Preview and source | Main dependencies | Cost / risk | Adaptation and acceptance check |
|---|---|---|---|
| [Combobox](https://ui.shadcn.com/docs/components/base/combobox) · [source](https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/v4/registry/bases/base/ui/combobox.tsx) | Base UI, Button, Input Group, icon | Medium / medium | Bound the options, name Clear, announce results and test portals inside Sheet. |
| [Sheet](https://ui.shadcn.com/docs/components/base/sheet) · [source](https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/v4/registry/bases/base/ui/sheet.tsx) | Base UI Dialog, Button, icon | Medium / medium | Constrain focus, keep a visible close button and check the on-screen keyboard. |
| [Dialog](https://ui.shadcn.com/docs/components/base/dialog) · [source](https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/v4/registry/bases/base/ui/dialog.tsx) | Base UI Dialog, Button, icon | Medium / medium | Name the dialog and restore focus. Keep search results inside its focus boundary. |
| [Field](https://ui.shadcn.com/docs/components/base/field) · [source](https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/v4/registry/bases/base/ui/field.tsx) | React, CVA, Label, Separator | Low / low | Reuse label and error markup in server forms. The supplied wrapper uses a hook. |
| [Alert Dialog](https://ui.shadcn.com/docs/components/base/alert-dialog) · [source](https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/v4/registry/bases/base/ui/alert-dialog.tsx) | Base UI Alert Dialog, Button | Low / medium | Avoid nested overlays and accidental confirmation on Enter. |
| [Tabs](https://ui.shadcn.com/docs/components/base/tabs) · [source](https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/v4/registry/bases/base/ui/tabs.tsx) | Base UI Tabs, CVA | Low / low | Check arrow keys, focus and selected panel. Keep route navigation as links. |
| [Progress](https://ui.shadcn.com/docs/components/base/progress) · [source](https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/v4/registry/bases/base/ui/progress.tsx) | Base UI Progress | Low / low | Use a visible value and label. Use plain status text when duration is unknown. |
| [Table](https://ui.shadcn.com/docs/components/base/table) · [source](https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/v4/registry/bases/base/ui/table.tsx) | React, class helper | Low / low | Copy the semantic pattern into a server table. The example declares a client boundary. |
| [Input Group](https://ui.shadcn.com/docs/components/base/input-group) · [source](https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/v4/registry/bases/base/ui/input-group.tsx) | React, CVA, Button, Input, Textarea | Low / medium | Preserve form names, explicit send button, visible label and composition handling. |
| [Dropdown Menu](https://ui.shadcn.com/docs/components/base/dropdown-menu) · [source](https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/v4/registry/bases/base/ui/dropdown-menu.tsx) | Base UI Menu, icons | Medium / medium | Avoid one mounted popup per message. Return focus to the correct message or next available row. |
| [Calendar](https://ui.shadcn.com/docs/components/base/calendar) · [source](https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/v4/registry/bases/base/ui/calendar.tsx) | React DayPicker, Button variants, icons | Higher / high | Deferred. Locale, date boundaries, keyboard grid and hydration add work. [DayPicker is MIT](https://github.com/gpbl/react-day-picker). |
| [Collapsible](https://ui.shadcn.com/docs/components/base/collapsible) · [source](https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/v4/registry/bases/base/ui/collapsible.tsx) | Base UI Collapsible | Low / low | Name each disclosure with its subject. Keep essential facts outside the toggle. |
| [Checkbox](https://ui.shadcn.com/docs/components/base/checkbox) · [source](https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/v4/registry/bases/base/ui/checkbox.tsx) | Base UI Checkbox, icon | Low / low | Whole label toggles on tap. Expose checked state and rollback after save failure. |
| [Radio Group](https://ui.shadcn.com/docs/components/base/radio-group) · [source](https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/v4/registry/bases/base/ui/radio-group.tsx) | Base UI Radio and Radio Group | Low / low | Label each group by day, use generous tap targets and announce unavailable selections. |

### Other candidates

All interactive examples here would run in a client component. Keep them off unrelated routes. Exact Next.js compatibility remains untested. Each comparison includes the additional work it would bring.

| Source and maintainer | Free terms and dependencies | Decision and trade-off |
|---|---|---|
| [Command palette on 21st.dev](https://21st.dev/%40coss.com/components/coss-p-command-1) by [coss](https://coss.com/ui/docs/components/command) | Listing says MIT. [Upstream licensing](https://raw.githubusercontent.com/cosscom/coss/main/LICENSING.md) names MIT directories within an AGPL repository. Dialog, Autocomplete, input, scroll area, keyboard hints, spinner and button. | **Reference only.** Medium cost and higher maintenance if copied wholesale. Use the grouped search interaction with the current shell. Verify the exact file scope before any reuse. |
| [Animated Background](https://motion-primitives.com/docs/animated-background) by ibelick · [source](https://github.com/ibelick/motion-primitives/blob/main/components/core/animated-background.tsx) | [MIT](https://github.com/ibelick/motion-primitives/blob/main/LICENCE.md). React, Motion and class helper. | **Keep local useSlider.** Medium cost for a duplicate effect. Its click and pointer handlers alone do not supply tab semantics. Use a static selected state for reduced motion. |
| [Base UI Tabs](https://animate-ui.com/docs/primitives/base-ui/tabs) by Animate UI, Elliot Sutton | [MIT with Commons Clause](https://github.com/imskyleen/animate-ui/blob/main/LICENSE.md). Retain notices. Original components cannot be sold or redistributed as such. Adds @animate-ui/react and Motion. | **Pass.** Higher cost and maintenance than existing tabs. Preserve keyboard navigation, touch and focus with [Base UI Tabs](https://base-ui.com/react/components/tabs) if needed. |
| [Layout animations](https://motion.dev/docs/react-layout-animations) and [AnimatePresence](https://motion.dev/docs/react-animate-presence) by Motion | [MIT](https://github.com/motiondivision/motion/blob/main/LICENSE.md). One potential engine, motion/react. [Next.js integration](https://motion.dev/docs/react-installation) and [reduced motion](https://motion.dev/docs/react-accessibility). | **Reserve.** Medium to higher cost. Consider only for a demonstrated gap in interrupted layout transitions. Keep focus in logical order, skip movement on reduced motion and measure a route-local comparison first. |
| [Animated Beam](https://magicui.design/docs/components/animated-beam) by Magic UI · [registry source](https://magicui.design/r/animated-beam.json) | [MIT](https://github.com/magicuidesign/magicui/blob/main/LICENSE.md) for the public repository. React, Motion, SVG, ResizeObserver and class helper. | **Reference only.** Medium to higher cost for measurement and animation. Prefer a static forest-accent path with one optional reveal. Hide decorative SVG from assistive technology and keep text links usable. |
| [Spotlight Card](https://www.reactbits.dev/components/spotlight-card) by David Haz · [source](https://raw.githubusercontent.com/DavidHDev/react-bits/main/src/ts-tailwind/Components/SpotlightCard/SpotlightCard.tsx) | [MIT with Commons Clause](https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md). App use and changes allowed with notices. No selling, sublicensing or redistribution of the components themselves. React and pointer handling. | **Pass.** Low dependency cost, possible repeated painting. Existing spotlight and glow already serve this purpose. Use a visible focus outline and static border on touch. |
| [Card Stack](https://ui.aceternity.com/components/card-stack) by Aceternity UI · [registry source](https://ui.aceternity.com/registry/card-stack.json) | Public demo uses React, Motion and a timer. The [license page](https://ui.aceternity.com/licence) discusses Pro. Free component redistribution rights remain unconfirmed. | **Exclude from code reuse.** Timed changes compete with reading and duplicate the local stack. Keep manual controls and a static sequence. |

## Motion budget and acceptance plan

**Proposed baseline** · Zero additional animation packages and zero new global animation scripts. Reuse CSS and the Web Animations API. Use the existing 100 ms press, 200 ms exit, 300 ms state, 350 ms layout and 450 ms release tokens as upper targets for those actions. Never delay sending, navigation or focus for an animation. Avoid combining entrance and layout movement on the same element. No new continuous decorative loops. Stop offscreen work. Keep a static globe and readable sequence when motion is reduced.

| Later check | Pass condition |
|---|---|
| Mobile, tablet and desktop | At 375, 768 and 1280 CSS px plus intermediate widths, rotate, zoom text to 200%, use touch, mouse and keyboard. No clipped actions, horizontal page overflow or scroll traps. Check dark and light themes. |
| Assistive technology | Check WCAG 2.2 AA with automated scans and manual keyboard, screen reader, contrast and focus checks. Verify names, state changes, error recovery and portal dismissal. Repeat with reduced motion. |
| Real tasks | Find a member and return, send a question, choose a slot, reconnect a thread, follow a notice and resolve an admin record. Check empty, loading, stale, denied, retry and success states. Record browser console and hydration errors. |
| Performance | Compare route JS, hydration, long tasks and scrolling against local controls. Follow the PRD with five cold production runs per primary page and profile at 4× CPU slowdown. Median LCP ≤2.5 s on Slow 4G and ≤5.5 s on Slow 3G, CLS ≤0.1 each run and p75 INP ≤200 ms with sufficient interactions. Record device, network and sample count. |

**Review outcome** · D-096 records the selection of the [Version 2 directory study](../../evidence/2026-12-19_network-studio/README.md). See the [rollout proposal](V2-ROLLOUT.md) for page-level choices. [Sourcing notes](../../evidence/2026-12-19_component-sourcing.md) cover the earlier document review.
