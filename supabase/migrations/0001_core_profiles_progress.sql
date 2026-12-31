-- H1: perfiles de usuario y optimización idempotente de public.user_progress

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  preferred_track text not null default 'python-3-14',
  ui_prefs jsonb not null default '{"fontSize":15,"ligatures":false,"highContrast":false,"theme":"dark"}'::jsonb,
  role text not null default 'student' check (role in ('student', 'admin')),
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
    consent_accepted_at
  )
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    coalesce(
      nullif(new.raw_user_meta_data ->> 'consent_accepted_at', '')::timestamptz,
      now()
    )
  )
  on conflict (id) do update
    set full_name = coalesce(excluded.full_name, public.profiles.full_name),
        consent_accepted_at = coalesce(excluded.consent_accepted_at, public.profiles.consent_accepted_at),
        updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Preserva y optimiza la tabla preexistente public.user_progress
create table if not exists public.user_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  track_slug text,
  module_slug text,
  lesson_slug text,
  primm_stage text default 'predict',
  prediction_text text,
  draft_code jsonb default '{}'::jsonb,
  completed boolean not null default false,
  last_activity_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_progress add column if not exists track_slug text;
alter table public.user_progress add column if not exists module_slug text;
alter table public.user_progress add column if not exists lesson_slug text;
alter table public.user_progress add column if not exists primm_stage text default 'predict';
alter table public.user_progress add column if not exists prediction_text text;
alter table public.user_progress add column if not exists draft_code jsonb default '{}'::jsonb;
alter table public.user_progress add column if not exists completed boolean not null default false;
alter table public.user_progress add column if not exists last_activity_at timestamptz not null default now();
alter table public.user_progress add column if not exists updated_at timestamptz not null default now();

create index if not exists user_progress_user_id_idx on public.user_progress (user_id);
create index if not exists user_progress_user_lesson_idx on public.user_progress (user_id, lesson_slug);

alter table public.user_progress enable row level security;

revoke all on table public.user_progress from anon, authenticated;
grant select, insert, update, delete on table public.user_progress to authenticated;

drop policy if exists user_progress_select_own on public.user_progress;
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
