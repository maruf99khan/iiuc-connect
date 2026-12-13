-- =============================================================================
-- IIUC Connect — phone alerts (task E7, D-082)
--
-- The same notices the app already shows, pushed to a browser that asked. pg_cron
-- calls the Edge Function send-push, as it does for emails (D-062).
-- =============================================================================
create table public.push_subscriptions (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  -- The server posts to this address, so only the browsers' own push services are taken.
  endpoint   text not null unique check (
    char_length(endpoint) <= 1000 and endpoint ~
    '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)/[^[:space:]]+$'),
  p256dh     text not null check (char_length(p256dh) between 20 and 200),
  auth_key   text not null check (char_length(auth_key) between 8 and 100),
  created_at timestamptz not null default now()
);
create index push_subscriptions_user_idx on public.push_subscriptions (user_id);

create function private.limit_push_subscriptions()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- A member has a few devices; the oldest makes room.
  delete from public.push_subscriptions s
   where s.id in (select x.id from public.push_subscriptions x where x.user_id = new.user_id
                   order by x.created_at desc offset 4);
  new.created_at := now();
  return new;
end;
$$;
revoke all on function private.limit_push_subscriptions() from public;
create trigger push_subscriptions_limit before insert on public.push_subscriptions
  for each row execute function private.limit_push_subscriptions();

revoke all on public.push_subscriptions from anon, authenticated;
grant select, delete on public.push_subscriptions to authenticated;
grant insert (endpoint, p256dh, auth_key) on public.push_subscriptions to authenticated;
alter table public.push_subscriptions enable row level security;
create policy push_subscriptions_select_own on public.push_subscriptions for select to authenticated
  using (user_id = (select auth.uid()));
create policy push_subscriptions_insert_own on public.push_subscriptions for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy push_subscriptions_delete_own on public.push_subscriptions for delete to authenticated
  using (user_id = (select auth.uid()));
create policy push_subscriptions_not_suspended on public.push_subscriptions as restrictive for all to authenticated
  using (not (select private.is_suspended((select auth.uid()))))
  with check (not (select private.is_suspended((select auth.uid()))));

alter table public.notifications add column pushed_at timestamptz;
create index notifications_unpushed_idx on public.notifications (created_at) where pushed_at is null;

-- Unread notices of the last day, for browsers that had already asked when they were made.
create function private.pushes_due()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select n.id from public.notifications n
   where n.pushed_at is null and n.read_at is null
     and n.created_at > now() - interval '1 day'
     and not private.is_suspended(n.user_id)
     and exists (select 1 from public.push_subscriptions s
                  where s.user_id = n.user_id and s.created_at <= n.created_at);
$$;
revoke all on function private.pushes_due() from public;

-- Marked as it is handed out: an alert lost to a failure is better than one repeated,
-- and the notice is still in the app.
create function public.claim_pushes(p_secret text, p_limit integer default 20)
returns table (endpoint text, p256dh text, auth_key text, kind public.notification_kind, link text)
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.check_email_secret(p_secret);
  return query
    with taken as (
      update public.notifications n set pushed_at = now()
       where n.id in (select x.id from public.notifications x
                       where x.id in (select private.pushes_due())
                       order by x.created_at limit greatest(0, least(p_limit, 50))
                       for update skip locked)
      returning n.user_id, n.kind, n.link, n.created_at
    )
    select s.endpoint, s.p256dh, s.auth_key, t.kind, t.link
      from taken t
      join public.push_subscriptions s on s.user_id = t.user_id and s.created_at <= t.created_at;
end;
$$;

-- A push service says an address is gone.
create function public.drop_push_subscription(p_secret text, p_endpoint text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.check_email_secret(p_secret);
  delete from public.push_subscriptions s where s.endpoint = p_endpoint;
end;
$$;

create function private.run_push_job()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_url text;
  v_secret text;
begin
  select s.decrypted_secret into v_url from vault.decrypted_secrets s where s.name = 'push_job_url';
  select s.decrypted_secret into v_secret from vault.decrypted_secrets s where s.name = 'email_job_secret';
  if v_url is null or v_secret is null or not exists (select 1 from private.pushes_due()) then
    return;
  end if;
  perform net.http_post(
    url := v_url,
    body := '{}'::jsonb,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-job-secret', v_secret),
    timeout_milliseconds := 60000);
end;
$$;

revoke all on function private.run_push_job() from public;
revoke all on function public.claim_pushes(text, integer) from public, anon, authenticated;
revoke all on function public.drop_push_subscription(text, text) from public, anon, authenticated;
grant execute on function public.claim_pushes(text, integer) to service_role;
grant execute on function public.drop_push_subscription(text, text) to service_role;

select cron.schedule('send-push', '*/5 * * * *', 'select private.run_push_job()');
