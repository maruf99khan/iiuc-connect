-- Future sender deletions keep the position in the thread, never its text.
-- NOT VALID leaves historic rows untouched. Until separately remediated,
-- legacy deletions containing text must never reach a member's client.
alter table public.chat_messages
  drop constraint chat_messages_body,
  add constraint chat_messages_body check (
    case when removed_at is null and deleted_at is null
      then char_length(body) between 1 and 1000
      else body = '' and (removed_at is null or deleted_at is null)
    end
  ) not valid;

comment on column public.chat_messages.deleted_at is
  'Set by delete_chat_message together with wiping the body. Existing report snapshots are retained.';

revoke insert, update, delete on public.chat_messages from public, anon, authenticated;
drop policy if exists chat_messages_delete_own on public.chat_messages;
alter policy chat_messages_select_group on public.chat_messages
  using (
    private.in_chat(department, batch, section_letter, section_gender)
    and (deleted_at is null or body = '')
    and (removed_at is null or body = '')
  );

create or replace function public.delete_chat_message(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
begin
  if v_uid is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  if (select private.is_suspended(v_uid)) then
    raise exception 'not for you' using errcode = '42501';
  end if;

  update public.chat_messages
     set body = '',
         deleted_at = now()
   where id = p_id
     and sender_id = v_uid
     and deleted_at is null
     and removed_at is null
     and private.in_chat(department, batch, section_letter, section_gender);

  if not found then
    raise exception 'message not found or not yours' using errcode = '42501';
  end if;
end;
$$;

revoke all on function public.delete_chat_message(uuid) from public, anon;
grant execute on function public.delete_chat_message(uuid) to authenticated;

-- Exclude soft-deleted messages from unread checks.
create or replace function public.chat_unread()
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
         and m.deleted_at is null
         and m.created_at > coalesce((select s.seen_at from public.chat_seen s
                                       where s.user_id = (select auth.uid()) and s.kind::text = k.kind), '-infinity')
    ) as yes
    from (values ('section'), ('batch')) k(kind)
  )
  select bool_or(yes) filter (where kind = 'section'), bool_or(yes) filter (where kind = 'batch') from fresh;
$$;

-- Keep the full announcements-aware reporting contract.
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
     where m.id = p_target and m.removed_at is null and m.deleted_at is null
       and private.in_chat(m.department, m.batch, m.section_letter, m.section_gender);
  elsif p_kind = 'announcement' then
    select a.author_id, concat_ws(E'\n', a.title, a.body)
      into v_owner, v_text
      from public.announcements a
     where a.id = p_target;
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

create or replace function public.remove_reported_message(p_report uuid, p_note text)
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
  update public.chat_messages set body = '', removed_at = now() where id = r.target_id and removed_at is null and deleted_at is null;
  if not found then
    raise exception 'already gone' using errcode = 'P0002';
  end if;
end;
$$;
