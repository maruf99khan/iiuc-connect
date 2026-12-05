-- =============================================================================
-- IIUC Connect - pgTAP tests for written help (task B3)
-- Who may ask, who may read, the four answers, the limits, expiry, suspension and
-- account deletion. One rolled-back transaction. People:
-- 1 Graduate A, 2 Student S, 3 Student T, 4 Admin, 5 Graduate (private),
-- 6 someone with only a confirmed email, 7 Graduate B, 8 Graduate C (help off),
-- 9 Graduate D, 10 Graduate E (one request a month), 11 Student U, 12 Student V,
-- 13 Graduate F.
-- =============================================================================
begin;

create extension if not exists pgtap with schema extensions;

create temp table _tap_out (seq serial primary key, line text not null);
grant all on _tap_out to public;
grant all on sequence _tap_out_seq_seq to public;

insert into _tap_out (line) select extensions.plan(79);

create function pg_temp.person(n int) returns uuid language sql as $$
  select ('a1200000-0000-4000-8000-0000000000' || lpad(n::text, 2, '0'))::uuid;
$$;
create function pg_temp.act(n int) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', pg_temp.person(n), 'role', 'authenticated')::text, true);
$$;
create function pg_temp.nobody() returns void language sql as $$
  select set_config('request.jwt.claims', '', true);
$$;
create function pg_temp.notices(n int, k text) returns int language sql security definer as $$
  select count(*)::int from public.notifications where user_id = pg_temp.person(n) and kind::text = k;
$$;
-- The newest request from one person to another, read with the owner's rights.
create function pg_temp.req(s int, g int) returns public.help_requests language sql security definer as $$
  select r.* from public.help_requests r
   where r.student_id = pg_temp.person(s) and r.graduate_id = pg_temp.person(g)
   order by r.created_at desc, r.id desc limit 1;
$$;
create function pg_temp.ask(g int, q text default 'Where should I begin with this?') returns void language sql as $$
  insert into public.help_requests (graduate_id, kind, question_1) values (pg_temp.person(g), 'career', q);
$$;
-- Run as the caller, so Row Level Security and grants apply.
create function pg_temp.answer(s int, g int, change text) returns bigint language plpgsql as $$
declare n bigint; v uuid := (pg_temp.req(s, g)).id;
begin
  execute format('update public.help_requests set %s where id = %L', change, v);
  get diagnostics n = row_count;
  return n;
end;
$$;
create function pg_temp.rows_changed(q text) returns bigint language plpgsql as $$
declare n bigint;
begin
  execute q;
  get diagnostics n = row_count;
  return n;
end;
$$;
create function pg_temp.mine() returns bigint language sql as $$
  select count(*) from public.help_requests;
$$;

insert into auth.users (id, instance_id, aud, role, email, email_confirmed_at)
select pg_temp.person(n), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
       'help' || n || '@demo.invalid', now()
  from generate_series(1, 13) n;
update public.profiles set full_name = 'Helpcheck Person ' || right(id::text, 2), department = 'CSE', batch = '995',
       visibility = 'iiuc_community'
 where id::text like 'a1200000-%';
update public.profiles set visibility = 'private' where id = pg_temp.person(5);
update public.profiles set role = 'admin' where id = pg_temp.person(4);
update public.profiles set affiliation = 'alumni' where id in (select pg_temp.person(n) from unnest(array[1, 4, 5, 7, 8, 9, 10, 13]) n);
update public.profiles set affiliation = 'student' where id in (select pg_temp.person(n) from unnest(array[2, 3, 11, 12]) n);
select private.transition_verification(pg_temp.person(n), 'affiliation_pending', null, 'test', null)
  from unnest(array[1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13]) n;
select private.transition_verification(pg_temp.person(n),
       case when n in (2, 3, 11, 12) then 'verified_student' else 'verified_alumni' end::public.verification_status, null, 'test', null)
  from unnest(array[1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13]) n;

-- Switching written help on ---------------------------------------------------
set local role authenticated;
select pg_temp.act(2);
insert into _tap_out (line) select extensions.throws_ok(
  $$ insert into public.help_settings (accepting) values (true) $$, '42501', null, 'a student cannot offer written help');

select pg_temp.act(1);
insert into public.help_settings default values;
insert into _tap_out (line) select extensions.is(
  (select accepting::text || ' ' || per_month from public.help_settings where id = pg_temp.person(1)),
  'false 4', 'written help starts off, at four a month');
insert into _tap_out (line) select extensions.throws_ok(
  $$ update public.help_settings set per_month = 21 $$, '23514', null, 'more than twenty a month is refused');

select pg_temp.act(2);
insert into _tap_out (line) select extensions.is(public.help_state(pg_temp.person(1)), 'off', 'switched off reads as off');
insert into _tap_out (line) select extensions.throws_ok(
  $$ select pg_temp.ask(1) $$, '22023', null, 'a graduate who has it off cannot be asked');

select pg_temp.act(1);
update public.help_settings set accepting = true, per_month = 20;
select pg_temp.act(5); insert into public.help_settings (accepting) values (true);
select pg_temp.act(7); insert into public.help_settings (accepting, per_month) values (true, 20);
select pg_temp.act(8); insert into public.help_settings default values;
select pg_temp.act(9); insert into public.help_settings (accepting) values (true);
select pg_temp.act(10); insert into public.help_settings (accepting, per_month) values (true, 1);

select pg_temp.act(2);
insert into _tap_out (line) select extensions.is(
  pg_temp.rows_changed(format('update public.help_settings set accepting = false where id = %L', pg_temp.person(1))),
  0::bigint, 'nobody switches it for somebody else');
insert into _tap_out (line) select extensions.is(
  (select count(*)::int from public.help_settings where id in (pg_temp.person(1), pg_temp.person(5))),
  1, 'a verified member sees the switch of a graduate they can see, and not of a private one');
insert into _tap_out (line) select extensions.is(public.help_state(pg_temp.person(1)), 'open', 'switched on reads as open');
insert into _tap_out (line) select extensions.is(public.help_state(pg_temp.person(5)), 'off', 'a private graduate reads as off');
insert into _tap_out (line) select extensions.throws_ok(
  $$ select pg_temp.ask(5) $$, '22023', null, 'a private graduate cannot be asked');

select pg_temp.act(6);
insert into _tap_out (line) select extensions.is(public.help_state(pg_temp.person(1)), 'off', 'an unverified member learns nothing');
insert into _tap_out (line) select extensions.throws_ok(
  $$ select pg_temp.ask(1) $$, '42501', null, 'an unverified member cannot ask');
insert into _tap_out (line) select extensions.throws_ok(
  $$ select pg_temp.ask(8) $$, '42501', null, 'nor learn from the refusal whether somebody has it on');

set local role anon;
select pg_temp.nobody();
insert into _tap_out (line) select extensions.throws_ok(
  $$ select 1 from public.help_requests $$, '42501', null, 'a visitor cannot read requests');
insert into _tap_out (line) select extensions.throws_ok(
  format('select public.help_state(%L)', pg_temp.person(1)), '42501', null, 'a visitor cannot ask for a state');
set local role authenticated;

-- Asking -----------------------------------------------------------------------
select pg_temp.act(2);
insert into _tap_out (line) select extensions.throws_ok(
  $$ select pg_temp.ask(1, 'Too short') $$, '23514', null, 'a question under ten characters is refused');
insert into _tap_out (line) select extensions.throws_ok(
  format($$ insert into public.help_requests (graduate_id, kind, question_1, link) values (%L, 'cv', 'Please look at my CV.', 'http://example.com/cv') $$, pg_temp.person(1)),
  '23514', null, 'a link that is not https is refused');
insert into _tap_out (line) select extensions.throws_ok(
  format($$ insert into public.help_requests (graduate_id, kind, question_1, status) values (%L, 'cv', 'Please look at my CV.', 'answered') $$, pg_temp.person(1)),
  '42501', null, 'a student cannot write the status');
select pg_temp.ask(1);
insert into _tap_out (line) select extensions.ok(
  (select r.status = 'open' and r.student_id = pg_temp.person(2) and r.expires_at = r.created_at + interval '7 days'
     from pg_temp.req(2, 1) r),
  'a request is open and ends after seven days');
insert into _tap_out (line) select extensions.is(pg_temp.notices(1, 'help_received'), 1, 'the graduate is told');
insert into _tap_out (line) select extensions.throws_ok(
  $$ select pg_temp.ask(1) $$, '23505', null, 'one open request for each graduate');
select pg_temp.act(1);
insert into _tap_out (line) select extensions.throws_ok(
  $$ select pg_temp.ask(1) $$, '23514', null, 'nobody asks themselves');

-- Who reads -------------------------------------------------------------------
insert into _tap_out (line) select extensions.is(pg_temp.mine(), 1::bigint, 'the graduate reads it');
select pg_temp.act(3);
insert into _tap_out (line) select extensions.is(pg_temp.mine(), 0::bigint, 'another student does not');
select pg_temp.act(4);
insert into _tap_out (line) select extensions.is(pg_temp.mine(), 0::bigint, 'nor does an admin');
insert into _tap_out (line) select extensions.is(
  pg_temp.answer(2, 1, $$ status = 'declined' $$), 0::bigint, 'an admin cannot answer it');

-- Answering in writing --------------------------------------------------------
select pg_temp.act(2);
insert into _tap_out (line) select extensions.throws_ok(
  $$ select pg_temp.answer(2, 1, $a$ status = 'answered', answer = 'I answer myself here.' $a$) $$, '22023', null, 'a student cannot answer');
select pg_temp.act(1);
insert into _tap_out (line) select extensions.throws_ok(
  $$ select pg_temp.answer(2, 1, $a$ question_1 = 'Something else entirely.' $a$) $$, '42501', null, 'the question cannot be changed');
insert into _tap_out (line) select extensions.throws_ok(
  $$ select pg_temp.answer(2, 1, $a$ status = 'answered' $a$) $$, '23514', null, 'answered needs the words');
insert into _tap_out (line) select extensions.throws_ok(
  $$ select pg_temp.answer(2, 1, $a$ status = 'answered', answer = 'Short.' $a$) $$, '23514', null, 'an answer under ten characters is refused');
select pg_temp.answer(2, 1, $$ status = 'answered', answer = 'Start with one small project.' $$);
insert into _tap_out (line) select extensions.ok(
  (select r.status = 'answered' and r.closed_at is not null from pg_temp.req(2, 1) r), 'the answer is saved and timed');
insert into _tap_out (line) select extensions.is(pg_temp.notices(2, 'help_answered'), 1, 'the student is told of the answer');
insert into _tap_out (line) select extensions.throws_ok(
  $$ select pg_temp.answer(2, 1, $a$ status = 'declined' $a$) $$, '22023', null, 'nothing leaves a final status');
insert into _tap_out (line) select extensions.throws_ok(
  $$ select pg_temp.answer(2, 1, $a$ answer = 'A different answer altogether.' $a$) $$, '22023', null, 'the answer cannot be rewritten');
insert into _tap_out (line) select extensions.throws_ok(
  $$ select pg_temp.answer(2, 1, $a$ useful = true $a$) $$, '22023', null, 'the graduate cannot say it was useful');
select pg_temp.act(2);
select pg_temp.answer(2, 1, $$ useful = true $$);
insert into _tap_out (line) select extensions.is((pg_temp.req(2, 1)).useful, true, 'the student says it was useful');
insert into _tap_out (line) select extensions.throws_ok(
  $$ select pg_temp.answer(2, 1, $a$ useful = false $a$) $$, '22023', null, 'and only once');

-- Offering a time, suggesting, declining, withdrawing -------------------------
select pg_temp.ask(1);
select pg_temp.act(1);
insert into _tap_out (line) select extensions.throws_ok(
  $$ select pg_temp.answer(2, 1, $a$ status = 'time_offered' $a$) $$, '22023', null, 'no time is offered while sessions are not open');
insert into public.mentor_profiles default values;
select pg_temp.answer(2, 1, $$ status = 'time_offered' $$);
insert into _tap_out (line) select extensions.is(pg_temp.notices(2, 'help_time_offered'), 1, 'the student is told a time is offered');

select pg_temp.act(3);
select pg_temp.ask(1);
select pg_temp.act(1);
insert into _tap_out (line) select extensions.throws_ok(
  $$ select pg_temp.answer(3, 1, $a$ status = 'suggested' $a$) $$, '22023', null, 'a suggestion names somebody');
insert into _tap_out (line) select extensions.throws_ok(
  format($$ select pg_temp.answer(3, 1, %L) $$, format('status = ''suggested'', suggested_id = %L', pg_temp.person(8))),
  '22023', null, 'not somebody who has it off');
insert into _tap_out (line) select extensions.throws_ok(
  format($$ select pg_temp.answer(3, 1, %L) $$, format('status = ''suggested'', suggested_id = %L', pg_temp.person(5))),
  '22023', null, 'not a private graduate');
insert into _tap_out (line) select extensions.throws_ok(
  format($$ select pg_temp.answer(3, 1, %L) $$, format('status = ''suggested'', suggested_id = %L', pg_temp.person(1))),
  '22023', null, 'not themselves');
select pg_temp.answer(3, 1, format('status = ''suggested'', suggested_id = %L', pg_temp.person(9)));
insert into _tap_out (line) select extensions.ok(
  (pg_temp.req(3, 1)).suggested_id = pg_temp.person(9) and pg_temp.notices(3, 'help_suggested') = 1,
  'the student gets the name and is told');

select pg_temp.act(11);
select pg_temp.ask(1);
select pg_temp.act(1);
select pg_temp.answer(11, 1, $$ status = 'declined' $$);
insert into _tap_out (line) select extensions.is(pg_temp.notices(11, 'help_declined'), 1, 'not now is told');
select pg_temp.act(11);
insert into _tap_out (line) select extensions.throws_ok(
  $$ select pg_temp.answer(11, 1, $a$ useful = false $a$) $$, '23514', null, 'a request nobody helped with is not rated');

select pg_temp.ask(7);
insert into _tap_out (line) select extensions.throws_ok(
  $$ select pg_temp.answer(11, 7, $a$ useful = true $a$) $$, '23514', null, 'an open request is not rated');
select pg_temp.act(7);
insert into _tap_out (line) select extensions.throws_ok(
  $$ select pg_temp.answer(11, 7, $a$ status = 'withdrawn' $a$) $$, '22023', null, 'the graduate cannot withdraw it');
select pg_temp.act(11);
select pg_temp.answer(11, 7, $$ status = 'withdrawn' $$);
insert into _tap_out (line) select extensions.is(pg_temp.notices(7, 'help_withdrawn'), 1, 'the graduate is told it was withdrawn');

-- Limits ------------------------------------------------------------------------
select pg_temp.ask(1); select pg_temp.ask(7); select pg_temp.ask(9);
insert into _tap_out (line) select extensions.throws_ok(
  $$ select pg_temp.ask(10) $$, '54000', null, 'at most three open requests');
select pg_temp.answer(11, 7, $$ status = 'withdrawn' $$);
insert into _tap_out (line) select extensions.throws_ok(
  $$ select pg_temp.ask(7) $$, '54000', null, 'the same graduate is not asked a third time in a month');

select pg_temp.act(2);
select pg_temp.ask(10);
select pg_temp.act(3);
insert into _tap_out (line) select extensions.is(public.help_state(pg_temp.person(10)), 'full', 'the graduate reads as full');
insert into _tap_out (line) select extensions.throws_ok(
  $$ select pg_temp.ask(10) $$, '53400', null, 'and no more can be sent this month');
select pg_temp.act(2);
select pg_temp.answer(2, 10, $$ status = 'withdrawn' $$);
select pg_temp.act(3);
insert into _tap_out (line) select extensions.is(public.help_state(pg_temp.person(10)), 'open', 'a withdrawn request frees the place');
select pg_temp.ask(10);
reset role;
alter table public.help_requests disable trigger help_requests_before_update;
update public.help_requests set created_at = created_at - interval '40 days' where graduate_id = pg_temp.person(10);
alter table public.help_requests enable trigger help_requests_before_update;
set local role authenticated;
select pg_temp.act(11);
insert into _tap_out (line) select extensions.is(public.help_state(pg_temp.person(10)), 'open', 'last month''s requests do not count');

-- Expiry -----------------------------------------------------------------------
insert into _tap_out (line) select extensions.throws_ok(
  $$ select private.expire_help_requests() $$, '42501', null, 'a member cannot run the expiry job');
insert into _tap_out (line) select extensions.throws_ok(
  $$ select pg_temp.answer(11, 9, $a$ status = 'expired' $a$) $$, '22023', null, 'nor expire a request');
insert into _tap_out (line) select extensions.throws_ok(
  $$ delete from public.help_requests $$, '42501', null, 'nor delete one');
reset role;
select pg_temp.nobody();
alter table public.help_requests disable trigger help_requests_before_update;
update public.help_requests set expires_at = now() - interval '1 minute' where id = (pg_temp.req(11, 9)).id;
alter table public.help_requests enable trigger help_requests_before_update;
set local role authenticated;
select pg_temp.act(9);
insert into _tap_out (line) select extensions.throws_ok(
  $$ select pg_temp.answer(11, 9, $a$ status = 'declined' $a$) $$, '22023', null, 'an overdue request is not answered');
reset role;
select pg_temp.nobody();
select private.expire_help_requests();
insert into _tap_out (line) select extensions.is((pg_temp.req(11, 9)).status::text, 'expired', 'the job ends an overdue request');
insert into _tap_out (line) select extensions.is((pg_temp.req(11, 1)).status::text, 'open', 'and leaves one still in time');
insert into _tap_out (line) select extensions.is(pg_temp.notices(11, 'help_expired'), 1, 'the student is told it ended');
insert into _tap_out (line) select extensions.is(
  (select count(*)::int from cron.job where jobname = 'expire-help-requests'), 1, 'the job is scheduled');

-- A sender is named; reports; a request that ran out ---------------------------
create function pg_temp.seen_by(n int, who text) returns void language sql security definer as $$
  update public.profiles set visibility = who::public.profile_visibility where id = pg_temp.person(n);
$$;
set local role authenticated;
select pg_temp.act(13);
insert into public.help_settings (accepting, per_month) values (true, 20);
select pg_temp.seen_by(12, 'private');
select pg_temp.act(12);
insert into _tap_out (line) select extensions.throws_ok(
  $$ select pg_temp.ask(13) $$, '55000', null, 'a member seen by nobody cannot ask without a name');
select pg_temp.seen_by(12, 'iiuc_community');
select pg_temp.ask(13);
select pg_temp.seen_by(12, 'private');
select pg_temp.act(13);
insert into _tap_out (line) select extensions.lives_ok(
  format($$ select public.send_report('member', %L, 'harassment') $$, pg_temp.person(12)),
  'a graduate can report a sender who has since hidden');
select pg_temp.seen_by(12, 'iiuc_community');
select pg_temp.seen_by(13, 'private');
select pg_temp.act(12);
insert into _tap_out (line) select extensions.lives_ok(
  format($$ select public.send_report('member', %L, 'offensive') $$, pg_temp.person(13)),
  'a student can report a graduate who has since hidden');
select pg_temp.act(2);
insert into _tap_out (line) select extensions.throws_ok(
  format($$ select public.send_report('member', %L, 'spam') $$, pg_temp.person(13)),
  '42501', null, 'somebody who never wrote to them cannot');
select pg_temp.seen_by(13, 'iiuc_community');
reset role;
alter table public.help_requests disable trigger help_requests_before_update;
update public.help_requests set expires_at = now() - interval '1 minute' where id = (pg_temp.req(12, 13)).id;
alter table public.help_requests enable trigger help_requests_before_update;
set local role authenticated;
select pg_temp.act(12);
insert into _tap_out (line) select extensions.lives_ok(
  $$ select pg_temp.ask(13) $$, 'a request that ran out does not block the next one before the job comes');
insert into _tap_out (line) select extensions.is(
  (select string_agg(status::text, ' ' order by created_at) from public.help_requests where graduate_id = pg_temp.person(13)),
  'expired open', 'and the old one is closed as expired');

-- Suspension -------------------------------------------------------------------
set local role authenticated;
select pg_temp.act(4);
select public.suspend_member(pg_temp.person(1), 'Test of written help.');
insert into _tap_out (line) select extensions.ok(
  (pg_temp.req(11, 1)).status = 'withdrawn' and pg_temp.notices(11, 'help_withdrawn') = 1,
  'suspending a graduate closes what waits for them and tells the student');
select pg_temp.act(1);
insert into _tap_out (line) select extensions.is(pg_temp.mine(), 0::bigint, 'a suspended member reads no request');
insert into _tap_out (line) select extensions.is(
  (select count(*)::int from public.help_settings where id = pg_temp.person(1)), 0, 'nor their own switch');
select pg_temp.act(2);
insert into _tap_out (line) select extensions.is(public.help_state(pg_temp.person(1)), 'off', 'a suspended graduate reads as off');
insert into _tap_out (line) select extensions.throws_ok(
  $$ select pg_temp.ask(1) $$, '22023', null, 'and cannot be asked');
select pg_temp.act(4);
select public.suspend_member(pg_temp.person(3), 'Test of written help.');
insert into _tap_out (line) select extensions.ok(
  (pg_temp.req(3, 10)).status = 'withdrawn' and pg_temp.notices(10, 'help_withdrawn') = 2,
  'suspending a student closes what they sent and tells the graduate');
select pg_temp.act(3);
insert into _tap_out (line) select extensions.throws_ok(
  $$ select pg_temp.ask(7) $$, '42501', null, 'a suspended member cannot ask');
select pg_temp.act(4);
select public.restore_member(pg_temp.person(1), 'Test restore.');
insert into _tap_out (line) select extensions.is((pg_temp.req(11, 1)).status::text, 'withdrawn', 'what was closed stays closed');

-- Deleted accounts --------------------------------------------------------------
reset role;
select pg_temp.nobody();
delete from auth.users where id = pg_temp.person(9);
insert into _tap_out (line) select extensions.ok(
  (select r.status = 'suggested' and r.suggested_id is null from pg_temp.req(3, 1) r),
  'a suggestion outlives the suggested graduate''s account, without the name');
delete from auth.users where id = pg_temp.person(11);
insert into _tap_out (line) select extensions.is(
  (select count(*)::int from public.help_requests where student_id = pg_temp.person(11)), 0,
  'deleting an account removes its requests');

insert into _tap_out (line) select * from extensions.finish();
select line from _tap_out order by seq;
rollback;
