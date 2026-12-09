-- =============================================================================
-- IIUC Connect — notices for written help (task B3)
-- On their own: a new enum value cannot be used in the transaction that adds it.
-- =============================================================================
alter type public.notification_kind add value 'help_received';
alter type public.notification_kind add value 'help_answered';
alter type public.notification_kind add value 'help_time_offered';
alter type public.notification_kind add value 'help_suggested';
alter type public.notification_kind add value 'help_declined';
alter type public.notification_kind add value 'help_expired';
alter type public.notification_kind add value 'help_withdrawn';
