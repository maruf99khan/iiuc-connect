# Feature audit, 14 December 2026 (task C3h, D-083)

Branch `audit-fixes`, cut from `origin/main` `343d62b`.

**Released the same day** on the owner's yes: all 21 browser jobs passed at `16e78bc` (run 49249476585), merge `948adc6`, CI and Vercel deploy succeeded, and a signed-out visit to `/announcements` on the live site goes to sign-in. The "not run" notes below describe the audit before that.

## What was looked at

Server actions, the signed-in pages in source, the database rules for requests, jobs, announcements and alerts, the three scheduled Edge Functions, the hosted database's scheduled jobs and advisors, and the signed-out redirect in a browser.

## What was not

No signed-in screen was opened in a browser. No `e2e` script and no pgTAP file was run (no database change). No phone, no person, no email (the Gmail secrets are not set). The `reviewer` and `qa` agents were not run (no change to sign-in or permissions).

## Faults

| Level | Fault | State |
|---|---|---|
| Critical | None found | |
| High | Announcements had no link on a phone: the tab bar has no place for it and Explore is shown only on wide screens | Fixed: a card on Home. `e2e/announcements.py` extended, not run |
| Medium | Cancelling a request that had run out or been answered said "Cancelled." while no row changed. Shown with a rolled-back update on the hosted database (0 rows, no error) | Fixed |
| Low | The delete-account page did not say that written help goes too | Fixed |
| Low | Notices for help, reports and some others carry a calendar icon; the notifications page's description leaves out help and chat | Open |
| Low | Help and FAQ say nothing about announcements or phone alerts | Open |
| Low | "member list" is still used in two places for the page now called Network | Open |
| Low | If allowing or removing an announcement poster fails, the page stays as it was with no message | Open |
| Low | Announcements and jobs lists stop at 50 | Open |

## Every feature

| Feature | State | Finding | Decision |
|---|---|---|---|
| Sign-up, sign-in, confirmation, reset | Complete | Checked at the server; redirects limited to this site | Keep |
| Verification, groups, student to graduate | Complete | Admin decides; only the directory confirms a section | Keep |
| Student directory import (admin) | Complete | Adds and corrects, never removes | Keep |
| Profile and privacy | Complete | Two choices, enforced by the database. An unused `avatar_path` column | Keep |
| Delete account | Complete | Password checked in the database; one line missing from the text | Improve (done) |
| Network search | Complete | Falls back to words when meaning search fails | Keep |
| Home and "Waiting for you" | Complete | No way to Announcements on a phone | Improve (done) |
| Mentoring: times, requests, sessions, feedback | Complete | False "Cancelled." | Improve (done) |
| Written help | Complete | Off until a graduate switches it on. No graduate on the live site is known to have | Keep |
| Jobs: post, apply, CV, closing, take-down | Complete | List stops at 50 | Keep |
| Events and workshops | Complete | Approval, seats and waiting list | Keep |
| Group chat | Complete | Membership from verified groups | Keep |
| Announcements | Complete | Phone link missing | Improve (done) |
| In-app notifications | Complete | Icons and description | Improve (open, Low) |
| Email notifications | Partial | Built; nothing is sent until `GMAIL_USER` and `GMAIL_APP_PASSWORD` are set (O1) | Complete (owner) |
| Phone alerts | Partial | One test reached a computer; no phone tried (E7) | Complete (owner) |
| Reports and moderation, suspension | Complete | An admin never sees reports about themselves | Keep |
| Admin overview and record | Complete | Read only | Keep |
| Public pages | Complete | Help says nothing about two new features | Improve (open, Low) |
| Nightly deletion of files and notices | Complete | Jobs run without failure | Keep |

Nothing was marked Simplify, Redesign or Remove.

## Checks

- `npm run lint`: 0 errors, 1 warning that was there before (`thesis/research_notes/experiments/supplement.mjs`).
- `npm run typecheck`: passed.
- `npm test`: 39 files, 502 tests passed.
- A normal cancel still works: on the hosted database, in a transaction that was not saved, a mentee cancelling a pending request got 1 row back. No browser script cancels a request.
- Scheduled jobs on the hosted database: all 15 have runs, 0 failed. `private.purge_state.last_ok` 13 December 20:30 UTC.
- Security advisors: the notices are intended (private tables without policies, functions for signed-in members), except leaked-password protection, which is off (a dashboard setting).

## Still with the owner

O1 mail secrets, O2 supervisor, O3 talks, O5 site address settings, O7 contact address, E7 alerts on a phone, leaked-password protection, C3c motion, and the two tests with people (T1.3, C5), which are the largest gap for the report.
