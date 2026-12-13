-- A reported announcement (D-082). On its own: a new enum value cannot be used in the transaction that adds it.
alter type public.report_kind add value 'announcement';
