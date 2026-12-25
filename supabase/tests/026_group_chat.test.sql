-- =============================================================================
-- IIUC Connect - pgTAP tests for group chat (task E3, D-080)
-- Men and women apart, who reads and writes, what cannot be forged, limits,
-- reports, removal and deletion. One rolled-back transaction. People, batch 994:
-- 1 and 2 women of section D, 3 woman of section E, 4 man of section D,
-- 5 woman of section D in batch 993, 6 verified without a section, 7 not verified
-- but with a section row, 8 admin without a section, 9 woman of D seen by nobody,
-- 10 woman of D who is suspended, 11 admin and woman of D, 12 woman of D (limits),
-- 13 graduate and woman of D.
-- =============================================================================
begin;

create extension if not exists pgtap with schema extensions;

create temp table _tap_out (seq serial primary key, line text not null);
grant all on _tap_out to public;
grant all on sequence _tap_out_seq_seq to public;

insert into _tap_out (line) select extensions.plan(89);

create function pg_temp.person(n int) returns uuid language sql as $$
  select ('a1300000-0000-4000-8000-0000000000' || lpad(n::text, 2, '0'))::uuid;
$$;
create function pg_temp.act(n int) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', pg_temp.person(n), 'role', 'authenticated')::text, true);
$$;
create function pg_temp.nobody() returns void language sql as $$
  select set_config('request.jwt.claims', '', true);
$$;
-- A message by its text, with the owner's rights.
create function pg_temp.msg(b text) returns public.chat_messages language sql security definer as $$
  select m.* from public.chat_messages m where m.body = b and m.sender_id::text like 'a1300000-%';
$$;
create function pg_temp.by_id(i uuid) returns public.chat_messages language sql security definer as $$
  select m.* from public.chat_messages m where m.id = i;
$$;
create function pg_temp.report_of(i uuid) returns public.reports language sql security definer as $$
  select r.* from public.reports r where r.kind::text = 'message' and r.target_id = i order by r.created_at limit 1;
$$;
-- What the caller reads of this file's messages.
create function pg_temp.reads() returns text language sql as $$
  select coalesce(string_agg(m.body, ' | ' order by m.body), 'nothing')
    from public.chat_messages m where m.batch in ('993', '994') and m.body like 'Chatcheck%';
$$;

insert into auth.users (id, instance_id, aud, role, email, email_confirmed_at)
select pg_temp.person(n), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
       'chat' || n || '@demo.invalid', now()
  from generate_series(1, 13) n;
update public.profiles set full_name = 'Chatcheck Person ' || right(id::text, 2), department = 'CSE', batch = '994',
       visibility = 'iiuc_community', affiliation = 'student'
 where id::text like 'a1300000-%';
update public.profiles set batch = '993' where id = pg_temp.person(5);
update public.profiles set visibility = 'private' where id = pg_temp.person(9);
update public.profiles set role = 'admin' where id in (pg_temp.person(8), pg_temp.person(11));
update public.profiles set affiliation = 'alumni', full_name = E'Chatcheck\nPerson 13' where id = pg_temp.person(13);
select private.transition_verification(pg_temp.person(n), 'affiliation_pending', null, 'test', null)
  from unnest(array[1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13]) n;
select private.transition_verification(pg_temp.person(n),
       case when n = 13 then 'verified_alumni' else 'verified_student' end::public.verification_status, null, 'test', null)
  from unnest(array[1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13]) n;
insert into public.member_sections (user_id, section_letter, section_gender)
select pg_temp.person(n), case when n = 3 then 'E' else 'D' end, case when n = 4 then 'M' else 'F' end
  from unnest(array[1, 2, 3, 4, 5, 7, 9, 10, 11, 12, 13]) n;

-- 1. Writing -------------------------------------------------------------------
set local role authenticated;
select pg_temp.act(1);
insert into _tap_out (line) select extensions.lives_ok(
  $$ select public.send_chat_message('section', 'Chatcheck women D') $$, 'a member writes to their section');
insert into _tap_out (line) select extensions.lives_ok(
  $$ select public.send_chat_message('batch', 'Chatcheck women 994') $$, 'and to the women of their batch');
insert into _tap_out (line) select extensions.is(
  (select concat_ws(' ', right(m.sender_id::text, 2), m.department, m.batch, coalesce(m.section_letter, '-'), m.section_gender)
     from pg_temp.msg('Chatcheck women D') m), '01 CSE 994 D F', 'the database sets the sender and the section');
insert into _tap_out (line) select extensions.is(
  (select concat_ws(' ', right(m.sender_id::text, 2), m.department, m.batch, coalesce(m.section_letter, '-'), m.section_gender)
     from pg_temp.msg('Chatcheck women 994') m), '01 CSE 994 - F', 'a batch message has no section and keeps the gender');
insert into _tap_out (line) select extensions.throws_ok(
  $$ select public.send_chat_message('community', 'Chatcheck to all') $$, '22023', null, 'there is no chat for everyone');
insert into _tap_out (line) select extensions.throws_ok(
  $$ select public.send_chat_message(null, 'Chatcheck to null') $$, '22023', null, 'nor for nothing in particular');
insert into _tap_out (line) select extensions.throws_ok(
  E'select public.send_chat_message(''section'', E'' \\n\\t '')', '22023', null, 'an empty message is refused, also one of spaces and new lines');
insert into _tap_out (line) select extensions.throws_ok(
  $$ select public.send_chat_message('section', U&'\00A0\200B\FEFF') $$, '22023', null, 'nor one of characters nobody can see');
insert into _tap_out (line) select extensions.throws_ok(
  $$ select public.send_chat_message('section', null) $$, '22023', null, 'and one that is not there');
insert into _tap_out (line) select extensions.throws_ok(
  $$ select public.send_chat_message('section', repeat('a', 1001)) $$, '22023', null, '1,001 characters are refused');
insert into _tap_out (line) select extensions.lives_ok(
  $$ select public.send_chat_message('section', repeat('a', 1000)) $$, '1,000 are not');

select pg_temp.act(4);
insert into _tap_out (line) select extensions.lives_ok(
  $$ select public.send_chat_message('section', 'Chatcheck men D') $$, 'a man writes to his section');
insert into _tap_out (line) select extensions.lives_ok(
  $$ select public.send_chat_message('batch', 'Chatcheck men 994') $$, 'and to the men of his batch');
select pg_temp.act(3);
select public.send_chat_message('section', 'Chatcheck women E');
select pg_temp.act(5);
select public.send_chat_message('section', 'Chatcheck women D 993');
select public.send_chat_message('batch', 'Chatcheck women 993');

select pg_temp.act(6);
insert into _tap_out (line) select extensions.throws_ok(
  $$ select public.send_chat_message('section', 'Chatcheck no section') $$, '42501', 'no confirmed section', 'no confirmed section, no writing to a section');
insert into _tap_out (line) select extensions.throws_ok(
  $$ select public.send_chat_message('batch', 'Chatcheck no section') $$, '42501', 'no confirmed section', 'nor to a batch');
select pg_temp.act(7);
insert into _tap_out (line) select extensions.throws_ok(
  $$ select public.send_chat_message('section', 'Chatcheck unverified') $$, '42501', 'not for you', 'someone not verified cannot write');
select pg_temp.act(8);
insert into _tap_out (line) select extensions.throws_ok(
  $$ select public.send_chat_message('batch', 'Chatcheck admin') $$, '42501', 'no confirmed section', 'an admin without a section cannot write');
select pg_temp.act(9);
insert into _tap_out (line) select extensions.throws_ok(
  $$ select public.send_chat_message('section', 'Chatcheck unnamed') $$, '55000', null, 'nobody writes without a name');
select pg_temp.act(13);
insert into _tap_out (line) select extensions.lives_ok(
  $$ select public.send_chat_message('section', 'Chatcheck graduate D') $$, 'a graduate with a confirmed section writes too');

-- 2. Reading -------------------------------------------------------------------
select pg_temp.act(2);
insert into _tap_out (line) select extensions.is(pg_temp.reads(),
  'Chatcheck graduate D | Chatcheck women 994 | Chatcheck women D', 'a woman of D reads her section and the women of her batch, and nothing else');
insert into _tap_out (line) select extensions.is(
  (select count(*)::int from public.chat_messages where section_gender = 'M'), 0, 'she reads no message of men at all');
select pg_temp.act(4);
insert into _tap_out (line) select extensions.is(pg_temp.reads(),
  'Chatcheck men 994 | Chatcheck men D', 'a man of D reads the men only');
insert into _tap_out (line) select extensions.is(
  (select count(*)::int from public.chat_messages where section_gender = 'F'), 0, 'he reads no message of women at all');
select pg_temp.act(3);
insert into _tap_out (line) select extensions.is(pg_temp.reads(),
  'Chatcheck women 994 | Chatcheck women E', 'another section reads its own and the batch');
select pg_temp.act(5);
insert into _tap_out (line) select extensions.is(pg_temp.reads(),
  'Chatcheck women 993 | Chatcheck women D 993', 'the same letter in another batch is another section');
select pg_temp.act(9);
insert into _tap_out (line) select extensions.is(pg_temp.reads(),
  'Chatcheck graduate D | Chatcheck women 994 | Chatcheck women D', 'a member seen by nobody still reads');
select pg_temp.act(6);
insert into _tap_out (line) select extensions.is(pg_temp.reads(), 'nothing', 'without a section nothing is read');
select pg_temp.act(7);
insert into _tap_out (line) select extensions.is(pg_temp.reads(), 'nothing', 'not verified, nothing is read');
select pg_temp.act(8);
insert into _tap_out (line) select extensions.is(pg_temp.reads(), 'nothing', 'an admin outside the group reads nothing');
select pg_temp.act(11);
insert into _tap_out (line) select extensions.is(pg_temp.reads(),
  'Chatcheck graduate D | Chatcheck women 994 | Chatcheck women D', 'an admin with a section reads their own groups only');
set local role anon;
select pg_temp.nobody();
insert into _tap_out (line) select extensions.throws_ok(
  $$ select 1 from public.chat_messages $$, '42501', null, 'a visitor cannot read messages');
insert into _tap_out (line) select extensions.throws_ok(
  $$ select public.send_chat_message('section', 'Chatcheck visitor') $$, '42501', null, 'nor write one');
insert into _tap_out (line) select extensions.throws_ok(
  $$ select * from public.chat_unread() $$, '42501', null, 'nor ask what is new');
insert into _tap_out (line) select extensions.throws_ok(
  $$ select public.mark_chat_seen('section') $$, '42501', null, 'nor mark it as seen');

reset role;
insert into _tap_out (line) select extensions.ok(
  not exists (select 1 from unnest(array['public.send_chat_message(public.audience_kind, text)', 'public.mark_chat_seen(public.audience_kind)',
    'public.chat_unread()', 'public.remove_reported_message(uuid, text)']) f where has_function_privilege('anon', f, 'execute')),
  'a visitor has no right to call any of it');
insert into _tap_out (line) select extensions.ok(
  not has_any_column_privilege('authenticated', 'public.chat_messages', 'insert, update')
  and not has_table_privilege('authenticated', 'public.chat_seen', 'insert, update, delete'),
  'members have no right to insert or change rows directly');

-- 3. What cannot be forged or changed --------------------------------------------
set local role authenticated;
select pg_temp.act(4);
insert into _tap_out (line) select extensions.throws_ok(
  format($$ insert into public.chat_messages (sender_id, department, batch, section_letter, section_gender, body)
            values (%L, 'CSE', '994', 'D', 'F', 'Chatcheck forged') $$, pg_temp.person(4)),
  '42501', null, 'a man cannot put a row into the women''s group');
insert into _tap_out (line) select extensions.throws_ok(
  $$ update public.chat_messages set section_gender = 'F' where body = 'Chatcheck men D' $$, '42501', null, 'nor move his message there');
insert into _tap_out (line) select extensions.throws_ok(
  $$ update public.chat_messages set body = 'Chatcheck edited' where body = 'Chatcheck men D' $$, '42501', null, 'a message cannot be edited');
insert into _tap_out (line) select extensions.throws_ok(
  $$ update public.member_sections set section_gender = 'F' $$, '42501', null, 'nor can he change his section');
insert into _tap_out (line) select extensions.throws_ok(
  $$ delete from public.chat_messages where body like 'Chatcheck women%' $$, '42501', null,
  'he cannot delete what he cannot read');
select pg_temp.act(2);
insert into _tap_out (line) select extensions.throws_ok(
  $$ delete from public.chat_messages where body = 'Chatcheck women D' $$, '42501', null,
  'nobody deletes the message of somebody else');
select pg_temp.act(11);
insert into _tap_out (line) select extensions.throws_ok(
  $$ delete from public.chat_messages where body = 'Chatcheck women D' $$, '42501', null,
  'not an admin of the same section either');

-- 4. New or not ------------------------------------------------------------------
select pg_temp.act(2);
insert into _tap_out (line) select extensions.is(
  (select section_new::text || ' ' || batch_new from public.chat_unread()), 'true true', 'both groups have something new');
select public.mark_chat_seen('section');
insert into _tap_out (line) select extensions.is(
  (select section_new::text || ' ' || batch_new from public.chat_unread()), 'false true', 'opening the section settles the section only');
select pg_temp.act(1);
select public.send_chat_message('section', 'Chatcheck later');
select public.mark_chat_seen('batch');
select pg_sleep(0.02);
select public.send_chat_message('batch', 'Chatcheck own');
insert into _tap_out (line) select extensions.is(
  (select batch_new from public.chat_unread()), false, 'one''s own message is not new');
select pg_temp.act(2);
insert into _tap_out (line) select extensions.is(
  (select section_new from public.chat_unread()), true, 'a later message is new again');
insert into _tap_out (line) select extensions.is(
  (select count(*)::int from public.chat_seen), 1, 'nobody reads when somebody else looked');
insert into _tap_out (line) select extensions.throws_ok(
  $$ select public.mark_chat_seen('community') $$, '22023', null, 'only the two groups can be marked');
select pg_temp.act(6);
insert into _tap_out (line) select extensions.is(
  (select section_new::text || ' ' || batch_new from public.chat_unread()), 'false false', 'nothing is new without a section');
select pg_temp.act(7);
insert into _tap_out (line) select extensions.throws_ok(
  $$ select public.mark_chat_seen('section') $$, '42501', null, 'someone not verified marks nothing');

-- 5. Reports ---------------------------------------------------------------------
create temp table _m as select (pg_temp.msg('Chatcheck graduate D')).id as bad, (pg_temp.msg('Chatcheck women D')).id as fine;
grant select on _m to public;
select pg_temp.act(4);
insert into _tap_out (line) select extensions.throws_ok(
  $$ select public.send_report('message', (select bad from _m), 'offensive') $$, '42501', null, 'someone outside the group cannot report a message');
select pg_temp.act(8);
insert into _tap_out (line) select extensions.throws_ok(
  $$ select public.send_report('message', (select bad from _m), 'offensive') $$, '42501', null, 'nor an admin outside it');
select pg_temp.act(13);
insert into _tap_out (line) select extensions.throws_ok(
  $$ select public.send_report('message', (select bad from _m), 'offensive') $$, '22023', 'your own', 'nor its sender');
select pg_temp.act(2);
insert into _tap_out (line) select extensions.lives_ok(
  $$ select public.send_report('message', (select bad from _m), 'offensive') $$, 'a member of the group reports it');
insert into _tap_out (line) select extensions.throws_ok(
  $$ select public.send_report('message', (select bad from _m), 'spam') $$, '22023', 'already reported', 'once');
select public.send_report('message', (select fine from _m), 'spam');
insert into _tap_out (line) select extensions.is(
  (select right(r.reported_id::text, 2) || ': ' || split_part(r.snapshot, E'\n', 1) || ' / ' || split_part(split_part(r.snapshot, E'\n', 2), ' · ', 1)
          || ' / ' || split_part(r.snapshot, E'\n', 3) from _m, pg_temp.report_of(_m.bad) r),
  '13: Chatcheck Person 13 / Batch 994, Section D (female) / Chatcheck graduate D', 'the report keeps the sender, the group and the text, whatever is in the name');

select pg_temp.act(2);
insert into _tap_out (line) select extensions.throws_ok(
  $$ select public.remove_reported_message((select (pg_temp.report_of(bad)).id from _m), 'Not allowed here.') $$, '42501', null, 'a member cannot remove it');
select pg_temp.act(8);
insert into _tap_out (line) select extensions.is(pg_temp.reads(), 'nothing', 'a report does not open the chat to the admin');
insert into _tap_out (line) select extensions.throws_ok(
  $$ select public.remove_reported_message((select (pg_temp.report_of(bad)).id from _m), '') $$, '22023', null, 'the admin has to write a note');
insert into _tap_out (line) select extensions.is(
  (select body from pg_temp.by_id((select bad from _m))), 'Chatcheck graduate D', 'and without one the message stays');
insert into _tap_out (line) select extensions.lives_ok(
  $$ select public.remove_reported_message((select (pg_temp.report_of(bad)).id from _m), 'Not allowed here.') $$, 'the admin removes it');
insert into _tap_out (line) select extensions.is(
  (select '[' || m.body || '] ' || (m.removed_at is not null) from _m, pg_temp.by_id(_m.bad) m), '[] true', 'its text is wiped, not only hidden');
insert into _tap_out (line) select extensions.is(
  (select (r.closed_at is not null) || ' ' || right(r.closed_by::text, 2) || ' ' || split_part(r.snapshot, E'\n', 3)
     from _m, pg_temp.report_of(_m.bad) r), 'true 08 Chatcheck graduate D', 'the report is closed in the same step, says by whom, and keeps its copy');
select pg_temp.act(2);
insert into _tap_out (line) select extensions.is(
  (select count(*)::int from public.chat_messages where id = (select bad from _m) and removed_at is not null), 1, 'the group sees that something was removed');
insert into _tap_out (line) select extensions.throws_ok(
  $$ select public.send_report('message', (select bad from _m), 'offensive') $$, '42501', null, 'a removed message cannot be reported again');
select public.send_report('member', pg_temp.person(13), 'spam');
select pg_temp.act(8);
insert into _tap_out (line) select extensions.throws_ok(
  format($$ select public.remove_reported_message(%L, 'Not about a message.') $$,
    (select id from public.reports where kind = 'member' and reported_id = pg_temp.person(13))),
  '22023', null, 'a report about a member removes no message');

select pg_temp.act(13);
insert into _tap_out (line) select extensions.throws_ok(
  $$ delete from public.chat_messages where id = (select bad from _m) $$, '42501', null, 'its sender cannot clear away that it was removed');

-- 6. Deleting one's own ------------------------------------------------------------
insert into _tap_out (line) select extensions.throws_ok(
  $$ select public.delete_chat_message((select bad from _m)) $$, '42501', null, 'a removed message cannot be sender-deleted');
select pg_temp.act(2);
insert into _tap_out (line) select extensions.throws_ok(
  $$ select public.delete_chat_message((select fine from _m)) $$, '42501', null, 'a peer cannot delete by id');
select pg_temp.act(1);
insert into _tap_out (line) select extensions.throws_ok(
  $$ delete from public.chat_messages where id = (select fine from _m) $$, '42501', null, 'even the sender cannot hard-delete');
insert into _tap_out (line) select extensions.lives_ok(
  $$ select public.delete_chat_message((select fine from _m)) $$, 'the sender deletes their own message');
insert into _tap_out (line) select extensions.throws_ok(
  $$ select public.delete_chat_message((select fine from _m)) $$, '42501', null, 'cannot delete twice');
select pg_temp.act(2);
insert into _tap_out (line) select extensions.is(
  (select body from public.chat_messages where id = (select fine from _m) and deleted_at is not null and removed_at is null),
  '', 'a peer reads only an empty sender-deleted placeholder');
insert into _tap_out (line) select extensions.throws_ok(
  $$ select public.send_report('message', (select fine from _m), 'spam') $$, '42501', null, 'no new report after deletion');
select pg_temp.act(8);
insert into _tap_out (line) select extensions.is(
  (select split_part(r.snapshot, E'\n', 3) from _m, pg_temp.report_of(_m.fine) r), 'Chatcheck women D', 'the copy in a report outlives it');
insert into _tap_out (line) select extensions.throws_ok(
  $$ select public.remove_reported_message((select (pg_temp.report_of(fine)).id from _m), 'Already gone.') $$, 'P0002', null, 'there is nothing left to remove, and the report stays open');

-- 7. A corrected directory moves a person at once --------------------------------------
reset role;
update public.member_sections set section_gender = 'M' where user_id = pg_temp.person(12);
set local role authenticated;
select pg_temp.act(12);
insert into _tap_out (line) select extensions.is(pg_temp.reads(), 'Chatcheck men 994 | Chatcheck men D', 'a corrected section opens the new group and shuts the old one');
reset role;
update public.member_sections set section_gender = 'F' where user_id = pg_temp.person(12);

-- 8. Limits ---------------------------------------------------------------------------
set local role authenticated;
select pg_temp.act(12);
select public.send_chat_message('section', 'Limit ' || n) from generate_series(1, 10) n;
insert into _tap_out (line) select extensions.throws_ok(
  $$ select public.send_chat_message('batch', 'Limit 11') $$, '54000', 'too fast', 'the eleventh in a minute is refused, in either group');
select public.delete_chat_message((select id from public.chat_messages where body = 'Limit 1'));
insert into _tap_out (line) select extensions.throws_ok(
  $$ select public.send_chat_message('batch', 'Limit 11') $$, '54000', 'too fast', 'deleting a message does not make room for another');
insert into _tap_out (line) select extensions.throws_ok(
  $$ select 1 from private.chat_sends $$, '42501', null, 'nobody reads or clears the count');
reset role;
update private.chat_sends set sent_at = now() - interval '2 hours' where sender_id = pg_temp.person(12);
insert into private.chat_sends (sender_id, sent_at)
select pg_temp.person(12), now() - interval '3 hours' from generate_series(1, 189);
set local role authenticated;
insert into _tap_out (line) select extensions.lives_ok(
  $$ select public.send_chat_message('section', 'Limit 200') $$, 'the two hundredth in a day passes');
insert into _tap_out (line) select extensions.throws_ok(
  $$ select public.send_chat_message('section', 'Limit 201') $$, '54000', 'too many today', 'the next does not');

-- 9. Suspension, age, and a deleted account ----------------------------------------------
select pg_temp.act(10);
select public.send_chat_message('section', 'Chatcheck before suspension');
select pg_temp.act(8);
select public.suspend_member(pg_temp.person(10), 'A made-up reason for this test.');
select pg_temp.act(10);
insert into _tap_out (line) select extensions.throws_ok(
  $$ select public.delete_chat_message((pg_temp.msg('Chatcheck before suspension')).id) $$,
  '42501', null, 'a suspended sender cannot erase a message by id');
insert into _tap_out (line) select extensions.is(pg_temp.reads(), 'nothing', 'a suspended member reads nothing');
insert into _tap_out (line) select extensions.throws_ok(
  $$ select public.send_chat_message('section', 'Chatcheck suspended') $$, '42501', null, 'and writes nothing');
select pg_temp.act(2);
insert into _tap_out (line) select extensions.is(
  (select count(m.id) || ' ' || count(p.id) from public.chat_messages m left join public.profiles p on p.id = m.sender_id
    where m.body = 'Chatcheck before suspension'), '1 0', 'what they wrote stays, without a name');

reset role;
insert into public.chat_messages (sender_id, department, batch, section_gender, body, created_at) values
  (pg_temp.person(2), 'CSE', '994', 'F', 'Chatcheck 181 days', now() - interval '181 days'),
  (pg_temp.person(2), 'CSE', '994', 'F', 'Chatcheck 179 days', now() - interval '179 days');
select private.delete_old_messages();
insert into _tap_out (line) select extensions.is(
  (select string_agg(body, ' | ') from public.chat_messages where body like 'Chatcheck 1%days'), 'Chatcheck 179 days', 'after 180 days a message goes');
delete from auth.users where id = pg_temp.person(2);
insert into _tap_out (line) select extensions.is(
  (select count(*)::int from public.chat_messages where sender_id = pg_temp.person(2)), 0, 'a deleted account takes its messages with it');

insert into _tap_out (line) select * from extensions.finish();
select line from _tap_out order by seq;
rollback;
