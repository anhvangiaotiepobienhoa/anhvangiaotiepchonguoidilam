-- Tiếng Anh Giao Tiếp Biên Hòa
-- Run in Supabase SQL Editor. Never put the service_role key in browser code.
create extension if not exists pgcrypto;
create table if not exists public.knowledge_libraries (
 id uuid primary key default gen_random_uuid(), slug text unique not null, title text not null,
 description_vi text, sort_order integer not null default 0,
 status text not null default 'draft' check (status in ('draft','review','published','archived')),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.industrial_lessons (
 id uuid primary key default gen_random_uuid(), slug text unique not null, title text not null,
 domain text not null, level text not null default 'A2-B2', elements jsonb not null default '[]'::jsonb,
 review_status text not null default 'draft_for_teacher_review'
 check (review_status in ('draft_for_teacher_review','in_review','approved','published','archived')),
 source_note text, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.user_roles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 role text not null check (role in ('admin','editor','reviewer','learner')), created_at timestamptz not null default now()
);
create or replace function public.has_content_role(required_roles text[])
returns boolean language sql stable security definer set search_path = public as $$
 select exists (select 1 from public.user_roles where user_id = auth.uid() and role = any(required_roles));
$$;
alter table public.knowledge_libraries enable row level security;
alter table public.industrial_lessons enable row level security;
alter table public.user_roles enable row level security;
drop policy if exists "public can read published libraries" on public.knowledge_libraries;
create policy "public can read published libraries" on public.knowledge_libraries for select
using (status = 'published' or public.has_content_role(array['admin','editor','reviewer']));
drop policy if exists "editors manage libraries" on public.knowledge_libraries;
create policy "editors manage libraries" on public.knowledge_libraries for all
using (public.has_content_role(array['admin','editor'])) with check (public.has_content_role(array['admin','editor']));
drop policy if exists "public can read published industrial lessons" on public.industrial_lessons;
create policy "public can read published industrial lessons" on public.industrial_lessons for select
using (review_status = 'published' or public.has_content_role(array['admin','editor','reviewer']));
drop policy if exists "editors manage industrial lessons" on public.industrial_lessons;
create policy "editors manage industrial lessons" on public.industrial_lessons for all
using (public.has_content_role(array['admin','editor'])) with check (public.has_content_role(array['admin','editor']));
drop policy if exists "users can read own role" on public.user_roles;
create policy "users can read own role" on public.user_roles for select using (user_id = auth.uid());

insert into public.knowledge_libraries (slug,title,description_vi,sort_order,status) values
('vocabulary-encyclopedia','Vocabulary Encyclopedia','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',1,'draft'),
('grammar-encyclopedia','Grammar Encyclopedia','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',2,'draft'),
('pronunciation-encyclopedia','Pronunciation Encyclopedia','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',3,'draft'),
('everyday-communication','Everyday Communication','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',4,'draft'),
('business-english','Business English','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',5,'draft'),
('email-writing-encyclopedia','Email & Writing Encyclopedia','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',6,'draft'),
('meetings-presentations','Meetings & Presentations','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',7,'draft'),
('career-interview-english','Career & Interview English','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',8,'draft'),
('industrial-technical-english','Industrial & Technical English','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',9,'draft'),
('customer-service-encyclopedia','Customer Service Encyclopedia','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',10,'draft'),
('listening-encyclopedia','Listening Encyclopedia','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',11,'draft'),
('speaking-encyclopedia','Speaking Encyclopedia','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',12,'draft'),
('business-etiquette-culture','Business Etiquette & Culture','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',13,'draft'),
('idioms-slang-natural-english','Idioms, Slang & Natural English','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',14,'draft'),
('learning-strategies','Learning Strategies','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',15,'draft'),
('english-for-manufacturing','English for Manufacturing','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',16,'draft'),
('english-for-mechanical-engineering','English for Mechanical Engineering','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',17,'draft'),
('english-for-electrical-engineering','English for Electrical Engineering','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',18,'draft'),
('english-for-automation','English for Automation','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',19,'draft'),
('english-for-quality-assurance','English for Quality Assurance','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',20,'draft'),
('english-for-quality-control','English for Quality Control','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',21,'draft'),
('english-for-maintenance','English for Maintenance','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',22,'draft'),
('english-for-occupational-safety','English for Occupational Safety','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',23,'draft'),
('english-for-environment-sustainability','English for Environment & Sustainability','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',24,'draft'),
('english-for-logistics','English for Logistics','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',25,'draft'),
('english-for-supply-chain','English for Supply Chain','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',26,'draft'),
('english-for-warehouse-operations','English for Warehouse Operations','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',27,'draft'),
('english-for-procurement','English for Procurement','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',28,'draft'),
('english-for-production-planning','English for Production Planning','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',29,'draft'),
('english-for-production-control','English for Production Control','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',30,'draft'),
('english-for-lean-manufacturing','English for Lean Manufacturing','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',31,'draft'),
('english-for-5s-kaizen','English for 5S & Kaizen','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',32,'draft'),
('english-for-cnc-machining','English for CNC Machining','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',33,'draft'),
('english-for-metal-fabrication','English for Metal Fabrication','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',34,'draft'),
('english-for-welding','English for Welding','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',35,'draft'),
('english-for-injection-molding','English for Injection Molding','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',36,'draft'),
('english-for-plastic-manufacturing','English for Plastic Manufacturing','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',37,'draft'),
('english-for-electronics-assembly','English for Electronics Assembly','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',38,'draft'),
('english-for-semiconductor-manufacturing','English for Semiconductor Manufacturing','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',39,'draft'),
('english-for-automotive','English for Automotive','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',40,'draft'),
('english-for-food-processing','English for Food Processing','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',41,'draft'),
('english-for-pharmaceutical-manufacturing','English for Pharmaceutical Manufacturing','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',42,'draft'),
('english-for-packaging','English for Packaging','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',43,'draft'),
('english-for-textile-garment','English for Textile & Garment','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',44,'draft'),
('english-for-construction','English for Construction','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',45,'draft'),
('english-for-civil-engineering','English for Civil Engineering','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',46,'draft'),
('english-for-hvac','English for HVAC','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',47,'draft'),
('english-for-facility-management','English for Facility Management','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',48,'draft'),
('english-for-utilities','English for Utilities','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',49,'draft'),
('english-for-power-energy','English for Power & Energy','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',50,'draft'),
('english-for-office-administration','English for Office Administration','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',51,'draft'),
('english-for-human-resources','English for Human Resources','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',52,'draft'),
('english-for-recruitment','English for Recruitment','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',53,'draft'),
('english-for-training-development','English for Training & Development','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',54,'draft'),
('english-for-finance','English for Finance','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',55,'draft'),
('english-for-accounting','English for Accounting','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',56,'draft'),
('english-for-auditing','English for Auditing','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',57,'draft'),
('english-for-taxation','English for Taxation','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',58,'draft'),
('english-for-banking','English for Banking','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',59,'draft'),
('english-for-insurance','English for Insurance','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',60,'draft'),
('english-for-sales','English for Sales','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',61,'draft'),
('english-for-b2b-sales','English for B2B Sales','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',62,'draft'),
('english-for-marketing','English for Marketing','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',63,'draft'),
('english-for-digital-marketing','English for Digital Marketing','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',64,'draft'),
('english-for-e-commerce','English for E-commerce','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',65,'draft'),
('english-for-customer-support','English for Customer Support','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',66,'draft'),
('english-for-call-centers','English for Call Centers','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',67,'draft'),
('english-for-retail','English for Retail','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',68,'draft'),
('english-for-hospitality','English for Hospitality','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',69,'draft'),
('english-for-hotels','English for Hotels','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',70,'draft'),
('english-for-restaurants','English for Restaurants','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',71,'draft'),
('english-for-tourism','English for Tourism','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',72,'draft'),
('english-for-aviation','English for Aviation','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',73,'draft'),
('english-for-freight-forwarding','English for Freight Forwarding','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',74,'draft'),
('english-for-import-export','English for Import & Export','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',75,'draft'),
('english-for-customs','English for Customs','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',76,'draft'),
('english-for-international-trade','English for International Trade','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',77,'draft'),
('english-for-project-management','English for Project Management','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',78,'draft'),
('english-for-operations-management','English for Operations Management','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',79,'draft'),
('english-for-business-analysis','English for Business Analysis','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',80,'draft'),
('english-for-data-analytics','English for Data & Analytics','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',81,'draft'),
('english-for-information-technology','English for Information Technology','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',82,'draft'),
('english-for-software-development','English for Software Development','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',83,'draft'),
('english-for-cybersecurity','English for Cybersecurity','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',84,'draft'),
('english-for-networking','English for Networking','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',85,'draft'),
('english-for-cloud-computing','English for Cloud Computing','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',86,'draft'),
('english-for-technical-support','English for Technical Support','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',87,'draft'),
('english-for-healthcare-administration','English for Healthcare Administration','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',88,'draft'),
('english-for-laboratory-work','English for Laboratory Work','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',89,'draft'),
('english-for-research-development','English for Research & Development','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',90,'draft'),
('english-for-leadership','English for Leadership','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',91,'draft'),
('english-for-negotiation','English for Negotiation','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',92,'draft'),
('english-for-conflict-resolution','English for Conflict Resolution','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',93,'draft'),
('english-for-public-speaking','English for Public Speaking','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',94,'draft'),
('english-for-presentation-skills','English for Presentation Skills','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',95,'draft'),
('english-for-report-writing','English for Report Writing','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',96,'draft'),
('english-for-professional-email','English for Professional Email','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',97,'draft'),
('english-for-business-travel','English for Business Travel','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',98,'draft'),
('english-for-cross-cultural-communication','English for Cross-cultural Communication','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',99,'draft'),
('english-for-career-development','English for Career Development','Thư viện kiến thức song ngữ dành cho người học và người đi làm.',100,'draft')
on conflict (slug) do nothing;
