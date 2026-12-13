-- =============================================================================
-- IIUC Connect - pgTAP tests for announcements and phone alerts (tasks E6, E7, D-082)
-- One rolled-back transaction. 1 admin, 2 student, 3 graduate, 4 not verified.
-- =============================================================================
begin;

create extension if not exists pgtap with schema extensions;

create temp table _tap_out (seq serial primary key, line text not null);
grant all on _tap_out to public;
grant all on sequence _tap_out_seq_seq to public;

insert into _tap_out (line) select extensions.plan(19);

create function pg_temp.person(n int) returns uuid language sql as $$
  select ('a2800000-0000-4000-8000-0000000000' || lpad(n::text, 2, '0'))::uuid;
$$;
create function pg_temp.act(n int) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', pg_temp.person(n), 'role', 'authenticated')::text, true);
$$;
create function pg_temp.rows_changed(q text) returns bigint language plpgsql as $$
declare n bigint;
begin
  execute q;
  get diagnostics n = row_count;
  return n;
end;
$$;

insert into auth.users (id, instance_id, aud, role, email, email_confirmed_at)
select pg_temp.person(n), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
       'news' || n || '@demo.invalid', now()
  from generate_series(1, 4) n;
update public.profiles set full_name = 'Newscheck ' || right(id::text, 2), affiliation = 'student',
       visibility = 'iiuc_community' where id::text like 'a2800000-%';
update public.profiles set role = 'admin' where id = pg_temp.person(1);
update public.profiles set affiliation = 'alumni' where id = pg_temp.person(3);
select private.transition_verification(pg_temp.person(n), 'affiliation_pending', null, 'test', null) from generate_series(1, 3) n;
select private.transition_verification(pg_temp.person(n),
       case when n = 3 then 'verified_alumni' else 'verified_student' end::public.verification_status, null, 'test', null)
  from generate_series(1, 3) n;

set local role authenticated;
select pg_temp.act(3);
insert into _tap_out (line) select extensions.throws_ok(
  $q$insert into public.announcements (title, body) values ('Newscheck one', 'x')$q$, '42501', null,
  'a graduate who is not switched on cannot post');
insert into _tap_out (line) select extensions.throws_ok(
  format('insert into public.announcement_posters (user_id) values (%L)', pg_temp.person(3)), '42501', null,
  'nobody switches themselves on');
select pg_temp.act(1);
insert into _tap_out (line) select extensions.throws_ok(
  format('insert into public.announcement_posters (user_id) values (%L)', pg_temp.person(2)), '42501', null,
  'a student cannot be switched on');
insert into _tap_out (line) select extensions.lives_ok(
  format('insert into public.announcement_posters (user_id) values (%L)', pg_temp.person(3)), 'an admin switches a graduate on');
select pg_temp.act(3);
insert into _tap_out (line) select extensions.lives_ok(
  $q$insert into public.announcements (title, body) values ('Newscheck one', 'x')$q$, 'then the graduate posts');
insert into _tap_out (line) select extensions.throws_ok(
  format($q$insert into public.announcements (author_id, title, body) values (%L, 'Newscheck forged', 'x')$q$, pg_temp.person(1)),
  '42501', null, 'the author cannot be chosen');
select pg_temp.act(2);
insert into _tap_out (line) select extensions.is(
  (select count(*) from public.announcements where title like 'Newscheck%'), 1::bigint, 'a verified student reads it');
insert into _tap_out (line) select extensions.is(
  pg_temp.rows_changed($q$delete from public.announcements where title like 'Newscheck%'$q$), 0::bigint, 'and cannot delete it');
insert into _tap_out (line) select extensions.lives_ok(
  format($q$select public.send_report('announcement', %L, 'spam')$q$,
         (select id from public.announcements where title = 'Newscheck one')), 'and can report it');
select pg_temp.act(4);
insert into _tap_out (line) select extensions.is(
  (select count(*) from public.announcements where title like 'Newscheck%'), 0::bigint, 'an unverified account reads nothing');
select pg_temp.act(1);
insert into _tap_out (line) select extensions.is(
  pg_temp.rows_changed($q$delete from public.announcements where title like 'Newscheck%'$q$), 1::bigint, 'an admin deletes it');

select pg_temp.act(2);
insert into _tap_out (line) select extensions.throws_ok(
  $q$insert into public.push_subscriptions (endpoint, p256dh, auth_key)
     values ('https://169.254.169.254/x', repeat('a', 40), repeat('b', 16))$q$, '23514', null,
  'an address that is not a push service is refused');
insert into _tap_out (line) select extensions.lives_ok(
  $q$insert into public.push_subscriptions (endpoint, p256dh, auth_key)
     values ('https://fcm.googleapis.com/fcm/send/pushcheck', repeat('a', 40), repeat('b', 16))$q$, 'a push service is taken');
select pg_temp.act(3);
insert into _tap_out (line) select extensions.is(
  (select count(*) from public.push_subscriptions), 0::bigint, 'another member does not see it');
insert into _tap_out (line) select extensions.throws_ok(
  $q$select * from public.claim_pushes('x')$q$, '42501', null, 'members cannot claim pushes');
reset role;
insert into _tap_out (line) select extensions.throws_ok(
  $q$select * from public.claim_pushes('wrong')$q$, '42501', 'wrong secret', 'nor can a caller without the secret');
insert into public.notifications (user_id, kind, link, created_at)
values (pg_temp.person(2), 'request_accepted', '/sessions', now() + interval '1 second'),
       (pg_temp.person(2), 'request_accepted', '/sessions', now() - interval '1 hour');
insert into _tap_out (line) select extensions.is(
  (select count(*) from private.pushes_due() d join public.notifications n on n.id = d where n.user_id = pg_temp.person(2)),
  1::bigint, 'only what was made after they asked is due');
update public.notifications set read_at = now() where user_id = pg_temp.person(2);
insert into _tap_out (line) select extensions.is(
  (select count(*) from private.pushes_due() d join public.notifications n on n.id = d where n.user_id = pg_temp.person(2)),
  0::bigint, 'a read notice is not pushed');
delete from auth.users where id = pg_temp.person(2);
insert into _tap_out (line) select extensions.is(
  (select count(*) from public.push_subscriptions where endpoint like '%pushcheck'), 0::bigint,
  'subscriptions go with the account');

insert into _tap_out (line) select * from extensions.finish();
select line from _tap_out order by seq;
rollback;
