-- =============================================================================
-- IIUC Connect — a reported chat message (task E3)
-- On its own: a new enum value cannot be used in the transaction that adds it.
-- =============================================================================
alter type public.report_kind add value 'message';
