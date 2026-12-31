-- pgTAP: RLS de profiles y user_progress
begin;
select plan(8);

select has_table('public', 'profiles', 'existe public.profiles');
select has_table('public', 'user_progress', 'existe public.user_progress');
select has_index('public', 'user_progress', 'user_progress_user_id_idx', 'índice B-tree en user_id');

select policies_are(
  'public',
  'profiles',
  array['profiles_select_own', 'profiles_insert_own', 'profiles_update_own'],
  'profiles tiene políticas propias'
);

select policies_are(
  'public',
  'user_progress',
  array[
    'user_progress_select_own',
    'user_progress_insert_own',
    'user_progress_update_own',
    'user_progress_delete_own'
  ],
  'user_progress tiene políticas propias'
);

select ok(
  (
    select bool_and(qual like '%SELECT auth.uid()%' or with_check like '%SELECT auth.uid()%')
    from pg_policies
    where schemaname = 'public' and tablename in ('profiles', 'user_progress')
  ),
  'las políticas envuelven auth.uid() en SELECT'
);

select ok(
  (
    select bool_and(roles = array['authenticated']::name[])
    from pg_policies
    where schemaname = 'public' and tablename in ('profiles', 'user_progress')
  ),
  'las políticas declaran TO authenticated'
);

select ok(
  (
    select relrowsecurity
    from pg_class
    where oid = 'public.user_progress'::regclass
  ),
  'RLS activo en user_progress'
);

select * from finish();
rollback;
