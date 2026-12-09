-- =============================================================================
-- IIUC Connect — written help: a default for the end date (found while comparing the
-- generated types with the hand-written ones at release).
-- The before-insert trigger always sets it, and members cannot write the column, so
-- nothing changes in behaviour; the default only makes the generated Insert type say
-- the truth (the field is optional) instead of forcing a made-up value in the app.
-- =============================================================================
alter table public.help_requests alter column expires_at set default now() + interval '7 days';
