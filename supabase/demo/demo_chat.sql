-- A short made-up conversation for the demo students (task E4). NOT a migration.
-- Run after demo_directory.sql; running it again replaces it. demo_cleanup.sql removes it with its writers.
-- Only groups with two or more made-up members: the women of batch 53 and their section D, and the men's
-- section E of batch 56. Never batch 55, which has real members.
begin;
delete from public.chat_messages where id::text like 'd6000000-%';
with m(n, sender, letter, hours, body) as (values
  (1, 'd3000000-0000-4000-8000-000000000006'::uuid, 'D', 27.0, 'Assalamu alaikum everyone. Has anyone started the database lab report?'),
  (2, 'd4000000-0000-4000-8000-000000000016'::uuid, 'D', 26.8, 'Wa alaikum assalam. I have done the ER diagram, not the queries yet.'),
  (3, 'd4000000-0000-4000-8000-000000000056'::uuid, 'D', 26.5, 'Same here. Shall we sit in the library tomorrow after class?'),
  (4, 'd3000000-0000-4000-8000-000000000006'::uuid, 'D', 26.4, 'Yes, I will be there at 2.'),
  (5, 'd4000000-0000-4000-8000-000000000056'::uuid, null, 5.0, 'Does anyone have notes from the compiler class I missed?'),
  (6, 'd4000000-0000-4000-8000-000000000016'::uuid, null, 4.7, 'I do. I will bring them tomorrow.'),
  (7, 'd4000000-0000-4000-8000-000000000024'::uuid, 'E', 6.0, 'Is the lab still in the same room this week?'),
  (8, 'd4000000-0000-4000-8000-000000000039'::uuid, 'E', 5.8, 'Yes, same room and same time.')
)
insert into public.chat_messages (id, sender_id, department, batch, section_letter, section_gender, body, created_at)
select ('d6000000-0000-4000-8000-' || lpad(m.n::text, 12, '0'))::uuid, p.id, p.department, p.batch, m.letter, ms.section_gender,
       m.body, now() - m.hours * interval '1 hour'
  from m
  join public.profiles p on p.id = m.sender
  join public.member_sections ms on ms.user_id = p.id and (m.letter is null or m.letter = ms.section_letter);
do $$
begin
  if (select count(*) from public.chat_messages where id::text like 'd6000000-%') <> 8 then
    raise exception 'A writer is missing or is in another section. Run demo_directory.sql first.';
  end if;
end $$;
commit;
