-- =============================================================================
-- IIUC Connect — a cap on files per member, and old notices go (audit, 10 Dec)
--
-- Until now any signed-in member could call the Storage API directly and upload as many
-- files as they liked: 5 MB evidence files (no verified status needed) and 2 MB CVs. The
-- free quota is 1 GB and the nightly job removes unreferenced files in batches, so one
-- person could fill it and make real uploads fail. The insert rules now ask a function
-- that counts the member's files. A function, because a rule that selects from
-- storage.objects while guarding storage.objects loops on itself.
-- Real use needs far fewer: one claim holds one document, an application one CV.
--
-- Notifications were never deleted. Anything older than 90 days goes, read or not.
-- =============================================================================
create function private.may_upload(p_bucket text, p_max integer)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select count(*) from storage.objects o
           where o.bucket_id = p_bucket
             and (storage.foldername(o.name))[1] = (select auth.uid())::text) < p_max;
$$;
revoke all on function private.may_upload(text, integer) from public;
grant execute on function private.may_upload(text, integer) to authenticated, service_role;

alter policy verification_documents_upload_own on storage.objects
  with check (
    bucket_id = 'verification-documents'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select private.may_upload('verification-documents', 15))
  );

alter policy application_cvs_upload_own on storage.objects
  with check (
    bucket_id = 'application-cvs'
    and (select private.is_verified())
    and name ~ ('^' || (select auth.uid())::text
                || '/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.pdf$')
    and (select private.may_upload('application-cvs', 40))
  );

create function private.delete_old_notifications()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.notifications where created_at < now() - interval '90 days';
$$;
revoke all on function private.delete_old_notifications() from public;

select cron.schedule('delete-old-notifications', '40 21 * * *', 'select private.delete_old_notifications()');
