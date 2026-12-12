-- =============================================================================
-- IIUC Connect - speed (task C3f)
-- help_open: which of these graduates can be asked now, in one call. The page
-- that suggests another graduate asked help_state once for each, up to fifty.
-- It reuses help_state, so the rules live in one place.
-- And an index the advisor missed on session_feedback.reviewer_id.
-- =============================================================================
create function public.help_open(p_graduates uuid[])
returns setof uuid
language sql
stable
set search_path = ''
as $$
  select g from unnest(p_graduates[1:50]) as g
   where public.help_state(g) = 'open';
$$;

revoke all on function public.help_open(uuid[]) from public, anon;
grant execute on function public.help_open(uuid[]) to authenticated;

create index session_feedback_reviewer_idx on public.session_feedback (reviewer_id);
