-- Soft-delete for sender-deleted chat messages so the thread shows "This message was deleted".

alter table public.chat_messages
  add column if not exists deleted_at timestamptz;

create or replace function public.delete_chat_message(p_id uuid)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;

  update public.chat_messages
  set deleted_at = now()
  where id = p_id
    and sender_id = v_uid
    and deleted_at is null;

  if not found then
    raise exception 'message not found or not yours' using errcode = '42501';
  end if;
end;
$$;

revoke all on function public.delete_chat_message(uuid) from public;
grant execute on function public.delete_chat_message(uuid) to authenticated;
