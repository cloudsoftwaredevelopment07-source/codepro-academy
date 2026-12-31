-- 0005: CodePro Studio — Espacios de trabajo y archivos multi-archivo estilo VS Code (100% idempotente)

create table if not exists public.studio_workspaces (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  language text not null check (language in ('python', 'java', 'csharp')),
  entry_file text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.studio_files (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.studio_workspaces (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  path text not null,
  is_folder boolean not null default false,
  content text not null default '',
  updated_at timestamptz not null default now(),
  unique (workspace_id, path)
);

-- Índices B-tree obligatorios
create index if not exists studio_workspaces_user_id_idx
  on public.studio_workspaces (user_id);

create index if not exists studio_files_user_id_idx
  on public.studio_files (user_id);

create index if not exists studio_files_workspace_path_idx
  on public.studio_files (workspace_id, path);

-- Seguridad a nivel de fila (RLS) estricta
alter table public.studio_workspaces enable row level security;
alter table public.studio_files enable row level security;

revoke all on table public.studio_workspaces, public.studio_files from public, anon, authenticated;
grant select, insert, update, delete on table public.studio_workspaces, public.studio_files to authenticated;

drop policy if exists studio_workspaces_select_own on public.studio_workspaces;
create policy studio_workspaces_select_own
  on public.studio_workspaces
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists studio_workspaces_insert_own on public.studio_workspaces;
create policy studio_workspaces_insert_own
  on public.studio_workspaces
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists studio_workspaces_update_own on public.studio_workspaces;
create policy studio_workspaces_update_own
  on public.studio_workspaces
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists studio_workspaces_delete_own on public.studio_workspaces;
create policy studio_workspaces_delete_own
  on public.studio_workspaces
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists studio_files_select_own on public.studio_files;
create policy studio_files_select_own
  on public.studio_files
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists studio_files_insert_own on public.studio_files;
create policy studio_files_insert_own
  on public.studio_files
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists studio_files_update_own on public.studio_files;
create policy studio_files_update_own
  on public.studio_files
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists studio_files_delete_own on public.studio_files;
create policy studio_files_delete_own
  on public.studio_files
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
