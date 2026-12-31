-- H4: ejercicios, casos de prueba con aislamiento estricto de is_hidden = true y envíos calificados

create table if not exists public.exercises (
  id uuid primary key default gen_random_uuid(),
  lesson_slug text not null,
  slug text not null unique,
  title text not null,
  language text not null check (language in ('python', 'java', 'csharp')),
  instructions text not null,
  starter_code jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists exercises_lesson_slug_idx on public.exercises (lesson_slug);

create table if not exists public.exercise_test_cases (
  id uuid primary key default gen_random_uuid(),
  exercise_id uuid not null references public.exercises (id) on delete cascade,
  code_id text not null unique,
  name text not null,
  description text not null,
  input_stdin text not null default '',
  expected_stdout_contains text,
  expected_stdout_exact text,
  assertion_code text,
  is_hidden boolean not null default false,
  sort_order int not null default 0
);

create index if not exists exercise_test_cases_exercise_idx
  on public.exercise_test_cases (exercise_id, is_hidden);

create table if not exists public.code_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  lesson_slug text not null,
  exercise_slug text not null,
  language text not null check (language in ('python', 'java', 'csharp')),
  source_code text not null,
  status text not null check (status in ('passed', 'failed', 'error', 'timeout', 'cheat_detected')),
  public_passed int not null default 0,
  public_total int not null default 0,
  hidden_passed int not null default 0,
  hidden_total int not null default 0,
  duration_ms int,
  feedback jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists code_submissions_user_id_idx on public.code_submissions (user_id);
create index if not exists code_submissions_user_exercise_idx
  on public.code_submissions (user_id, exercise_slug, created_at desc);

alter table public.exercises enable row level security;
alter table public.exercise_test_cases enable row level security;
alter table public.code_submissions enable row level security;

revoke all on table public.exercises, public.exercise_test_cases, public.code_submissions from anon, authenticated;

grant select on table public.exercises to anon, authenticated;
drop policy if exists exercises_public_read on public.exercises;
create policy exercises_public_read
  on public.exercises
  for select
  to anon, authenticated
  using (true);

-- SEGURIDAD CRÍTICA: is_hidden = true JAMÁS legible desde anon ni authenticated
grant select on table public.exercise_test_cases to anon, authenticated;
drop policy if exists exercise_test_cases_public_only on public.exercise_test_cases;
create policy exercise_test_cases_public_only
  on public.exercise_test_cases
  for select
  to anon, authenticated
  using (is_hidden = false);

-- Envíos accesibles exclusivamente al propietario autenticado con (select auth.uid())
grant select, insert on table public.code_submissions to authenticated;
drop policy if exists code_submissions_select_own on public.code_submissions;
create policy code_submissions_select_own
  on public.code_submissions
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists code_submissions_insert_own on public.code_submissions;
create policy code_submissions_insert_own
  on public.code_submissions
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);
