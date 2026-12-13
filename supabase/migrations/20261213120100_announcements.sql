-- =============================================================================
-- IIUC Connect — announcements (task E6, D-082)
--
-- One list that every verified member reads. Admins post, and so do the graduates an
-- admin has switched on. No comments and no replies, so men and women are not mixed
-- in talk. The author or an admin deletes; members report.
-- =============================================================================
create table public.announcements (
  id         uuid primary key default gen_random_uuid(),
  author_id  uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  title      text not null check (char_length(btrim(title)) between 3 and 120),
  body       text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index announcements_created_idx on public.announcements (created_at desc);
create index announcements_author_idx on public.announcements (author_id, created_at);

create table public.announcement_posters (
  user_id  uuid primary key references public.profiles (id) on delete cascade,
  added_by uuid default auth.uid() references public.profiles (id) on delete set null,
  added_at timestamptz not null default now()
);
create index announcement_posters_added_by_idx on public.announcement_posters (added_by);

-- A switched-on member posts only while they are a verified graduate.
create function private.can_announce()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not private.is_suspended((select auth.uid()))
     and (private.is_admin()
          or (private.is_verified()
              and exists (select 1 from public.announcement_posters a
                            join public.profiles p on p.id = a.user_id
                           where a.user_id = (select auth.uid()) and p.affiliation = 'alumni')));
$$;
revoke all on function private.can_announce() from public;
grant execute on function private.can_announce() to authenticated;

create function private.limit_announcements()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- One at a time for each author, so two sent together cannot pass the limit.
  perform 1 from public.profiles p where p.id = new.author_id for no key update;
  -- shortcut: a deleted announcement stops counting; authors are chosen by an admin.
  if (select count(*) from public.announcements a
       where a.author_id = new.author_id and a.created_at > now() - interval '24 hours') >= 5 then
    raise exception 'too many today' using errcode = '54000';
  end if;
  new.created_at := now();
  return new;
end;
$$;
revoke all on function private.limit_announcements() from public;
create trigger announcements_limit before insert on public.announcements
  for each row execute function private.limit_announcements();

revoke all on public.announcements, public.announcement_posters from anon, authenticated;
grant select, delete on public.announcements to authenticated;
grant insert (title, body) on public.announcements to authenticated;
grant select, delete on public.announcement_posters to authenticated;
grant insert (user_id) on public.announcement_posters to authenticated;
alter table public.announcements enable row level security;
alter table public.announcement_posters enable row level security;

create policy announcements_select on public.announcements for select to authenticated
  using ((select private.is_verified()) or (select private.is_admin()));
create policy announcements_insert on public.announcements for insert to authenticated
  with check (author_id = (select auth.uid()) and (select private.can_announce()));
create policy announcements_delete on public.announcements for delete to authenticated
  using (author_id = (select auth.uid()) or (select private.is_admin()));
create policy announcements_not_suspended on public.announcements as restrictive for all to authenticated
  using (not (select private.is_suspended((select auth.uid()))))
  with check (not (select private.is_suspended((select auth.uid()))));

create policy announcement_posters_select on public.announcement_posters for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));
create policy announcement_posters_insert on public.announcement_posters for insert to authenticated
  with check ((select private.is_admin())
    and exists (select 1 from public.profiles p where p.id = user_id and p.affiliation = 'alumni'
                  and p.verification_status in ('verified_alumni', 'trusted_member')));
create policy announcement_posters_delete on public.announcement_posters for delete to authenticated
  using ((select private.is_admin()));

-- Reports. As before, plus an announcement.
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
