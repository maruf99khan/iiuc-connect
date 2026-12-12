# Group chat: design on one page (task E2)

**Status: approved by Maruf on 13 December 2026, including the database change. The database part is built (task E3); the screens are not.** Decision D-080. Its value to students is a guess: they already have WhatsApp, and nobody has been asked.

## What it is
A place where classmates write to each other, with men and women apart. The database keeps them apart, not the screens.

## Who is in which group
| Group | Who reads and writes |
|---|---|
| My section, such as Batch 55, Section D (female) | Verified members whose confirmed section is that one |
| My batch, such as Batch 55, women | Verified members of the batch whose confirmed section has that letter, M or F |

- The confirmed section comes only from the official directory (D-060). Nobody joins, asks to join, or picks a gender.
- Without a confirmed section there is no chat. The page says why.
- If someone's section is corrected, they leave the old group and enter the new one at once. Loading a new directory is not enough: an admin has to apply the difference (D-060), and until then they stay where they were. What they wrote stays in the old group, where they can no longer delete it.
- A new member can read what was written before.
- Admins get nothing extra. An admin who has a section sees their own groups only.

## The flow
1. Home shows a card, **Chat**, with "New messages" when there are some. It is also under Explore and in "Your groups" on Profile. The phone's tab bar stays at five.
2. `/chat` opens on the section, with a switch to the batch. The top line says who can read here: "Only women of batch 55. Admins read a message only when someone reports it."
3. Newest at the bottom, 50 at a time, "Show earlier". Each message has the name, the time in Dhaka and the text.
4. Write and send. If sending fails, the text stays in the box with the reason.
5. On your own message: **Delete**, which removes it for everyone and for good. On others': **Report**.

## Rules, all held by the database
- Text only, 1 to 1,000 characters. A link that starts with https can be opened. No photos, files, editing, replies or reactions.
- At most 10 messages a minute and 200 a day for each member.
- A member whose profile is "Only me" can read but not write: nobody writes without a name (as D-078). If they hide later, their messages show "A member".
- The server sets the sender, the group and the time. None can be changed, so a message cannot move to another group.
- Messages are deleted after 180 days, about a semester.
- A suspended member neither reads nor writes. What they wrote stays, shown as "A member".
- Deleting an account deletes its messages.

## Reports
- The present report form, with a fourth kind: message. The report keeps a copy of the text, the sender's name and the group, so it survives if the sender deletes the message.
- The admin sees that one message, not the ones around it. The admin can be a man or a woman, and the form says so.
- The admin can remove it. The text itself is wiped from the message, not only hidden, and the group reads "Removed by an admin". The copy in the report stays. Suspending the member works as today.
- Reports are kept as today: 12 months after closing.
- The report page and the admin's list know three kinds today and are extended; a message has no page of its own to open.

## How new messages arrive
The open page asks the database directly for new ones every 10 seconds, under the same rules as everything else, and stops while it is in the background. It does not go through our server, so open pages cost nothing on Vercel. Live push (Supabase Realtime) would be faster, but needs a looser security header and a second way for data to reach the page that must be proven safe. It can be added later without changing the tables.

No email and no entry in Notifications for each message: the free email limit is 100 a day.

## Database change (needs the yes)
- `chat_messages`: sender, department, batch, section letter (empty for the batch group), M or F, text, time, and when an admin removed it (the text is then empty).
- A private list of when each member sent something in the last 24 hours, for the limits. Counting the messages instead would let people delete and send again.
- `chat_seen`: for each member, when they last opened each group. Only they can read it, and nobody is shown who has read what.
- One function, `private.in_chat`, decides who belongs. It asks the shared rule of D-060, `private.in_audience`, about the section or the batch, and for the batch adds one check: the same M or F. So there is still one rule for who is in a batch or a section. Reading, writing, reporting and "new messages" all ask it.
- The report kind `message`, in a small migration of its own that goes first, as with the earlier kinds. A function for an admin to remove a reported message, and a nightly deletion of old ones.
- No change to sections, mentoring or written help.

## Texts to change
Privacy page: what is stored, who reads it, for how long; that your name in a batch group tells classmates you are a man or a woman; and that whoever runs the database can technically read it, because messages are not encrypted end to end. Also the rules page and the help answers.

## Made-up data
Today the 16 confirmed students are spread over 13 sections of one or two people, so every chat would look empty. The design first said to regroup the seven made-up students of batch 55. That was wrong: three of the seven are real accounts, and a real person's section comes only from the official list. Proposed instead, for task E4 and not yet done: batch 53 gets a women's section of three (one student changes section), and the men's section E of batch 56 stays at its two. Nobody is added and no batch changes, so the search evaluation is not touched.

The browser test uses the three lasting test accounts (D-059) in the made-up batch 999, as the events test does: two in one section, one of the other gender, put back afterwards.

## Tests, written first
- Database: no reading or writing by the other gender, another section, another batch, someone without a section, unverified, suspended, a visitor, or an admin outside the group. Sender, group and time cannot be forged or changed. Limits, deletion of one's own only, moving after a directory correction, reports by members of the group only, removal, the 180 days.
- Browser at 375 px: two people of one section write and read; a person of the other gender does not see it; report and removal; no section, no messages yet, loading and failed sending.

## If time is short
The "New messages" marker with `chat_seen`, and the Home card, are cut first. The separation, reports and deletion are never cut. If the database part is not passing by 22 December, all of chat waits (D-080).

## Limits
- A wrong gender in the directory puts a person in the wrong group until an admin applies the correction, and lets them read up to 180 days of what that group wrote.
- Someone who lends their account, or copies messages out, cannot be stopped.
- Graduates have no chat until the directory includes them. None of 57 has a confirmed section today.

## Not included
One-to-one messages, groups people create, a list of members, graduates with students in one chat, search, "typing", who has read it.
