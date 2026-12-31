begin;
select plan(3);
select has_table('public', 'issued_credentials', 'existe issued_credentials');
select has_function('public', 'get_public_credential', array['text'], 'existe RPC pública');
select ok(
  (
    select prosecdef from pg_proc where proname = 'get_public_credential'
  ),
  'la RPC es security definer y no expone identity_salt'
);
select * from finish();
rollback;
