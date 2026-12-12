-- =============================================================================
-- IIUC Connect — group chat, men and women apart (task E3, D-080)
--
-- Each member with a confirmed section (D-060) has two groups: the section, and the
-- members of the batch whose section has the same letter M or F. Nobody joins or
-- picks one. The database sets the sender, the group and the time.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Tables
-- -----------------------------------------------------------------------------
create table public.chat_messages (
  id             uuid primary key default gen_random_uuid(),
  sender_id      uuid not null references public.profiles (id) on delete cascade,
  department     text not null,
  batch          text not null,
  section_letter text check (section_letter ~ '^[A-Z]$'),
  section_gender text not null check (section_gender in ('M', 'F')),
  body           text not null,
  created_at     timestamptz not null default clock_timestamp(),
  removed_at     timestamptz,

  constraint chat_messages_body check (
    case when removed_at is null then char_length(body) between 1 and 1000 else body = '' end)
);
comment on table public.chat_messages is
  'Written only by send_chat_message. Without a section letter it is for the men or the women of the batch.';
comment on column public.chat_messages.removed_at is
  'Set by an admin. The text is wiped with it, because row security cannot hide a column.';
create index chat_messages_group_idx
  on public.chat_messages (department, batch, section_gender, section_letter, created_at desc);
create index chat_messages_sender_idx on public.chat_messages (sender_id);
create index chat_messages_created_idx on public.chat_messages (created_at);

create table public.chat_seen (
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind    public.audience_kind not null check (kind in ('section', 'batch')),
  seen_at timestamptz not null,
  primary key (user_id, kind)
);

-- Kept apart from the messages: whoever deletes a message has still sent it.
create table private.chat_sends (
  sender_id uuid not null references public.profiles (id) on delete cascade,
  sent_at   timestamptz not null
);
create index chat_sends_idx on private.chat_sends (sender_id, sent_at);
revoke all on private.chat_sends from public;

-- -----------------------------------------------------------------------------
-- 2. Who belongs
-- -----------------------------------------------------------------------------
-- The shared rule of D-060 decides about the section and the batch. The batch
-- audience mixes men and women, so for the batch the letter is checked as well.
create function private.in_chat(p_department text, p_batch text, p_section_letter text, p_section_gender text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when p_section_letter is not null
      then private.in_audience('section', p_department, p_batch, p_section_letter, p_section_gender)
    else private.in_audience('batch', p_department, p_batch, null, null)
         and exists (select 1 from public.member_sections ms
                      where ms.user_id = (select auth.uid()) and ms.section_gender = p_section_gender)
  end;
$$;
revoke all on function private.in_chat(text, text, text, text) from public;
grant execute on function private.in_chat(text, text, text, text) to authenticated;

revoke all on public.chat_messages, public.chat_seen from anon, authenticated;
grant select, delete on public.chat_messages to authenticated;
grant select on public.chat_seen to authenticated;
alter table public.chat_messages enable row level security;
alter table public.chat_seen enable row level security;

create policy chat_messages_select_group on public.chat_messages for select to authenticated
  using (private.in_chat(department, batch, section_letter, section_gender));
create policy chat_messages_delete_own on public.chat_messages for delete to authenticated
  using (sender_id = (select auth.uid()) and removed_at is null);
create policy chat_seen_select_own on public.chat_seen for select to authenticated
  using (user_id = (select auth.uid()));

create policy chat_messages_not_suspended on public.chat_messages as restrictive for all to authenticated
  using (not (select private.is_suspended((select auth.uid()))))
  with check (not (select private.is_suspended((select auth.uid()))));
create policy chat_seen_not_suspended on public.chat_seen as restrictive for all to authenticated
  using (not (select private.is_suspended((select auth.uid()))))
  with check (not (select private.is_suspended((select auth.uid()))));

-- -----------------------------------------------------------------------------
-- 3. Writing
-- -----------------------------------------------------------------------------
create function public.send_chat_message(p_kind public.audience_kind, p_body text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := (select auth.uid());
  v_body text := btrim(coalesce(p_body, ''), E' \t\r\n');
  v_now timestamptz;
  v_id uuid;
  g record;
begin
  -- One at a time for each member, so two sent together cannot pass the limits, and
  -- not while an admin is moving or suspending them: what follows is read afterwards.
  perform 1 from public.profiles p where p.id = v_me for no key update;
  if not private.is_verified() then
    raise exception 'not for you' using errcode = '42501';
  end if;
  if p_kind is null or p_kind not in ('section', 'batch') then
    raise exception 'choose a group' using errcode = '22023';
  end if;
  -- Also refused when nothing in it can be seen, such as a zero-width space.
  if char_length(v_body) > 1000 or v_body !~ '[^\s\u00A0\u200B-\u200F\u2060\u2800\u3164\uFEFF]' then
    raise exception 'write 1 to 1,000 characters' using errcode = '22023';
  end if;
  select p.department, p.batch, p.visibility, ms.section_letter, ms.section_gender into g
    from public.profiles p
    join public.member_sections ms on ms.user_id = p.id
   where p.id = v_me and p.department is not null and p.batch is not null;
  if not found then
    raise exception 'no confirmed section' using errcode = '42501';
  end if;
  if g.visibility = 'private' then
    raise exception 'let members see who you are first' using errcode = '55000';
  end if;

  v_now := clock_timestamp();
  delete from private.chat_sends s where s.sender_id = v_me and s.sent_at <= v_now - interval '24 hours';
  if (select count(*) from private.chat_sends s where s.sender_id = v_me) >= 200 then
    raise exception 'too many today' using errcode = '54000';
  end if;
  if (select count(*) from private.chat_sends s
       where s.sender_id = v_me and s.sent_at > v_now - interval '1 minute') >= 10 then
    raise exception 'too fast' using errcode = '54000';
  end if;

  insert into private.chat_sends (sender_id, sent_at) values (v_me, v_now);
  insert into public.chat_messages (sender_id, department, batch, section_letter, section_gender, body, created_at)
  values (v_me, g.department, g.batch, case when p_kind = 'section' then g.section_letter end, g.section_gender, v_body, v_now)
  returning id into v_id;
  return v_id;
end;
$$;

-- -----------------------------------------------------------------------------
-- 4. New since they last looked
-- -----------------------------------------------------------------------------
create function public.mark_chat_seen(p_kind public.audience_kind)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.is_verified() then
    raise exception 'not for you' using errcode = '42501';
  end if;
  if p_kind is null or p_kind not in ('section', 'batch') then
    raise exception 'choose a group' using errcode = '22023';
  end if;
  insert into public.chat_seen (user_id, kind, seen_at) values ((select auth.uid()), p_kind, clock_timestamp())
  on conflict (user_id, kind) do update set seen_at = excluded.seen_at;
end;
$$;

-- As the caller, so row security decides what counts.
create function public.chat_unread()
returns table (section_new boolean, batch_new boolean)
language sql
stable
security invoker
set search_path = ''
as $$
  with g as (select * from public.my_groups()),
  fresh as (
    select k.kind, exists (
      select 1 from public.chat_messages m, g
       where m.department = g.department and m.batch = g.batch and m.section_gender = g.section_gender
         and m.section_letter is not distinct from case when k.kind = 'section' then g.section_letter end
         and m.sender_id <> (select auth.uid())
         and m.removed_at is null
         and m.created_at > coalesce((select s.seen_at from public.chat_seen s
                                       where s.user_id = (select auth.uid()) and s.kind::text = k.kind), '-infinity')
    ) as yes
    from (values ('section'), ('batch')) k(kind)
  )
  select bool_or(yes) filter (where kind = 'section'), bool_or(yes) filter (where kind = 'batch') from fresh;
$$;

-- -----------------------------------------------------------------------------
-- 5. Reports. As before, plus a message the reporter can read.
-- -----------------------------------------------------------------------------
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
  elsif p_kind = 'message' then
    -- The first three lines are who, where and what; the admin sees no more than this.
    select m.sender_id, concat_ws(E'\n', coalesce(regexp_replace(p.full_name, '\s+', ' ', 'g'), 'A member'),
                                  'Batch ' || m.batch
                                  || case when m.section_letter is null
                                          then case m.section_gender when 'F' then ', women' else ', men' end
                                          else ', Section ' || m.section_letter
                                               || case m.section_gender when 'F' then ' (female)' else ' (male)' end end
                                  || ' · ' || to_char(m.created_at at time zone 'Asia/Dhaka', 'DD Mon YYYY, HH24:MI'),
                                  m.body)
      into v_owner, v_text
      from public.chat_messages m
      join public.profiles p on p.id = m.sender_id
     where m.id = p_target and m.removed_at is null
       and private.in_chat(m.department, m.batch, m.section_letter, m.section_gender);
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

-- Removes the message and closes the report in one step. close_report refuses everyone
-- but an admin, a report about the admin, a missing note, and one already closed.
create function public.remove_reported_message(p_report uuid, p_note text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  r public.reports%rowtype;
begin
  perform public.close_report(p_report, p_note);
  select * into r from public.reports x where x.id = p_report;
  if r.kind <> 'message' then
    raise exception 'not about a message' using errcode = '22023';
  end if;
  update public.chat_messages set body = '', removed_at = now() where id = r.target_id and removed_at is null;
  if not found then
    raise exception 'already gone' using errcode = 'P0002';
  end if;
end;
$$;

revoke all on function public.send_chat_message(public.audience_kind, text) from public, anon;
revoke all on function public.mark_chat_seen(public.audience_kind) from public, anon;
revoke all on function public.chat_unread() from public, anon;
revoke all on function public.remove_reported_message(uuid, text) from public, anon;
grant execute on function public.send_chat_message(public.audience_kind, text) to authenticated;
grant execute on function public.mark_chat_seen(public.audience_kind) to authenticated;
grant execute on function public.chat_unread() to authenticated;
grant execute on function public.remove_reported_message(uuid, text) to authenticated;

-- -----------------------------------------------------------------------------
-- 6. Every night
-- -----------------------------------------------------------------------------
create function private.delete_old_messages()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.chat_messages where created_at < now() - interval '180 days';
  delete from private.chat_sends where sent_at < now() - interval '24 hours';
$$;
revoke all on function private.delete_old_messages() from public;
select cron.schedule('delete-old-messages', '50 21 * * *', 'select private.delete_old_messages()');
