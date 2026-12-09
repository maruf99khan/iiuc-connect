-- =============================================================================
-- IIUC Connect — written help (task B3, D-077)
-- A verified member sends one question to a graduate who switched this on. The
-- graduate answers in writing, offers a time, suggests another graduate or says
-- not now. Only the two people read a request: no admin policy, on purpose.
-- Mentoring tables are not touched.
-- =============================================================================

create type public.help_kind as enum ('cv', 'interview', 'career', 'higher_study', 'project', 'other');
create type public.help_status as enum
  ('open', 'answered', 'time_offered', 'suggested', 'declined', 'expired', 'withdrawn');

-- 1. The switch ----------------------------------------------------------------
create table public.help_settings (
  id         uuid primary key default auth.uid() references public.profiles (id) on delete cascade,
  accepting  boolean not null default false,
  per_month  smallint not null default 4,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint help_settings_per_month check (per_month between 1 and 20)
);

create trigger help_settings_set_updated_at
  before update on public.help_settings
  for each row execute function private.set_updated_at();

-- 2. Requests ------------------------------------------------------------------
create table public.help_requests (
  id           uuid primary key default gen_random_uuid(),
  student_id   uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  graduate_id  uuid not null references public.profiles (id) on delete cascade,
  kind         public.help_kind not null,
  question_1   text not null,
  question_2   text,
  link         text,
  wants_talk   boolean not null default false,
  status       public.help_status not null default 'open',
  answer       text,
  -- Empty again if the suggested graduate deletes their account.
  suggested_id uuid references public.profiles (id) on delete set null,
  useful       boolean,
  created_at   timestamptz not null default now(),
  expires_at   timestamptz not null,
  closed_at    timestamptz,

  constraint help_not_self check (student_id <> graduate_id),
  constraint help_question_1 check (char_length(btrim(question_1)) >= 10 and char_length(question_1) <= 500),
  constraint help_question_2 check (question_2 is null
    or (char_length(btrim(question_2)) >= 10 and char_length(question_2) <= 500)),
  constraint help_link check (link is null or (char_length(link) <= 300 and link ~* '^https://[^[:space:]]+$')),
  constraint help_answer check (answer is null
    or (char_length(btrim(answer)) >= 10 and char_length(answer) <= 2000)),
  constraint help_answer_iff_answered check ((status = 'answered') = (answer is not null)),
  constraint help_suggestion_only_suggested check (suggested_id is null or status = 'suggested'),
  constraint help_closed_iff_not_open check ((status = 'open') = (closed_at is null)),
  constraint help_useful_after_help check (useful is null or status in ('answered', 'time_offered', 'suggested'))
);

create unique index help_one_open_per_pair
  on public.help_requests (student_id, graduate_id) where status = 'open';
create index help_student_idx on public.help_requests (student_id, created_at);
create index help_graduate_idx on public.help_requests (graduate_id, created_at);
create index help_suggested_idx on public.help_requests (suggested_id);
create index help_expiry_idx on public.help_requests (expires_at) where status = 'open';

-- 3. Rules ---------------------------------------------------------------------
-- A graduate who can be asked, or suggested: switched on, verified and visible.
create function private.takes_help(p_graduate uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.help_settings h
      join public.profiles p on p.id = h.id
     where h.id = p_graduate
       and h.accepting
       and p.affiliation = 'alumni'
       and p.verification_status in ('verified_alumni', 'trusted_member')
       and p.visibility <> 'private');
$$;

-- What counts towards a graduate's number: this month in Dhaka, withdrawn ones not.
create function private.help_this_month(p_graduate uuid)
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
  select count(*) from public.help_requests r
   where r.graduate_id = p_graduate
     and r.status <> 'withdrawn'
     and r.created_at >= date_trunc('month', now() at time zone 'Asia/Dhaka') at time zone 'Asia/Dhaka';
$$;

-- A student cannot read others' requests, so the button asks here: off, open or full.
create function public.help_state(p_graduate uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when not private.is_verified() or not private.takes_help(p_graduate) then 'off'
    when private.help_this_month(p_graduate)
         >= (select h.per_month from public.help_settings h where h.id = p_graduate) then 'full'
    else 'open'
  end;
$$;

create function private.help_before_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_per_month smallint;
begin
  -- Before anything is looked up, so a refusal tells an outsider nothing.
  if (select auth.uid()) is not null and not private.is_verified() then
    raise exception 'not for you' using errcode = '42501';
  end if;
  -- Nobody asks without a name.
  if exists (select 1 from public.profiles p where p.id = new.student_id and p.visibility = 'private') then
    raise exception 'let graduates see who you are first' using errcode = '55000';
  end if;
  -- One request at a time from a student, and to a graduate, so counts hold when
  -- two arrive together. Student first, always.
  perform pg_advisory_xact_lock(hashtextextended('help:' || new.student_id::text, 0));
  -- What ran out is closed now, so it does not count until the hourly job comes.
  update public.help_requests set status = 'expired'
   where student_id = new.student_id and status = 'open' and expires_at <= now();
  select h.per_month into v_per_month from public.help_settings h where h.id = new.graduate_id for update;
  if not private.takes_help(new.graduate_id) then
    raise exception 'this graduate is not taking written requests' using errcode = '22023';
  end if;

  new.status       := 'open';
  new.answer       := null;
  new.suggested_id := null;
  new.useful       := null;
  new.created_at   := clock_timestamp();
  new.expires_at   := new.created_at + interval '7 days';
  new.closed_at    := null;

  if (select count(*) from public.help_requests r
       where r.student_id = new.student_id and r.status = 'open') >= 3 then
    raise exception 'at most 3 open requests' using errcode = '54000';
  end if;
  -- Withdrawing frees the graduate's place, so asking again and again is stopped here.
  if (select count(*) from public.help_requests r
       where r.student_id = new.student_id and r.graduate_id = new.graduate_id
         and r.created_at >= date_trunc('month', now() at time zone 'Asia/Dhaka') at time zone 'Asia/Dhaka') >= 2 then
    raise exception 'at most 2 requests to one graduate in a month' using errcode = '54000';
  end if;
  if private.help_this_month(new.graduate_id) >= v_per_month then
    raise exception 'this graduate is full this month' using errcode = '53400';
  end if;
  return new;
end;
$$;

-- The state machine. Policy decides who may attempt a change; this decides what
-- is legal and who is allowed to make each move.
create function private.help_before_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor uuid := (select auth.uid());
begin
  if new.student_id is distinct from old.student_id
     or new.graduate_id is distinct from old.graduate_id
     or new.kind is distinct from old.kind
     or new.question_1 is distinct from old.question_1
     or new.question_2 is distinct from old.question_2
     or new.link is distinct from old.link
     or new.wants_talk is distinct from old.wants_talk
     or new.created_at is distinct from old.created_at
     or new.expires_at is distinct from old.expires_at then
    raise exception 'a request cannot be edited' using errcode = '22023';
  end if;

  if new.status = old.status then
    if new.answer is distinct from old.answer or new.closed_at is distinct from old.closed_at then
      raise exception 'an answer cannot be changed' using errcode = '22023';
    end if;
    -- Only the cascade from a deleted account empties a suggestion.
    if new.suggested_id is distinct from old.suggested_id
       and (new.suggested_id is not null
            or exists (select 1 from public.profiles p where p.id = old.suggested_id)) then
      raise exception 'a suggestion cannot be changed' using errcode = '22023';
    end if;
    if new.useful is distinct from old.useful
       and (actor is distinct from old.student_id or old.useful is not null or new.useful is null) then
      raise exception 'only the student says once whether it was useful' using errcode = '22023';
    end if;
    return new;
  end if;

  if old.status <> 'open' then
    raise exception 'this request is closed' using errcode = '22023';
  end if;
  if new.useful is not null then
    raise exception 'say whether it was useful afterwards' using errcode = '22023';
  end if;

  if new.status in ('answered', 'time_offered', 'suggested', 'declined') then
    if actor is distinct from old.graduate_id then
      raise exception 'only the graduate can answer' using errcode = '22023';
    end if;
    if old.expires_at <= now() then
      raise exception 'this request has expired' using errcode = '22023';
    end if;
    if new.status = 'time_offered' and not exists (
         select 1 from public.mentor_profiles m where m.id = old.graduate_id and m.accepting_requests) then
      raise exception 'open sessions first' using errcode = '22023';
    end if;
    if new.status = 'suggested'
       and (new.suggested_id is null
            or new.suggested_id in (old.student_id, old.graduate_id)
            or not private.takes_help(new.suggested_id)) then
      raise exception 'suggest another graduate who takes written requests' using errcode = '22023';
    end if;
  elsif new.status = 'withdrawn' then
    -- The student, or the suspension of either person.
    if actor is distinct from old.student_id
       and not private.is_suspended(old.student_id) and not private.is_suspended(old.graduate_id) then
      raise exception 'only the student can withdraw' using errcode = '22023';
    end if;
  elsif new.status = 'expired' then
    -- The scheduled job, or the sender's next request (from inside its trigger).
    if old.expires_at > now() or (actor is not null and pg_trigger_depth() < 2) then
      raise exception 'a request expires only by itself, after its time' using errcode = '22023';
    end if;
  else
    raise exception 'invalid change' using errcode = '22023';
  end if;

  new.closed_at := now();
  return new;
end;
$$;

create trigger help_requests_before_insert
  before insert on public.help_requests
  for each row execute function private.help_before_insert();
create trigger help_requests_before_update
  before update on public.help_requests
  for each row execute function private.help_before_update();

-- 4. Notices -------------------------------------------------------------------
create function private.notify_help()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    perform private.notify(new.graduate_id, 'help_received', '/sessions');
  elsif new.status is distinct from old.status then
    if new.status = 'withdrawn' then
      -- Whoever did not cause it: the student if the graduate was suspended.
      perform private.notify(
        case when private.is_suspended(new.graduate_id) then new.student_id else new.graduate_id end,
        'help_withdrawn', '/sessions');
    else
      perform private.notify(new.student_id, ('help_' || new.status)::public.notification_kind, '/sessions');
    end if;
  end if;
  return null;
end;
$$;

create trigger help_requests_notify
  after insert or update on public.help_requests
  for each row execute function private.notify_help();

-- 5. Suspension closes what is open, from either side.
create function private.close_help_on_suspension()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.help_requests set status = 'withdrawn'
   where status = 'open' and (student_id = new.id or graduate_id = new.id);
  return null;
end;
$$;

create trigger profiles_close_help
  after update of verification_status on public.profiles
  for each row when (new.verification_status = 'suspended' and old.verification_status <> 'suspended')
  execute function private.close_help_on_suspension();

-- 6. Expiry --------------------------------------------------------------------
create function private.expire_help_requests()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare n integer;
begin
  update public.help_requests set status = 'expired' where status = 'open' and expires_at <= now();
  get diagnostics n = row_count;
  return n;
end;
$$;

select cron.schedule('expire-help-requests', '20 * * * *', 'select private.expire_help_requests()');

-- 7. Reports: a written request is a way of dealing with someone too -------------
-- As in the reports migration, with one more line under "someone hidden".
create or replace function public.send_report(
  p_kind   public.report_kind,
  p_target uuid,
  p_reason public.report_reason,
  p_note   text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := (select auth.uid());
  v_note text := nullif(btrim(coalesce(p_note, '')), '');
  v_owner uuid;
  v_text text;
begin
  -- One at a time for each member, so two sent together cannot pass the limits.
  perform 1 from public.profiles p where p.id = v_me for no key update;
  if not private.is_verified() then
    raise exception 'not for you' using errcode = '42501';
  end if;
  if p_kind is null or p_reason is null then
    raise exception 'choose a reason' using errcode = '22023';
  end if;
  if char_length(v_note) > 1000 then
    raise exception 'too long' using errcode = '22023';
  end if;
  if p_reason = 'other' and v_note is null then
    raise exception 'say what is wrong' using errcode = '22023';
  end if;

  if p_kind = 'member' then
    -- Also someone hidden whom they deal with: they read each other's words there.
    select p.id, concat_ws(E'\n', p.full_name, p.headline, nullif(concat_ws(', ', p.job_title, p.company), ''), p.bio,
                           p.linkedin_url, p.portfolio_url, p.github_url,
                           (select m.bio from public.mentor_profiles m where m.id = p.id))
      into v_owner, v_text
      from public.profiles p
     where p.id = p_target
       and (p.id = v_me
            or (p.visibility <> 'private' and p.verification_status in ('verified_student', 'verified_alumni', 'trusted_member'))
            or exists (select 1 from public.mentorship_requests r
                        where (r.mentee_id = v_me and r.mentor_id = p.id) or (r.mentor_id = v_me and r.mentee_id = p.id))
            or exists (select 1 from public.job_applications a join public.jobs j on j.id = a.job_id
                        where (a.applicant_id = v_me and j.poster_id = p.id) or (j.poster_id = v_me and a.applicant_id = p.id))
            or exists (select 1 from public.help_requests h
                        where (h.student_id = v_me and h.graduate_id = p.id) or (h.graduate_id = v_me and h.student_id = p.id)));
  elsif p_kind = 'job' then
    select j.poster_id, concat_ws(E'\n', j.title, concat_ws(', ', j.company, j.location), j.description)
      into v_owner, v_text
      from public.jobs j
     where j.id = p_target and (j.status = 'active' or j.poster_id = v_me);
  else
    -- An event outlives its organiser's account; then there is nobody to report.
    select e.organiser_id, concat_ws(E'\n', e.title, e.topic, e.speaker, e.place,
                                     (select l.url from public.event_links l where l.event_id = e.id), e.description)
      into v_owner, v_text
      from public.events e
     where e.id = p_target
       and e.organiser_id is not null
       and (e.organiser_id = v_me
            or (e.status in ('approved', 'cancelled') and e.approved_at is not null
                and (private.is_admin()
                     or private.in_audience(e.audience, e.department, e.batch, e.section_letter, e.section_gender))));
  end if;
  if v_owner is null then
    raise exception 'not for you' using errcode = '42501';
  end if;
  if v_owner = v_me then
    raise exception 'your own' using errcode = '22023';
  end if;
  if exists (select 1 from public.reports r
              where r.reporter_id = v_me and r.kind = p_kind and r.target_id = p_target and r.closed_at is null) then
    raise exception 'already reported' using errcode = '22023';
  end if;
  if (select count(*) from public.reports r
       where r.reporter_id = v_me and r.created_at > now() - interval '24 hours') >= 10 then
    raise exception 'too many reports' using errcode = '54000';
  end if;

  insert into public.reports (reporter_id, reported_id, kind, target_id, reason, note, snapshot)
  values (v_me, v_owner, p_kind, p_target, p_reason, v_note, v_text);
  perform private.alert_admins('report_waiting', '/admin/reports', v_owner, interval '1 hour');
end;
$$;

-- 8. Rights --------------------------------------------------------------------
revoke all on function private.takes_help(uuid) from public;
revoke all on function private.help_this_month(uuid) from public;
revoke all on function private.help_before_insert() from public;
revoke all on function private.help_before_update() from public;
revoke all on function private.notify_help() from public;
revoke all on function private.close_help_on_suspension() from public;
revoke all on function private.expire_help_requests() from public;
revoke all on function public.help_state(uuid) from public, anon;
grant execute on function public.help_state(uuid) to authenticated;

revoke all on public.help_settings, public.help_requests from anon, authenticated;
grant select on public.help_settings, public.help_requests to authenticated;
grant insert (accepting, per_month) on public.help_settings to authenticated;
grant update (accepting, per_month) on public.help_settings to authenticated;
grant insert (graduate_id, kind, question_1, question_2, link, wants_talk) on public.help_requests to authenticated;
grant update (status, answer, suggested_id, useful) on public.help_requests to authenticated;

alter table public.help_settings enable row level security;
alter table public.help_requests enable row level security;

-- As mentor_profiles: your own, or those of members you can see.
create policy help_settings_select on public.help_settings for select to authenticated
  using (
    id = (select auth.uid())
    or ((select private.is_verified())
        and exists (select 1 from public.profiles p where p.id = help_settings.id))
  );
create policy help_settings_insert on public.help_settings for insert to authenticated
  with check (id = (select auth.uid()) and (select private.is_verified_alumni()));
create policy help_settings_update on public.help_settings for update to authenticated
  using (id = (select auth.uid()) and (select private.is_verified_alumni()))
  with check (id = (select auth.uid()) and (select private.is_verified_alumni()));

create policy help_requests_select on public.help_requests for select to authenticated
  using ((select auth.uid()) in (student_id, graduate_id) and (select private.is_verified()));
create policy help_requests_insert on public.help_requests for insert to authenticated
  with check (student_id = (select auth.uid()) and (select private.is_verified()));
create policy help_requests_update on public.help_requests for update to authenticated
  using ((select auth.uid()) in (student_id, graduate_id) and (select private.is_verified()))
  with check ((select auth.uid()) in (student_id, graduate_id) and (select private.is_verified()));

create policy help_settings_not_suspended on public.help_settings as restrictive for all to authenticated
  using (not (select private.is_suspended((select auth.uid()))))
  with check (not (select private.is_suspended((select auth.uid()))));
create policy help_requests_not_suspended on public.help_requests as restrictive for all to authenticated
  using (not (select private.is_suspended((select auth.uid()))))
  with check (not (select private.is_suspended((select auth.uid()))));
