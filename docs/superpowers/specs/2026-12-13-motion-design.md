# One motion language (13 motions), refinement only

2026-12-13 · branch `motion-refine`, cut from `origin/main` (3482b41). Same design, features and copy.
Group chat lives on the unreleased `sprint-chat`, so chat screens are not covered here.

## Shared parts, used everywhere

- Tokens in `app/globals.css`: press (100 ms), state (300 ms, the D-049 pace), exit (200 ms), layout (350 ms), `--ease-out`, one spring curve.
- Primitives: CSS classes plus `components/motion/`. No motion library (D-038). Page and list
  moves are CSS and the Web Animations API (`components/motion/flow.tsx`), not React's
  `<ViewTransition>`: member data arrives after the navigation, so it would not pair card and page.
- Only transform and opacity move. Nothing new loops.

## The 13

| # | Motion | Applies to | Does not apply to, and why |
|---|---|---|---|
| 1 | Button press | Every button and button-like link: `.button`, filter pills, segmented choices, tab bar, header icons | Text links and whole cards: a large surface that shrinks reads as a glitch (D-038) |
| 2 | Tab indicator | Top nav pill (exists), phone tab bar (one sliding line), segmented filters | Explore menu: a list, not tabs |
| 3 | Number counter | Home counts, admin overview tiles, profile "x of y", event seats. Counts from the old number to the new | Dates, page numbers, characters-left (it follows typing) |
| 4 | Expanding cards | Job, event and member card grows into its page title; `<details>` already grows in place | Admin queues and forms: nothing opens elsewhere |
| 5 | Magnetic buttons | Large buttons (`.button-lg`), which today are the two landing hero buttons; mouse only, a few pixels (owner, 13 Dec; narrows D-038) | Small and secondary buttons, touch, keyboard: nothing to lean toward |
| 6 | Spotlight | Already on interactive cards (mouse only); add to any clickable card that lacks it | Forms, reading pages, plain panels: nothing to point at |
| 7 | Icon morph | Every disclosure chevron turns; success tick draws | Other icons never change meaning |
| 8 | Expanding buttons | Header icons (notifications, profile): label appears under the icon on hover or focus, pushing nothing | Touch: no hover, names stay for screen readers. Tab bar is labelled, and Sign out already shows its words from tablet up |
| 9 | Slide direction | Next/Previous pages, card to detail (from the right), back links (from the left) | Browser back: Next.js gives it no direction. Top-level nav: no order between sections |
| 10 | Animated sorting | Directory, jobs, events and notification rows move when the list changes | No list can be re-sorted by hand; no sort control is added |
| 11 | Drag and drop | Nothing: no list is reorderable. `FileDrop` is an upload target | Left out by the owner, 13 Dec |
| 12 | Interruptible | All of the above: transitions, not fixed keyframes; page stays clickable during a view transition; the counter retargets | |
| 13 | Animated undo | Deleted notification and removed time window are shown leaving | "Coming back" needs undo, which does not exist: left out by the owner, 13 Dec |

## Access

Keyboard: every hover effect has a `:focus-visible` twin. Touch: spotlight, magnetic and hover labels are off.
Reduced motion: not honoured, D-043 stands (owner, 13 Dec).
