# Who may ask a graduate

Design, 13 December 2026, revised the same day. **Dropped by the owner on 13 December (D-088, originally numbered D-080 on `plan/minhaz-features`): mentoring and written help stay shared. Never built; kept as a record.**

## Goal

A graduate chooses who may ask them for mentoring or written help: **same gender only** or **everyone**. The university does not allow free mixing, so the database holds the choice, not only the screens.

## What happens

- One choice covers both mentoring and written help. It sits on the Mentoring page, inside both forms. Saving either form needs a choice, with nothing picked in advance.
- A graduate who has not saved a choice stays as today: everyone.
- With "same gender only", a member of the other gender sees what they see when the graduate is off: no "Ask for help" box, and "not taking requests right now" for sessions. No message mentions gender.
- A change applies to new requests. Requests already sent and sessions already booked stay.

## Where gender comes from

Only the directory-confirmed section (`member_sections`), the same source that section events and chat use (D-060). A section written on a claim is not enough. Members never set it for this.

A member gets a record only if their student ID is in the directory. **The official directory has not arrived** (O6), and graduates need not even give a section. So some or many members will have no gender on record. A graduate without one cannot choose "same gender only", and the form says to ask an admin. An asker without one is refused by a "same gender only" graduate. Task E3 decides how they get one.

## Database (one migration, `who_may_ask`)

- Table `contact_rules`: `id` (the graduate), `same_gender_only boolean not null`. Only its owner can read or write it, so the choice does not show on profiles. A verified graduate only, and not while suspended.
- `private.gender_of(member)` and `private.may_ask(student, graduate)`. Unknown gender on either side means no, when the graduate chose same gender only.
- `public.can_ask(graduate)`: yes or no for the signed-in member, for the screens.
- `public.can_choose_same_gender()`: whether the graduate has a gender on record. Saving "same gender only" without one is refused.
- `may_ask` is enforced in: the new session request, the new written request, `help_state`, and a graduate suggesting another graduate to a student.

## Screens

- Both mentoring forms: two radio buttons.
- Member page: ask `can_ask` and treat "no" as the graduate being off.
- "Suggest another graduate" list: leave out those the student may not ask.
- Privacy page and help answers: one line each.

## Errors

A request refused by the database shows the same words as "this graduate is not taking requests". A failed `can_ask` hides the forms and is logged.

## Tests

- pgTAP: man to woman and woman to man refused under "same gender only", same gender allowed, no record refused, "everyone" and no choice allowed, suggestion refused, earlier requests still answerable, nobody else can read the rule.
- `e2e`: the written-help script gets one refused and one allowed case.
- Security advisors after the migration.

## Limits

- Someone comparing screens with a friend could work out a graduate's gender.
- Home and Network may still mark such a graduate as mentoring. The member page is where the rule applies.
- Job posts and applications are not covered.
- Until the directory is complete, "same gender only" also refuses askers of the same gender who have no record.

## Not included

Chat and announcements (their own tasks), and a way to add a missing gender (E3).
