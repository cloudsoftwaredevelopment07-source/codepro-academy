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
