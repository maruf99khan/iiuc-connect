-- =============================================================================
-- IIUC Connect - pgTAP tests for help_open and the feedback reviewer index (C3f)
-- help_open must answer exactly as help_state does, for many graduates at once.
-- One rolled-back transaction. People: 1 Graduate A (on), 2 Student S,
-- 3 Graduate B (off), 4 Graduate C (on, private), 5 confirmed email only.
-- =============================================================================
begin;

create extension if not exists pgtap with schema extensions;

create temp table _tap_out (seq serial primary key, line text not null);
grant all on _tap_out to public;
grant all on sequence _tap_out_seq_seq to public;

insert into _tap_out (line) select extensions.plan(6);

create function pg_temp.person(n int) returns uuid language sql as $$
  select ('a1270000-0000-4000-8000-0000000000' || lpad(n::text, 2, '0'))::uuid;
$$;
create function pg_temp.act(n int) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', pg_temp.person(n), 'role', 'authenticated')::text, true);
$$;
create function pg_temp.asked() returns uuid[] language sql as $$
  select array[pg_temp.person(1), pg_temp.person(3), pg_temp.person(4)];
$$;

insert into auth.users (id, instance_id, aud, role, email, email_confirmed_at)
select pg_temp.person(n), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
       'helpopen' || n || '@demo.invalid', now()
  from generate_series(1, 5) n;
update public.profiles set full_name = 'Helpopen Person ' || right(id::text, 2), department = 'CSE', batch = '995',
       visibility = 'iiuc_community'
 where id::text like 'a1270000-%';
update public.profiles set visibility = 'private' where id = pg_temp.person(4);
update public.profiles set affiliation = 'alumni' where id in (pg_temp.person(1), pg_temp.person(3), pg_temp.person(4));
update public.profiles set affiliation = 'student' where id = pg_temp.person(2);
select private.transition_verification(pg_temp.person(n), 'affiliation_pending', null, 'test', null)
  from unnest(array[1, 2, 3, 4]) n;
select private.transition_verification(pg_temp.person(n),
       case when n = 2 then 'verified_student' else 'verified_alumni' end::public.verification_status, null, 'test', null)
  from unnest(array[1, 2, 3, 4]) n;

set local role authenticated;
select pg_temp.act(1); insert into public.help_settings (accepting) values (true);
select pg_temp.act(3); insert into public.help_settings default values;
select pg_temp.act(4); insert into public.help_settings (accepting) values (true);

select pg_temp.act(2);
insert into _tap_out (line) select extensions.results_eq(
  $$ select public.help_open(pg_temp.asked()) $$,
  $$ select pg_temp.person(1) $$,
  'only the graduate who is switched on and visible comes back');
insert into _tap_out (line) select extensions.is_empty(
  $$ select public.help_open('{}'::uuid[]) $$, 'nobody asked about, nobody back');
insert into _tap_out (line) select extensions.is(
  (select count(*)::int from public.help_open(
     array_fill(pg_temp.person(3), array[50]) || pg_temp.person(1))),
  0, 'only the first fifty are looked at');

select pg_temp.act(5);
insert into _tap_out (line) select extensions.is_empty(
  $$ select public.help_open(pg_temp.asked()) $$, 'an unverified member learns nothing');

set local role anon;
select set_config('request.jwt.claims', '', true);
insert into _tap_out (line) select extensions.throws_ok(
  $$ select public.help_open(pg_temp.asked()) $$, '42501', null, 'a visitor cannot ask');
reset role;

insert into _tap_out (line) select extensions.has_index(
  'public', 'session_feedback', 'session_feedback_reviewer_idx', array['reviewer_id'],
  'feedback is indexed by who wrote it');

insert into _tap_out (line) select * from extensions.finish();
select line from _tap_out order by seq;
rollback;
