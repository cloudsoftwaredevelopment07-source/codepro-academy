begin;
select plan(4);
select has_table('public', 'tracks', 'existe tracks');
select has_table('public', 'glossary_terms', 'existe glossary_terms');
select has_index('public', 'user_lesson_progress', 'user_lesson_progress_user_id_idx', 'índice user_id');
select ok(
  (select relrowsecurity from pg_class where oid = 'public.user_lesson_progress'::regclass),
  'RLS en user_lesson_progress'
);
select * from finish();
rollback;
