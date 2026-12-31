-- H2: catálogo curricular, glosario vivo con búsqueda en español y progreso por lección

create table if not exists public.tracks (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  language text not null check (language in ('python', 'java', 'csharp')),
  tagline text not null,
  description text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.modules (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  slug text not null unique,
  title text not null,
  level text not null,
  summary text not null,
  competencies jsonb not null default '[]'::jsonb,
  languages text[] not null default array['python']::text[],
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.sections (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules (id) on delete cascade,
  slug text not null unique,
  title text not null,
  description text not null,
  sort_order int not null default 0
);

create index if not exists sections_module_id_idx on public.sections (module_id);

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules (id) on delete cascade,
  section_id uuid not null references public.sections (id) on delete cascade,
  slug text not null unique,
  title text not null,
  subtitle text not null,
  language text not null check (language in ('python', 'java', 'csharp')),
  duration_min int not null default 15,
  sort_order int not null default 0,
  content_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists lessons_module_id_idx on public.lessons (module_id);
create index if not exists lessons_section_id_idx on public.lessons (section_id);

create table if not exists public.glossary_terms (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  term text not null,
  category text not null,
  module_code text not null,
  short_definition text not null,
  analogy text not null,
  analogy_limit text not null,
  technical_definition text not null,
  examples jsonb not null default '{}'::jsonb,
  common_mistake text not null,
  search_vector tsvector generated always as (
    setweight(to_tsvector('spanish', coalesce(term, '')), 'A') ||
    setweight(to_tsvector('spanish', coalesce(short_definition, '')), 'B') ||
    setweight(to_tsvector('spanish', coalesce(technical_definition, '') || ' ' || coalesce(analogy, '')), 'C')
  ) stored
);

create index if not exists glossary_terms_search_gin_idx
  on public.glossary_terms using gin (search_vector);

create table if not exists public.lesson_glossary_links (
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  glossary_term_id uuid not null references public.glossary_terms (id) on delete cascade,
  primary key (lesson_id, glossary_term_id)
);

create index if not exists lesson_glossary_links_term_idx
  on public.lesson_glossary_links (glossary_term_id);

create table if not exists public.user_lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  lesson_slug text not null,
  module_slug text not null,
  primm_stage text not null default 'predict',
  prediction_text text,
  draft_code jsonb not null default '{}'::jsonb,
  completed boolean not null default false,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (user_id, lesson_slug)
);

create index if not exists user_lesson_progress_user_id_idx
  on public.user_lesson_progress (user_id);
create index if not exists user_lesson_progress_user_module_idx
  on public.user_lesson_progress (user_id, module_slug);

-- RLS para tablas públicas de currículo (solo lectura para anon/authenticated)
alter table public.tracks enable row level security;
alter table public.modules enable row level security;
alter table public.sections enable row level security;
alter table public.lessons enable row level security;
alter table public.glossary_terms enable row level security;
alter table public.lesson_glossary_links enable row level security;
alter table public.user_lesson_progress enable row level security;

revoke all on table public.tracks, public.modules, public.sections, public.lessons, public.glossary_terms, public.lesson_glossary_links from anon, authenticated;
grant select on table public.tracks, public.modules, public.sections, public.lessons, public.glossary_terms, public.lesson_glossary_links to anon, authenticated;

drop policy if exists tracks_public_read on public.tracks;
create policy tracks_public_read on public.tracks for select to anon, authenticated using (true);

drop policy if exists modules_public_read on public.modules;
create policy modules_public_read on public.modules for select to anon, authenticated using (true);

drop policy if exists sections_public_read on public.sections;
create policy sections_public_read on public.sections for select to anon, authenticated using (true);

drop policy if exists lessons_public_read on public.lessons;
create policy lessons_public_read on public.lessons for select to anon, authenticated using (true);

drop policy if exists glossary_terms_public_read on public.glossary_terms;
create policy glossary_terms_public_read on public.glossary_terms for select to anon, authenticated using (true);

drop policy if exists lesson_glossary_links_public_read on public.lesson_glossary_links;
create policy lesson_glossary_links_public_read on public.lesson_glossary_links for select to anon, authenticated using (true);

-- RLS estricta por usuario autenticado con (select auth.uid())
revoke all on table public.user_lesson_progress from anon, authenticated;
grant select, insert, update, delete on table public.user_lesson_progress to authenticated;

drop policy if exists user_lesson_progress_select_own on public.user_lesson_progress;
create policy user_lesson_progress_select_own
  on public.user_lesson_progress
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists user_lesson_progress_insert_own on public.user_lesson_progress;
create policy user_lesson_progress_insert_own
  on public.user_lesson_progress
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists user_lesson_progress_update_own on public.user_lesson_progress;
create policy user_lesson_progress_update_own
  on public.user_lesson_progress
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists user_lesson_progress_delete_own on public.user_lesson_progress;
create policy user_lesson_progress_delete_own
  on public.user_lesson_progress
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
