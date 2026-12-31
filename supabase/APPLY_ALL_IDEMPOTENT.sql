-- E1: perfiles, consentimiento y optimización idempotente de public.user_progress

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  preferred_track text,
  ui_prefs jsonb not null default '{"fontSize":16,"ligatures":false,"highContrast":false,"theme":"system"}'::jsonb,
  role text not null default 'student' check (role in ('student', 'admin')),
  birth_year integer,
  age_verified boolean not null default false,
  consent_accepted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profiles_role_idx on public.profiles (role);

alter table public.profiles enable row level security;

revoke all on table public.profiles from anon, authenticated;
grant select, insert, update on table public.profiles to authenticated;

drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own
  on public.profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (
    id,
    full_name,
    birth_year,
    age_verified,
    consent_accepted_at
  )
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    nullif(new.raw_user_meta_data ->> 'birth_year', '')::integer,
    coalesce((new.raw_user_meta_data ->> 'age_verified')::boolean, false),
    nullif(new.raw_user_meta_data ->> 'consent_accepted_at', '')::timestamptz
  )
  on conflict (id) do update
    set full_name = excluded.full_name,
        birth_year = coalesce(excluded.birth_year, public.profiles.birth_year),
        age_verified = public.profiles.age_verified or excluded.age_verified,
        consent_accepted_at = coalesce(excluded.consent_accepted_at, public.profiles.consent_accepted_at),
        updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Tabla previa creada manualmente por el propietario. Se crea solo si no existe.
create table if not exists public.user_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  track_slug text,
  module_code text,
  lesson_slug text,
  percent_complete integer not null default 0,
  last_activity_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

alter table public.user_progress add column if not exists track_slug text;
alter table public.user_progress add column if not exists module_code text;
alter table public.user_progress add column if not exists lesson_slug text;
alter table public.user_progress add column if not exists percent_complete integer not null default 0;
alter table public.user_progress add column if not exists last_activity_at timestamptz not null default now();

create index if not exists user_progress_user_id_idx on public.user_progress (user_id);

alter table public.user_progress enable row level security;

revoke all on table public.user_progress from anon, authenticated;
grant select, insert, update, delete on table public.user_progress to authenticated;

drop policy if exists user_progress_select_own on public.user_progress;
drop policy if exists "Users can view own progress" on public.user_progress;
drop policy if exists "Enable read access for users based on user_id" on public.user_progress;
create policy user_progress_select_own
  on public.user_progress
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists user_progress_insert_own on public.user_progress;
create policy user_progress_insert_own
  on public.user_progress
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists user_progress_update_own on public.user_progress;
create policy user_progress_update_own
  on public.user_progress
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists user_progress_delete_own on public.user_progress;
create policy user_progress_delete_own
  on public.user_progress
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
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
-- E5: ejercicios, pruebas ocultas y entregas

create table if not exists public.exercises (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid references public.lessons (id) on delete set null,
  slug text not null unique,
  title text not null,
  instructions_md text not null,
  language text not null,
  starter_files_json jsonb not null,
  max_score integer not null,
  pass_threshold integer not null,
  test_framework text not null check (test_framework in ('pytest', 'junit5', 'xunit'))
);

create table if not exists public.exercise_test_cases (
  id uuid primary key default gen_random_uuid(),
  exercise_id uuid not null references public.exercises (id) on delete cascade,
  name text not null,
  is_hidden boolean not null default false,
  test_code text not null,
  stdin text,
  expected_output text,
  weight numeric not null default 1,
  order_index integer not null default 0
);

create index if not exists exercise_test_cases_exercise_id_idx on public.exercise_test_cases (exercise_id);
create index if not exists exercise_test_cases_hidden_idx on public.exercise_test_cases (exercise_id, is_hidden);

create table if not exists public.code_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  exercise_id uuid not null references public.exercises (id) on delete cascade,
  language text not null,
  files_json jsonb not null,
  is_graded boolean not null default false,
  verdict text not null check (verdict in ('passed', 'failed', 'error', 'timeout', 'cheat_detected')),
  score integer not null default 0,
  public_results_json jsonb not null default '[]'::jsonb,
  hidden_passed_count integer not null default 0,
  hidden_total_count integer not null default 0,
  execution_receipt_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists code_submissions_user_created_idx
  on public.code_submissions (user_id, created_at desc);

alter table public.exercises enable row level security;
alter table public.exercise_test_cases enable row level security;
alter table public.code_submissions enable row level security;

revoke all on table public.exercises from anon, authenticated;
revoke all on table public.exercise_test_cases from anon, authenticated;
revoke all on table public.code_submissions from anon, authenticated;

grant select on table public.exercises to anon, authenticated;
grant select on table public.exercise_test_cases to anon, authenticated;
grant select on table public.code_submissions to authenticated;

drop policy if exists exercises_public_read on public.exercises;
create policy exercises_public_read on public.exercises for select to anon, authenticated using (true);

drop policy if exists exercise_test_cases_public_only on public.exercise_test_cases;
create policy exercise_test_cases_public_only
  on public.exercise_test_cases
  for select
  to anon, authenticated
  using (is_hidden = false);

drop policy if exists code_submissions_select_own on public.code_submissions;
create policy code_submissions_select_own
  on public.code_submissions
  for select
  to authenticated
  using ((select auth.uid()) = user_id);
-- E6: plantillas, credenciales emitidas y lista de revocación

create table if not exists public.badge_templates (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  type text not null check (type in ('lab_badge', 'module_badge', 'track_certificate')),
  name text not null,
  description text not null,
  criteria_md text not null,
  alignment_json jsonb not null,
  image_svg_template text not null,
  required_module_ids uuid[] not null default '{}',
  required_exercise_ids uuid[] not null default '{}'
);

create table if not exists public.issued_credentials (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  template_id uuid not null references public.badge_templates (id),
  verification_code text not null unique,
  recipient_name text not null,
  identity_hash text not null,
  identity_salt text not null,
  ob3_jsonld jsonb not null,
  status text not null check (status in ('active', 'revoked')),
  bitstring_index integer not null unique,
  revoked_reason text,
  issued_at timestamptz not null default now(),
  valid_until timestamptz
);

create index if not exists issued_credentials_user_id_idx on public.issued_credentials (user_id);

create table if not exists public.revocation_lists (
  id uuid primary key default gen_random_uuid(),
  list_id text not null unique,
  encoded_list text not null,
  updated_at timestamptz not null default now()
);

alter table public.badge_templates enable row level security;
alter table public.issued_credentials enable row level security;
alter table public.revocation_lists enable row level security;

revoke all on table public.badge_templates from anon, authenticated;
revoke all on table public.issued_credentials from anon, authenticated;
revoke all on table public.revocation_lists from anon, authenticated;

grant select on table public.badge_templates to anon, authenticated;
grant select on table public.issued_credentials to authenticated;

drop policy if exists badge_templates_public_read on public.badge_templates;
create policy badge_templates_public_read on public.badge_templates for select to anon, authenticated using (true);

drop policy if exists issued_credentials_select_own on public.issued_credentials;
create policy issued_credentials_select_own
  on public.issued_credentials
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create or replace function public.get_public_credential(p_code text)
returns table (
  verification_code text,
  status text,
  ob3_jsonld jsonb,
  issued_at timestamptz
)
language sql
security definer
set search_path = public
as $$
  select verification_code, status, ob3_jsonld, issued_at
  from public.issued_credentials
  where verification_code = p_code;
$$;

revoke all on function public.get_public_credential(text) from public;
grant execute on function public.get_public_credential(text) to anon, authenticated;
