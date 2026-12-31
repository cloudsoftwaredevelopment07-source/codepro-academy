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
