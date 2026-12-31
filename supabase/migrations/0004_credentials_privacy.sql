-- H5: certificaciones Open Badges 3.0 / W3C VC 2.0, lista de revocación y privacidad

create table if not exists public.badge_templates (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null,
  criteria_narrative text not null,
  required_lessons text[] not null default array[]::text[],
  alignments jsonb not null default '[]'::jsonb,
  accent_color text not null default '#3B82F6',
  created_at timestamptz not null default now()
);

create table if not exists public.revocation_lists (
  id text primary key,
  encoded_list text not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.issued_credentials (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  template_slug text not null,
  verification_code text not null unique,
  recipient_display_name text not null,
  recipient_hash text not null,
  recipient_salt text not null,
  credential_json jsonb not null,
  status_list_index int not null default 0,
  revoked boolean not null default false,
  revoked_at timestamptz,
  revocation_reason text,
  issued_at timestamptz not null default now()
);

create index if not exists issued_credentials_user_id_idx
  on public.issued_credentials (user_id);
create index if not exists issued_credentials_code_idx
  on public.issued_credentials (verification_code);

alter table public.badge_templates enable row level security;
alter table public.revocation_lists enable row level security;
alter table public.issued_credentials enable row level security;

revoke all on table public.badge_templates, public.revocation_lists, public.issued_credentials from anon, authenticated;

grant select on table public.badge_templates to anon, authenticated;
drop policy if exists badge_templates_public_read on public.badge_templates;
create policy badge_templates_public_read
  on public.badge_templates for select to anon, authenticated using (true);

grant select on table public.revocation_lists to anon, authenticated;
drop policy if exists revocation_lists_public_read on public.revocation_lists;
create policy revocation_lists_public_read
  on public.revocation_lists for select to anon, authenticated using (true);

grant select, insert, update on table public.issued_credentials to authenticated;
drop policy if exists issued_credentials_select_own on public.issued_credentials;
create policy issued_credentials_select_own
  on public.issued_credentials
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists issued_credentials_insert_own on public.issued_credentials;
create policy issued_credentials_insert_own
  on public.issued_credentials
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists issued_credentials_update_own on public.issued_credentials;
create policy issued_credentials_update_own
  on public.issued_credentials
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- RPC pública segura para /verify/[code] (sin exponer PII ni user_id)
create or replace function public.get_public_credential(p_code text)
returns table (
  verification_code text,
  template_slug text,
  recipient_display_name text,
  credential_json jsonb,
  revoked boolean,
  revoked_at timestamptz,
  revocation_reason text,
  issued_at timestamptz
)
language sql
security definer
set search_path = public
as $$
  select
    ic.verification_code,
    ic.template_slug,
    ic.recipient_display_name,
    ic.credential_json,
    ic.revoked,
    ic.revoked_at,
    ic.revocation_reason,
    ic.issued_at
  from public.issued_credentials ic
  where ic.verification_code = p_code
  limit 1;
$$;

revoke all on function public.get_public_credential(text) from public;
grant execute on function public.get_public_credential(text) to anon, authenticated;
