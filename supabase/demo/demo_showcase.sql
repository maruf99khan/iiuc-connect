-- Rich showcase demo data for full-feature & search demonstrations. NOT a migration.
-- Run after demo_data.sql / demo_data_more.sql / demo_directory.sql / demo_later.sql.
-- Safe to re-run (idempotent). 100% removed by supabase/demo/demo_cleanup.sql because every
-- demo account uses UUID prefix d4000000-0000-4000-8000-0000000001XX and events use d5000000-.

begin;

-- 1. Clean any prior showcase rows so re-runs stay idempotent.
delete from public.events where id::text like 'd5000000-0000-4000-8000-0000000002%';
delete from public.chat_messages where id::text like 'd6000000-0000-4000-8000-0000000001%';
delete from public.announcements where id::text like 'd7000000-0000-4000-8000-0000000001%';
delete from public.help_requests where id::text like 'd7000000-0000-4000-8000-0000000002%';
delete from public.reports where id::text like 'd7000000-0000-4000-8000-0000000003%';
delete from public.jobs where id::text like 'd7000000-0000-4000-8000-0000000004%';
delete from auth.users where id::text ~ '^d4000000-0000-4000-8000-0000000001(0[1-9]|1[0-8])$';

-- 2. Insert 18 showcase demo users (12 global/specialist alumni, 2 Batch 40 Sec A alumni for chat,
--    3 pending verification claims for /admin/verifications, 1 suspended account for /admin/suspended).
insert into auth.users (id, instance_id, aud, role, email, email_confirmed_at)
select ('d4000000-0000-4000-8000-000000000' || lpad(n::text, 3, '0'))::uuid,
       '00000000-0000-4000-8000-000000000000', 'authenticated', 'authenticated',
       'showcase' || n || '@demo.invalid', now()
  from generate_series(101, 118) n;

update public.profiles p set
  full_name = d.full_name,
  headline = d.headline,
  bio = d.bio,
  department = d.dept,
  batch = d.batch,
  graduation_year = d.gy,
  job_title = d.job_title,
  company = d.company,
  location = d.loc,
  industry = d.industry,
  skills = d.skills,
  github_url = d.github,
  portfolio_url = d.portfolio,
  linkedin_url = d.linkedin,
  onboarded_at = now()
from (values
  (101, 'Dr. Tareq Mahmud', 'NLP & LLM Research Scientist in Berlin',
   'IIUC CSE alumnus working on multilingual LLMs, Bengali NLP, and evaluation benchmarks. Happy to review research statements, DAAD scholarship essays, and PhD applications.',
   'CSE', '36', 2014, 'Senior Research Scientist', 'Zalando Research', 'Berlin, Germany', 'AI & Research',
   array['NLP','PyTorch','LLMs','Hugging Face','Python','DAAD Scholarship','Research'],
   'https://github.com/tareq-nlp-demo', 'https://tareq-nlp.example.com', 'https://www.linkedin.com/in/tareq-mahmud-demo'),
  (102, 'Sadia Afrin', 'Senior Frontend Engineer building fintech UIs in London',
   'Leading design-system accessibility and React performance at Monzo. Ask me about Next.js architecture, frontend interviews, and relocating to the UK on a Skilled Worker visa.',
   'CSE', '41', 2019, 'Senior Frontend Engineer', 'Monzo', 'London, UK', 'Fintech',
   array['React','Next.js','TypeScript','Accessibility','Design Systems','Tailwind CSS'],
   'https://github.com/sadia-ui-demo', 'https://sadia-afrin.example.com', 'https://www.linkedin.com/in/sadia-afrin-demo'),
  (103, 'Nafisur Rahman', 'Staff Cloud & DevOps Engineer in Toronto',
   'Scaling multi-region Kubernetes clusters and Terraform pipelines at Shopify. Enjoy mentoring IIUC students on Linux fundamentals, Docker, cloud architecture, and system design.',
   'CSE', '38', 2016, 'Staff Infrastructure Engineer', 'Shopify', 'Toronto, Canada', 'Cloud & DevOps',
   array['Kubernetes','AWS','Terraform','Docker','Go','CI/CD','Linux'],
   'https://github.com/nafis-cloud-demo', null, 'https://www.linkedin.com/in/nafisur-rahman-demo'),
  (104, 'Farhana Yasmin Chowdhury', 'Cloud & Application Security Engineer in Singapore',
   'Securing payment APIs and cloud workloads at Grab. Reach out for cybersecurity roadmaps, OWASP web security, CTF preparation, and penetration testing careers.',
   'CSE', '43', 2020, 'Security Engineer', 'Grab', 'Singapore', 'Cybersecurity',
   array['Cybersecurity','AppSec','OWASP','Penetration Testing','AWS Security','Python'],
   'https://github.com/farhana-sec-demo', null, 'https://www.linkedin.com/in/farhana-sec-demo'),
  (105, 'Kazi Ashraful Islam', 'Robotics & Embedded Systems Engineer in Tokyo',
   'Former MEXT scholar building perception and real-time C++ firmware for autonomous vehicles in Japan. Happy to guide students applying for MEXT scholarships and Japanese tech roles.',
   'CSE', '39', 2017, 'Robotics Software Engineer', 'Woven by Toyota', 'Tokyo, Japan', 'Robotics & Embedded',
   array['C++','ROS2','Embedded Linux','Computer Vision','CUDA','MEXT Scholarship'],
   'https://github.com/ashraful-ros-demo', null, 'https://www.linkedin.com/in/kazi-ashraful-demo'),
  (106, 'Mehedi Hasan Shuvo', 'Software Engineer II on Azure Distributed Systems',
   'Former IIUC ICPC regionalist now working on distributed storage at Microsoft Seattle. Open for mock coding interviews, algorithm study plans, and US graduate school advice.',
   'CSE', '40', 2018, 'Software Engineer II', 'Microsoft', 'Seattle, USA', 'Software Engineering',
   array['Distributed Systems','Algorithms','ICPC','C#','Azure','System Design'],
   'https://github.com/shuvo-icpc-demo', null, 'https://www.linkedin.com/in/mehedi-shuvo-demo'),
  (107, 'Tasnuba Tabassum', 'Lead Product Designer (UI/UX) in Sydney',
   'Transitioned from CSE into human-computer interaction and product design at Atlassian. Happy to critique student UI portfolios, Figma workflows, and UX case studies.',
   'CSE', '42', 2019, 'Lead Product Designer', 'Atlassian', 'Sydney, Australia', 'Design',
   array['UI/UX','Figma','Design Systems','User Research','Prototyping','Accessibility'],
   null, 'https://tasnuba-design.example.com', 'https://www.linkedin.com/in/tasnuba-tabassum-demo'),
  (108, 'Rashedul Karim', 'Senior Mobile Engineer (Flutter & Kotlin) in Dubai',
   'Shipping high-throughput ride-hailing and delivery mobile apps across MENA. Ask me about Flutter architecture, clean state management, and Gulf tech job applications.',
   'CSE', '44', 2021, 'Senior Mobile Engineer', 'Careem', 'Dubai, UAE', 'Mobile Engineering',
   array['Flutter','Dart','Kotlin','Android','iOS','Firebase'],
   'https://github.com/rashed-mobile-demo', null, 'https://www.linkedin.com/in/rashedul-karim-demo'),
  (109, 'Zarin Tasnim', 'Machine Learning & Data Science Engineer in Dhaka',
   'Building churn prediction and fraud-detection pipelines on real-time telecom data. Happy to help juniors with Kaggle projects, SQL analytics, and MLOps basics.',
   'CSE', '46', 2023, 'Machine Learning Engineer', 'Banglalink', 'Dhaka', 'AI & Research',
   array['Machine Learning','Data Science','Python','SQL','MLOps','Scikit-learn'],
   'https://github.com/zarin-ml-demo', null, 'https://www.linkedin.com/in/zarin-tasnim-demo'),
  (110, 'Sajjad Hossain', 'Principal Full-Stack Engineer (Rust & PostgreSQL) in Chattogram',
   'Working remotely with Norwegian engineering teams from Chattogram. Focused on Rust services, PostgreSQL indexing, GraphQL APIs, and mentoring local CSE graduates.',
   'CSE', '37', 2015, 'Principal Engineer', 'Cefalo', 'Chattogram', 'Software Engineering',
   array['Rust','PostgreSQL','TypeScript','GraphQL','Node.js','Remote Work'],
   'https://github.com/sajjad-rust-demo', 'https://sajjad.example.com', 'https://www.linkedin.com/in/sajjad-hossain-demo'),
  (111, 'Mahmudul Hasan', 'Protocol & Cryptography Engineer (Remote)',
   'Contributing to zero-knowledge proof tooling and smart-contract security audits. Glad to talk about open-source fellowships, cryptography courses, and remote-first teams.',
   'CSE', '45', 2022, 'Protocol Engineer', 'Polygon Labs', 'Remote', 'Web3 & Cryptography',
   array['Rust','Solidity','Cryptography','Smart Contracts','Open Source'],
   'https://github.com/mahmud-zk-demo', null, 'https://www.linkedin.com/in/mahmudul-hasan-demo'),
  (112, 'Nushrat Jahan Mim', 'QA Automation & Reliability Lead in Dhaka',
   'Building Playwright E2E suites and API load-testing harnesses for US healthcare SaaS at Therap BD. Ask me about QA engineering careers and automated testing portfolios.',
   'CSE', '43', 2020, 'Senior QA Automation Lead', 'Therap BD', 'Dhaka', 'Healthcare Tech',
   array['Playwright','QA Automation','TypeScript','API Testing','CI/CD','Performance Testing'],
   'https://github.com/nushrat-qa-demo', null, 'https://www.linkedin.com/in/nushrat-mim-demo'),
  (113, 'Ariful Haque', 'Solutions Architect (Java & Spring Boot) in Dhaka',
   'CSE Batch 40 Section A alumnus leading enterprise cloud migrations at Selise. Active in batch mentoring and campus recruitment.',
   'CSE', '40', 2018, 'Solutions Architect', 'Selise', 'Dhaka', 'Software Engineering',
   array['Java','Spring Boot','Microservices','Docker','PostgreSQL'],
   null, null, null),
  (114, 'Kamran Ahmed', 'Tech Lead (Full-Stack Web) in Chattogram',
   'CSE Batch 40 Section A graduate mentoring Chattogram students on backend APIs, clean SQL, and shipping real semester projects.',
   'CSE', '40', 2018, 'Tech Lead', 'Brain Station 23', 'Chattogram', 'Software Engineering',
   array['PHP','Laravel','Vue.js','MySQL','System Architecture'],
   null, null, null),
  (115, 'Shafiqul Islam', 'CSE student applying for verification',
   'Third-year CSE student exploring web development and competitive programming.',
   'CSE', '56', null, null, null, 'Chattogram', 'Software Engineering',
   array['C++','JavaScript','React'], null, null, null),
  (116, 'Humayra Akter', 'Software Engineer (CSE Batch 44)',
   'Graduated from IIUC CSE in 2021, currently working on backend services in Dhaka.',
   'CSE', '44', 2021, 'Software Engineer', 'Augmedix', 'Dhaka', 'Healthcare Tech',
   array['Python','Django','PostgreSQL'], null, null, null),
  (117, 'Riyad Hossain', 'Final-year CSE student focusing on AI',
   'Working on an undergraduate thesis on Bengali medical QA systems.',
   'CSE', '55', null, null, null, 'Chattogram', 'AI & Research',
   array['Python','PyTorch','NLP'], null, null, null),
  (118, 'Demo Spam Account', 'Demo suspended profile for admin showcase',
   'Suspended demo account used to demonstrate the /admin/suspended queue and Restore flow.',
   'CSE', '53', null, null, null, 'Chattogram', 'Software',
   array['Demo'], null, null, null)
) as d(n, full_name, headline, bio, dept, batch, gy, job_title, company, loc, industry, skills, github, portfolio, linkedin)
where p.id = ('d4000000-0000-4000-8000-000000000' || lpad(d.n::text, 3, '0'))::uuid;

-- Transition verification statuses cleanly through private.transition_verification.
-- (0115-0117 transition automatically via verification_requests_after_insert trigger.)
select private.transition_verification(id, 'affiliation_pending', null, 'demo', null)
  from public.profiles where id::text ~ '^d4000000-0000-4000-8000-0000000001(0[1-9]|1[0-4]|18)$';

select private.transition_verification(id, 'verified_alumni', null, 'demo', null)
  from public.profiles where id::text ~ '^d4000000-0000-4000-8000-0000000001(0[1-9]|1[0-4])$';

select private.transition_verification(id, 'verified_student', null, 'demo', null)
  from public.profiles where id = 'd4000000-0000-4000-8000-000000000118'::uuid;

update public.profiles set affiliation = 'alumni'
  where id::text ~ '^d4000000-0000-4000-8000-0000000001(0[1-9]|1[0-4]|16)$';
update public.profiles set affiliation = 'student'
  where id::text ~ '^d4000000-0000-4000-8000-0000000001(15|17|18)$';

-- Mark 0118 suspended + record audit entry in public.suspensions.
update public.profiles set verification_status = 'suspended'
  where id = 'd4000000-0000-4000-8000-000000000118'::uuid;
insert into public.suspensions (user_id, actor_id, action, reason, earlier_status, created_at)
values (
  'd4000000-0000-4000-8000-000000000118'::uuid,
  'd4e70dfb-a3e4-47ef-9602-7bf4a4fe01de'::uuid,
  'suspended',
  'Repeated unsolicited commercial links in batch chat after warning.',
  'verified_student',
  now() - interval '2 days'
);

-- Pending verification requests for /admin/verifications queue (0115, 0116, 0117).
insert into public.verification_requests (
  user_id, method, claimed_affiliation, claimed_student_id, claimed_department,
  claimed_batch, claimed_graduation_year, claimed_section_letter, claimed_section_gender, status, created_at
) values
  ('d4000000-0000-4000-8000-000000000115'::uuid, 'document', 'student', 'DEMO-C241088', 'CSE', '56', null, 'B', 'M', 'pending', now() - interval '5 hours'),
  ('d4000000-0000-4000-8000-000000000116'::uuid, 'document', 'alumni',  'DEMO-C171204', 'CSE', '44', 2021, null, null, 'pending', now() - interval '1 day'),
  ('d4000000-0000-4000-8000-000000000117'::uuid, 'document', 'student', 'DEMO-C231199', 'CSE', '55', null, 'C', 'M', 'pending', now() - interval '2 hours');

-- Confirmed sections for 0113 & 0114 (CSE Batch 40 Section A Male) so Batch 40 chat is lively.
insert into public.member_sections (user_id, section_letter, section_gender) values
  ('d4000000-0000-4000-8000-000000000113'::uuid, 'A', 'M'),
  ('d4000000-0000-4000-8000-000000000114'::uuid, 'A', 'M')
on conflict (user_id) do update set section_letter = excluded.section_letter, section_gender = excluded.section_gender;

-- 3. Mentor profiles + weekly availability + generated open 1:1 slots for 9 showcase global mentors.
insert into public.mentor_profiles (id, expertise_areas, bio, max_sessions_per_week, accepting_requests) values
  ('d4000000-0000-4000-8000-000000000101', '{"Higher studies","NLP & AI","DAAD scholarship","Thesis review"}', 'PhD researcher in Berlin. Happy to review research proposals, SOPs, and NLP thesis ideas.', 3, true),
  ('d4000000-0000-4000-8000-000000000102', '{"Frontend","React & Next.js","UK jobs","Design systems"}', 'Senior Frontend Engineer at Monzo London. Mock frontend interviews and portfolio reviews.', 3, true),
  ('d4000000-0000-4000-8000-000000000103', '{"Cloud & DevOps","Kubernetes","System design","Canada relocation"}', 'Staff Infrastructure Engineer at Shopify Toronto.', 2, true),
  ('d4000000-0000-4000-8000-000000000104', '{"Cybersecurity","AppSec","Cloud security","CTF"}', 'Security Engineer at Grab Singapore.', 2, true),
  ('d4000000-0000-4000-8000-000000000105', '{"Robotics","Embedded C++","MEXT scholarship","Japan tech"}', 'Robotics engineer in Tokyo and former MEXT scholar.', 2, true),
  ('d4000000-0000-4000-8000-000000000106', '{"FAANG interviews","Algorithms","Distributed systems","US grad school"}', 'Software Engineer II at Microsoft Seattle, former ICPC regionalist.', 3, true),
  ('d4000000-0000-4000-8000-000000000107', '{"UI/UX design","Portfolio review","Product design","Figma"}', 'Lead Product Designer at Atlassian Sydney.', 2, true),
  ('d4000000-0000-4000-8000-000000000108', '{"Flutter","Mobile engineering","Dubai tech jobs"}', 'Senior Mobile Engineer at Careem Dubai.', 2, true),
  ('d4000000-0000-4000-8000-000000000110', '{"Rust","PostgreSQL","Remote engineering","Backend architecture"}', 'Principal Engineer at Cefalo Chattogram.', 3, true)
on conflict (id) do update set
  expertise_areas = excluded.expertise_areas,
  bio = excluded.bio,
  accepting_requests = true;

insert into public.mentor_availability_rules (mentor_id, weekday, start_time, end_time) values
  ('d4000000-0000-4000-8000-000000000101', 5, '19:00', '21:00'),
  ('d4000000-0000-4000-8000-000000000102', 6, '18:00', '20:00'),
  ('d4000000-0000-4000-8000-000000000103', 0, '20:00', '22:00'),
  ('d4000000-0000-4000-8000-000000000104', 2, '19:00', '21:00'),
  ('d4000000-0000-4000-8000-000000000105', 3, '18:00', '20:00'),
  ('d4000000-0000-4000-8000-000000000106', 6, '21:00', '23:00'),
  ('d4000000-0000-4000-8000-000000000107', 4, '17:00', '19:00'),
  ('d4000000-0000-4000-8000-000000000108', 1, '20:00', '22:00'),
  ('d4000000-0000-4000-8000-000000000110', 0, '19:00', '21:00');

select private.generate_slots(id)
  from public.mentor_profiles
 where id::text ~ '^d4000000-0000-4000-8000-0000000001(0[1-8]|10)$';

-- 4. Enable Written Help (`help_settings`) on 16 verified demo graduates so students can ask questions!
insert into public.help_settings (id, accepting, per_month)
select id, true, 6
  from public.profiles
 where id in (
   'd3000000-0000-4000-8000-000000000001'::uuid,
   'd3000000-0000-4000-8000-000000000002'::uuid,
   'd3000000-0000-4000-8000-000000000003'::uuid,
   'd3000000-0000-4000-8000-000000000005'::uuid,
   'd4000000-0000-4000-8000-000000000101'::uuid,
   'd4000000-0000-4000-8000-000000000102'::uuid,
   'd4000000-0000-4000-8000-000000000103'::uuid,
   'd4000000-0000-4000-8000-000000000104'::uuid,
   'd4000000-0000-4000-8000-000000000105'::uuid,
   'd4000000-0000-4000-8000-000000000106'::uuid,
   'd4000000-0000-4000-8000-000000000107'::uuid,
   'd4000000-0000-4000-8000-000000000108'::uuid,
   'd4000000-0000-4000-8000-000000000109'::uuid,
   'd4000000-0000-4000-8000-000000000110'::uuid,
   'd4000000-0000-4000-8000-000000000111'::uuid,
   'd4000000-0000-4000-8000-000000000112'::uuid
 )
on conflict (id) do update set accepting = true, per_month = 6;

-- Seed 5 diverse written help requests (open, answered, suggested, time_offered).
insert into public.help_requests (
  id, student_id, graduate_id, kind, question_1, question_2, link, wants_talk,
  status, answer, suggested_id, useful, created_at, expires_at, closed_at
) values
  ('d7000000-0000-4000-8000-000000000201'::uuid,
   'd3000000-0000-4000-8000-000000000004'::uuid,
   'd4000000-0000-4000-8000-000000000101'::uuid,
   'higher_study',
   'Should I publish one workshop paper before applying to German MSc programs in NLP, or focus on strong GitHub benchmarks?',
   'Also, does DAAD weigh CGPA above 3.7 more than research internships?',
   'https://github.com/example/bengali-nlp-thesis', false,
   'answered',
   'A clean reproducible GitHub repo with clear ablation tables and a short workshop preprint beats an unverified paper every time. For DAAD and TU Munich/Saarland, emphasize your thesis methodology and open-source evaluation harness clearly in your SOP.',
   null, true, now() - interval '3 days', now() + interval '11 days', now() - interval '2 days'),
  ('d7000000-0000-4000-8000-000000000202'::uuid,
   'd3000000-0000-4000-8000-000000000006'::uuid,
   'd4000000-0000-4000-8000-000000000104'::uuid,
   'career',
   'What is the most realistic first role in Bangladesh or remote to transition into cloud application security from CSE?',
   null, null, true,
   'open', null, null, null, now() - interval '6 hours', now() + interval '13 days', null),
  ('d7000000-0000-4000-8000-000000000203'::uuid,
   'd4000000-0000-4000-8000-000000000016'::uuid,
   'd4000000-0000-4000-8000-000000000102'::uuid,
   'cv',
   'Could you glance at my frontend resume and tell me if two Next.js projects plus an internship is enough for junior remote roles?',
   'Should I include my university coursework section or drop it?',
   'https://example.com/cv-samira-2026', false,
   'time_offered', null, null, true, now() - interval '2 days', now() + interval '12 days', now() - interval '1 day'),
  ('d7000000-0000-4000-8000-000000000204'::uuid,
   'd4000000-0000-4000-8000-000000000024'::uuid,
   'd4000000-0000-4000-8000-000000000103'::uuid,
   'project',
   'We are building a Kubernetes deployment demo for our final-year project — is k3s enough for a realistic thesis benchmark?',
   null, null, false,
   'suggested', null, 'd4000000-0000-4000-8000-000000000110'::uuid, null, now() - interval '4 days', now() + interval '10 days', now() - interval '3 days'),
  ('d7000000-0000-4000-8000-000000000205'::uuid,
   'd4000000-0000-4000-8000-000000000039'::uuid,
   'd4000000-0000-4000-8000-000000000106'::uuid,
   'interview',
   'How many medium graph and DP problems should I solve before applying for summer software engineering internships?',
   null, null, true,
   'open', null, null, null, now() - interval '10 hours', now() + interval '13 days', null);

-- 5. Standout Jobs (+7 across all 4 job_types, diverse companies, closing dates, and sample applications).
insert into public.jobs (id, poster_id, title, company, location, job_type, description, status, closes_on) values
  ('d7000000-0000-4000-8000-000000000401'::uuid, 'd4000000-0000-4000-8000-000000000101'::uuid,
   'Junior AI / NLP Research Engineer', 'Zalando Research', 'Berlin / Remote', 'full_time',
   'Join our applied NLP team working on multilingual search ranking and LLM evaluation harnesses. Strong Python, PyTorch, and clean experimental rigor required. IIUC CSE thesis projects in NLP or IR are a huge plus.',
   'active', date '2027-02-20'),
  ('d7000000-0000-4000-8000-000000000402'::uuid, 'd4000000-0000-4000-8000-000000000110'::uuid,
   'Frontend Engineering Intern (Next.js & TypeScript)', 'Cefalo', 'Chattogram (Hybrid)', 'internship',
   'Paid 16-week internship building accessible React 19 and Next.js App Router interfaces alongside Norwegian product squads. Includes weekly code reviews and conversion path to full-time.',
   'active', date '2027-01-28'),
  ('d7000000-0000-4000-8000-000000000403'::uuid, 'd4000000-0000-4000-8000-000000000103'::uuid,
   'Associate Cloud & DevOps Engineer', 'ShopUp', 'Dhaka', 'full_time',
   'Own CI/CD automation, Docker container pipelines, and observability dashboards for high-volume commerce APIs. Fresh graduates with solid Linux and AWS basics are encouraged to apply.',
   'active', date '2027-02-15'),
  ('d7000000-0000-4000-8000-000000000404'::uuid, 'd4000000-0000-4000-8000-000000000104'::uuid,
   'Cybersecurity & AppSec Analyst Intern', 'bKash', 'Dhaka', 'internship',
   'Assist the application security team with OWASP vulnerability triage, threat modeling, and automated SAST rules. Great fit for final-year students active in CTFs or network security.',
   'active', date '2027-02-10'),
  ('d7000000-0000-4000-8000-000000000405'::uuid, 'd4000000-0000-4000-8000-000000000107'::uuid,
   'Part-Time Product Design (UI/UX) Fellow', 'Selise', 'Remote', 'part_time',
   '15 hours/week collaborating with product managers on Figma component libraries and usability testing. Share a link to 1–2 case studies or redesign projects.',
   'active', date '2027-02-05'),
  ('d7000000-0000-4000-8000-000000000406'::uuid, 'd4000000-0000-4000-8000-000000000108'::uuid,
   'Contract Flutter Mobile Developer (8 Weeks)', 'Chaldal', 'Remote', 'contract',
   'Short-term contract to build an offline-first warehouse barcode scanning module in Flutter & Dart. Clear milestone scope and flexible evening hours.',
   'active', date '2027-01-25'),
  ('d7000000-0000-4000-8000-000000000407'::uuid, 'd4000000-0000-4000-8000-000000000112'::uuid,
   'Associate QA Automation Engineer (Playwright)', 'Therap BD', 'Dhaka', 'full_time',
   'Write reliable Playwright E2E and REST API test suites for mission-critical healthcare platforms. Mentorship provided by senior QA leads.',
   'active', date '2027-02-25');

insert into public.job_applications (job_id, applicant_id, message, status) values
  ('d7000000-0000-4000-8000-000000000401'::uuid, 'd3000000-0000-4000-8000-000000000004'::uuid, 'Built a Bengali transformer retrieval pipeline for my CSE thesis — excited to share my benchmark repo.', 'shortlisted'),
  ('d7000000-0000-4000-8000-000000000402'::uuid, 'd4000000-0000-4000-8000-000000000016'::uuid, 'Final-year CSE student experienced with Next.js App Router, Tailwind CSS, and WCAG accessibility audits.', 'submitted'),
  ('d7000000-0000-4000-8000-000000000404'::uuid, 'd3000000-0000-4000-8000-000000000006'::uuid, 'Top-10 finisher in national university CTF with hands-on OWASP ZAP and Burp Suite lab practice.', 'shortlisted');

-- 6. Rich Events & Workshops (+4 approved upcoming including a FULL-SEATS WAITLIST event,
--    and +2 `waiting` events so /admin/events has live items to approve/reject).
insert into public.events (
  id, organiser_id, type, title, description, topic, speaker,
  starts_at, ends_at, place, online, seats, audience, status, approved_at
) values
  ('d5000000-0000-4000-8000-000000000201'::uuid, 'd4000000-0000-4000-8000-000000000101'::uuid, 'workshop',
   'Cracking Higher Studies: DAAD, MEXT & Funded PhDs',
   'Step-by-step walkthrough of emailing professors, structuring a sharp research SOP, and turning an IIUC undergraduate thesis into a competitive international scholarship application.',
   'Higher Studies', 'Dr. Tareq Mahmud & Kazi Ashraful Islam',
   (date '2027-01-05' + time '20:00') at time zone 'Asia/Dhaka',
   (date '2027-01-05' + time '21:30') at time zone 'Asia/Dhaka',
   null, true, 60, 'community', 'approved', now()),
  ('d5000000-0000-4000-8000-000000000202'::uuid, 'd4000000-0000-4000-8000-000000000106'::uuid, 'workshop',
   'Live Mock System Design & FAANG Interview Clinic',
   'Small-group interactive whiteboard session designing a rate-limited notification service from scratch. Limited to 4 active seats with an open waitlist so everyone gets live feedback.',
   'System Design', 'Mehedi Hasan Shuvo',
   (date '2027-01-10' + time '21:00') at time zone 'Asia/Dhaka',
   (date '2027-01-10' + time '22:30') at time zone 'Asia/Dhaka',
   null, true, 4, 'community', 'approved', now()),
  ('d5000000-0000-4000-8000-000000000203'::uuid, 'd4000000-0000-4000-8000-000000000110'::uuid, 'gathering',
   'Chattogram Alumni & Final-Year Thesis Networking Meetup',
   'In-person afternoon gathering on campus for Batch 53–55 students to meet Chattogram and Dhaka CSE graduates, test thesis demos, and get candid career advice.',
   null, null,
   (date '2027-01-14' + time '15:30') at time zone 'Asia/Dhaka',
   (date '2027-01-14' + time '17:30') at time zone 'Asia/Dhaka',
   'IIUC Central Auditorium, Kumira Campus', false, 80, 'community', 'approved', now()),
  ('d5000000-0000-4000-8000-000000000204'::uuid, 'd4000000-0000-4000-8000-000000000102'::uuid, 'workshop',
   'Production Next.js, Accessibility & AppSec Clinic',
   'Live teardown of real student web apps covering React Server Components, WCAG keyboard focus, and OWASP security hardening.',
   'Web & Security', 'Sadia Afrin & Farhana Yasmin Chowdhury',
   (date '2027-01-21' + time '20:00') at time zone 'Asia/Dhaka',
   (date '2027-01-21' + time '21:30') at time zone 'Asia/Dhaka',
   'CSE Seminar Room 302 + Online', true, 40, 'community', 'approved', now()),
  -- Pending approval events for /admin/events queue!
  ('d5000000-0000-4000-8000-000000000205'::uuid, 'd4000000-0000-4000-8000-000000000114'::uuid, 'workshop',
   'IIUC Competitive Programming Bootcamp 2027',
   'Two-hour intensive problem-solving session on dynamic programming, shortest paths, and ICPC team strategy for Batches 54–57.',
   'Algorithms', 'Kamran Ahmed',
   (date '2027-01-26' + time '16:00') at time zone 'Asia/Dhaka',
   (date '2027-01-26' + time '18:00') at time zone 'Asia/Dhaka',
   'CSE Lab 4, Kumira Campus', false, 50, 'community', 'waiting', null),
  ('d5000000-0000-4000-8000-000000000206'::uuid, 'd4000000-0000-4000-8000-000000000108'::uuid, 'other',
   'Flutter & Mobile App Demo Night',
   'Lightning talks where students showcase Android, iOS, and Flutter side projects and receive architecture feedback from mobile alumni.',
   null, null,
   (date '2027-01-29' + time '20:00') at time zone 'Asia/Dhaka',
   (date '2027-01-29' + time '21:30') at time zone 'Asia/Dhaka',
   null, true, 45, 'community', 'waiting', null);

insert into public.event_links (event_id, url)
select id, 'https://example.com/iiuc-connect-live-session'
  from public.events
 where id::text like 'd5000000-0000-4000-8000-0000000002%' and online
on conflict do nothing;

-- Fill seats + waitlist on event 202 (4 going + 2 waiting!) and sample attendees on 201, 203, 204.
insert into public.event_attendees (event_id, user_id, state, joined_at) values
  ('d5000000-0000-4000-8000-000000000202'::uuid, 'd3000000-0000-4000-8000-000000000004'::uuid, 'going', now() - interval '5 hours'),
  ('d5000000-0000-4000-8000-000000000202'::uuid, 'd3000000-0000-4000-8000-000000000006'::uuid, 'going', now() - interval '4 hours'),
  ('d5000000-0000-4000-8000-000000000202'::uuid, 'd4000000-0000-4000-8000-000000000016'::uuid, 'going', now() - interval '3 hours'),
  ('d5000000-0000-4000-8000-000000000202'::uuid, 'd4000000-0000-4000-8000-000000000024'::uuid, 'going', now() - interval '2 hours'),
  ('d5000000-0000-4000-8000-000000000202'::uuid, 'd4000000-0000-4000-8000-000000000039'::uuid, 'waiting', now() - interval '1 hour'),
  ('d5000000-0000-4000-8000-000000000202'::uuid, 'd4000000-0000-4000-8000-000000000056'::uuid, 'waiting', now() - interval '30 minutes'),
  ('d5000000-0000-4000-8000-000000000201'::uuid, 'd3000000-0000-4000-8000-000000000004'::uuid, 'going', now() - interval '2 days'),
  ('d5000000-0000-4000-8000-000000000201'::uuid, 'd4000000-0000-4000-8000-000000000016'::uuid, 'going', now() - interval '1 day'),
  ('d5000000-0000-4000-8000-000000000201'::uuid, 'd4000000-0000-4000-8000-000000000031'::uuid, 'going', now() - interval '12 hours'),
  ('d5000000-0000-4000-8000-000000000203'::uuid, 'd3000000-0000-4000-8000-000000000001'::uuid, 'going', now() - interval '1 day'),
  ('d5000000-0000-4000-8000-000000000203'::uuid, 'd3000000-0000-4000-8000-000000000004'::uuid, 'going', now() - interval '20 hours'),
  ('d5000000-0000-4000-8000-000000000203'::uuid, 'd4000000-0000-4000-8000-000000000114'::uuid, 'going', now() - interval '15 hours'),
  ('d5000000-0000-4000-8000-000000000204'::uuid, 'd4000000-0000-4000-8000-000000000016'::uuid, 'going', now() - interval '8 hours'),
  ('d5000000-0000-4000-8000-000000000204'::uuid, 'd4000000-0000-4000-8000-000000000023'::uuid, 'going', now() - interval '5 hours');

update public.events e
   set going_count = (select count(*) from public.event_attendees a where a.event_id = e.id and a.state = 'going')
 where e.id::text like 'd5000000-0000-4000-8000-0000000002%';

-- 7. Announcements (6 notices split across two authorized alumni posters so announcements_limit 5/24h is respected).
insert into public.announcement_posters (user_id, added_by) values
  ('d4000000-0000-4000-8000-000000000101'::uuid, 'd4e70dfb-a3e4-47ef-9602-7bf4a4fe01de'::uuid),
  ('d4000000-0000-4000-8000-000000000102'::uuid, 'd4e70dfb-a3e4-47ef-9602-7bf4a4fe01de'::uuid)
on conflict (user_id) do nothing;

insert into public.announcements (id, author_id, title, body, created_at) values
  ('d7000000-0000-4000-8000-000000000101'::uuid, 'd4000000-0000-4000-8000-000000000101'::uuid,
   'Winter 2027 Alumni Mentorship Week Is Now Open',
   'Over 20 verified IIUC CSE graduates across Dhaka, Chattogram, Berlin, London, Toronto, Singapore, Tokyo, and Seattle have opened 1:1 mentoring times and Written Help slots for January. Head to Network, filter by "Open to mentor", and book a slot with two clear questions.',
   now() - interval '3 hours'),
  ('d7000000-0000-4000-8000-000000000102'::uuid, 'd4000000-0000-4000-8000-000000000102'::uuid,
   'IIUC CSE Career & Internship Drive — January 2027',
   'Alumni teams at Cefalo, bKash, Pathao, ShopUp, Therap BD, Selise, and Brain Station 23 have posted fresh full-time roles, internships, and part-time fellowships on the Jobs board. Upload a concise 1-page PDF CV when applying.',
   now() - interval '1 day'),
  ('d7000000-0000-4000-8000-000000000103'::uuid, 'd4000000-0000-4000-8000-000000000101'::uuid,
   'Higher Studies AMA Series: Germany, UK, Canada & Japan',
   'Join our January workshops covering DAAD, MEXT, UK Skilled Worker, and funded North American grad applications. Bring your thesis abstract or SOP draft for live Q&A.',
   now() - interval '2 days'),
  ('d7000000-0000-4000-8000-000000000104'::uuid, 'd4000000-0000-4000-8000-000000000102'::uuid,
   'Written Help Is Live for Quick CV & Project Questions',
   'Need a fast sanity check on your CV, GitHub repo, or interview plan without waiting for a calendar slot? Look for "Ask a written question" on any graduate profile that has Written Help enabled.',
   now() - interval '4 days'),
  ('d7000000-0000-4000-8000-000000000105'::uuid, 'd4000000-0000-4000-8000-000000000101'::uuid,
   'Final-Year Thesis Colloquium — Call for Demo Teams',
   'Batch 53–55 teams preparing for pre-defense are invited to RSVP for the Chattogram Alumni & Thesis Networking Meetup on 14 January at the Kumira Campus Auditorium.',
   now() - interval '6 days'),
  ('d7000000-0000-4000-8000-000000000106'::uuid, 'd4000000-0000-4000-8000-000000000102'::uuid,
   'Community Standards & Section Chat Reminder',
   'Section and batch chats are private to confirmed members. Please keep discussions constructive, avoid commercial spam, and use the Report action whenever something violates community rules.',
   now() - interval '8 days');

-- 8. Lively Group Chat messages in Batch 40 Section A (M) & Batch 40 (M).
insert into public.chat_messages (id, sender_id, department, batch, section_letter, section_gender, body, created_at) values
  ('d6000000-0000-4000-8000-000000000101'::uuid, 'd4000000-0000-4000-8000-000000000113'::uuid, 'CSE', '40', 'A', 'M', 'Assalamu alaikum Batch 40A! Anyone joining the campus thesis networking meetup on Jan 14?', now() - interval '5 hours'),
  ('d6000000-0000-4000-8000-000000000102'::uuid, 'd4000000-0000-4000-8000-000000000114'::uuid, 'CSE', '40', 'A', 'M', 'Wa alaikum assalam! Yes, I am driving over from Agrabad around 2:30 PM. Happy to carpool.', now() - interval '4 hours 40 minutes'),
  ('d6000000-0000-4000-8000-000000000103'::uuid, 'd4000000-0000-4000-8000-000000000113'::uuid, 'CSE', '40', 'A', 'M', 'Awesome. Also posted a link to our Selise fellowship — let me know if any Batch 55 juniors need a referral.', now() - interval '2 hours'),
  ('d6000000-0000-4000-8000-000000000104'::uuid, 'd4000000-0000-4000-8000-000000000114'::uuid, 'CSE', '40', null, 'M', 'Quick heads-up for Batch 40: our Competitive Programming Bootcamp workshop is waiting for admin approval on Events.', now() - interval '3 hours'),
  ('d6000000-0000-4000-8000-000000000105'::uuid, 'd4000000-0000-4000-8000-000000000113'::uuid, 'CSE', '40', null, 'M', 'Nice! Shuvo also opened a mock System Design clinic on Jan 10 — already filled 4 seats and has a waitlist.', now() - interval '1 hour 15 minutes');

-- 9. Open Admin Reports (3 realistic items for /admin/reports queue: member, job, message).
insert into public.reports (id, reporter_id, reported_id, kind, target_id, reason, note, snapshot, created_at) values
  ('d7000000-0000-4000-8000-000000000301'::uuid,
   'd4000000-0000-4000-8000-000000000113'::uuid,
   'd4000000-0000-4000-8000-000000000118'::uuid,
   'member',
   'd4000000-0000-4000-8000-000000000118'::uuid,
   'spam',
   'Account repeatedly sent unsolicited promotional links to students.',
   E'Demo Spam Account\nDemo suspended profile for admin showcase\nCSE · Batch 53',
   now() - interval '6 hours'),
  ('d7000000-0000-4000-8000-000000000302'::uuid,
   'd4000000-0000-4000-8000-000000000016'::uuid,
   'd4000000-0000-4000-8000-000000000108'::uuid,
   'job',
   'd7000000-0000-4000-8000-000000000406'::uuid,
   'other',
   'Demo report: please confirm whether the 8-week contract lists compensation range clearly.',
   E'Contract Flutter Mobile Developer (8 Weeks)\nChaldal, Remote\nShort-term contract to build an offline-first warehouse barcode scanning module.',
   now() - interval '4 hours'),
  ('d7000000-0000-4000-8000-000000000303'::uuid,
   'd4000000-0000-4000-8000-000000000114'::uuid,
   'd4000000-0000-4000-8000-000000000113'::uuid,
   'message',
   'd6000000-0000-4000-8000-000000000103'::uuid,
   'other',
   'Demo report for testing admin report review and dismissal without removing a valid message.',
   E'Ariful Haque\nBatch 40, Section A (male) · 25 Dec 2026\nAwesome. Also posted a link to our Selise fellowship — let me know if any Batch 55 juniors need a referral.',
   now() - interval '2 hours');

commit;
