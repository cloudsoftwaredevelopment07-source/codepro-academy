begin;
select plan(3);
select has_table('public', 'exercise_test_cases', 'existe exercise_test_cases');
select ok(
  (
    select qual like '%is_hidden = false%'
    from pg_policies
    where schemaname = 'public'
      and tablename = 'exercise_test_cases'
      and policyname = 'exercise_test_cases_public_only'
  ),
  'authenticated y anon solo leen is_hidden = false'
);
select ok(
  (
    select relrowsecurity from pg_class where oid = 'public.exercise_test_cases'::regclass
  ),
  'RLS activo en exercise_test_cases'
);
select * from finish();
rollback;
