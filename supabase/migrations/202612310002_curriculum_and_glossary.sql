-- E2: currículo, glosario y progreso PRIMM

create table if not exists public.tracks (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null,
  language text not null,
  order_index integer not null,
  is_published boolean not null default true
);

create table if not exists public.modules (
  id uuid primary key default gen_random_uuid(),
  track_id uuid not null references public.tracks (id) on delete cascade,
  code text not null,
  slug text not null unique,
  title text not null,
  level text not null,
  digcomp_ref text not null,
  cs2023_ref text not null,
  sfia_ref text not null,
  order_index integer not null,
  is_published boolean not null default true
);

create index if not exists modules_track_id_idx on public.modules (track_id);

create table if not exists public.sections (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules (id) on delete cascade,
  slug text not null,
  title text not null,
  order_index integer not null,
  unique (module_id, slug)
);

create index if not exists sections_module_id_idx on public.sections (module_id);

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references public.sections (id) on delete cascade,
  slug text not null,
  title text not null,
  estimated_minutes integer not null,
  primary_language text not null,
  semantic_wave_json jsonb not null,
  primm_json jsonb not null,
  starter_code_json jsonb not null,
  false_friends_json jsonb not null default '[]'::jsonb,
  subgoals_json jsonb not null default '[]'::jsonb,
  order_index integer not null,
  is_published boolean not null default true,
  unique (section_id, slug)
);

create index if not exists lessons_section_id_idx on public.lessons (section_id);

create table if not exists public.glossary_terms (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  term text not null,
  category text not null,
  simple_definition text not null,
  everyday_analogy text not null,
  analogy_limit text not null,
  formal_definition text not null,
  code_examples_json jsonb not null,
  common_error text not null,
  module_code text not null,
  search_tsv tsvector generated always as (
    to_tsvector('spanish', coalesce(term, '') || ' ' || coalesce(simple_definition, '') || ' ' || coalesce(formal_definition, ''))
  ) stored
);

create index if not exists glossary_terms_search_idx on public.glossary_terms using gin (search_tsv);
create index if not exists glossary_terms_module_code_idx on public.glossary_terms (module_code);

create table if not exists public.lesson_glossary_links (
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  term_id uuid not null references public.glossary_terms (id) on delete cascade,
  primary key (lesson_id, term_id)
);

do $$
begin
  if not exists (select 1 from pg_type where typname = 'primm_stage') then
    create type public.primm_stage as enum ('predict', 'run', 'investigate', 'modify', 'make');
  end if;
end $$;

create table if not exists public.user_lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  primm_stage public.primm_stage not null default 'predict',
  prediction_text text,
  investigate_answers_json jsonb not null default '{}'::jsonb,
  draft_code_json jsonb not null default '{}'::jsonb,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);

create index if not exists user_lesson_progress_user_id_idx on public.user_lesson_progress (user_id);

alter table public.tracks enable row level security;
alter table public.modules enable row level security;
alter table public.sections enable row level security;
alter table public.lessons enable row level security;
alter table public.glossary_terms enable row level security;
alter table public.lesson_glossary_links enable row level security;
alter table public.user_lesson_progress enable row level security;

revoke all on table public.tracks from anon, authenticated;
revoke all on table public.modules from anon, authenticated;
revoke all on table public.sections from anon, authenticated;
revoke all on table public.lessons from anon, authenticated;
revoke all on table public.glossary_terms from anon, authenticated;
revoke all on table public.lesson_glossary_links from anon, authenticated;
revoke all on table public.user_lesson_progress from anon, authenticated;

grant select on table public.tracks to anon, authenticated;
grant select on table public.modules to anon, authenticated;
grant select on table public.sections to anon, authenticated;
grant select on table public.lessons to anon, authenticated;
grant select on table public.glossary_terms to anon, authenticated;
grant select on table public.lesson_glossary_links to anon, authenticated;
grant select, insert, update, delete on table public.user_lesson_progress to authenticated;

drop policy if exists tracks_public_read on public.tracks;
create policy tracks_public_read on public.tracks for select to anon, authenticated using (is_published = true);

drop policy if exists modules_public_read on public.modules;
create policy modules_public_read on public.modules for select to anon, authenticated using (is_published = true);

drop policy if exists sections_public_read on public.sections;
create policy sections_public_read on public.sections for select to anon, authenticated using (true);

drop policy if exists lessons_public_read on public.lessons;
create policy lessons_public_read on public.lessons for select to anon, authenticated using (is_published = true);

drop policy if exists glossary_public_read on public.glossary_terms;
create policy glossary_public_read on public.glossary_terms for select to anon, authenticated using (true);

drop policy if exists lesson_glossary_public_read on public.lesson_glossary_links;
create policy lesson_glossary_public_read on public.lesson_glossary_links for select to anon, authenticated using (true);

drop policy if exists user_lesson_progress_own on public.user_lesson_progress;
create policy user_lesson_progress_own
  on public.user_lesson_progress
  for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
