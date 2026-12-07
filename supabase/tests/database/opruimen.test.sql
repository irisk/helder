-- /privacy belooft dat inloggegevens na drie maanden weg zijn. Deze test houdt dat eerlijk.
begin;
create extension if not exists pgtap with schema extensions;
set local role postgres;
set local search_path = public, extensions;
select plan(7);

insert into auth.users (id, email) values ('77777777-0000-0000-0000-000000000001', 'oud@test.local');
insert into auth.sessions (id, user_id, created_at, ip, user_agent) values
  ('77777777-0000-0000-0000-0000000000a1', '77777777-0000-0000-0000-000000000001', now() - interval '4 months', '192.0.2.1', 'oude browser'),
  ('77777777-0000-0000-0000-0000000000a2', '77777777-0000-0000-0000-000000000001', now() - interval '1 month', '192.0.2.2', 'nieuwe browser');
insert into auth.audit_log_entries (id, payload, created_at, ip_address) values
  ('77777777-0000-0000-0000-0000000000b1', '{}', now() - interval '4 months', '192.0.2.1'),
  ('77777777-0000-0000-0000-0000000000b2', '{}', now() - interval '1 month', '192.0.2.2');

select privaat.ruim_inloggegevens_op();

select is((select count(*)::int from auth.sessions where id = '77777777-0000-0000-0000-0000000000a1'), 0, 'een sessie van vier maanden oud is weg');
select is((select count(*)::int from auth.sessions where id = '77777777-0000-0000-0000-0000000000a2'), 1, 'een sessie van een maand oud blijft');
select is((select count(*)::int from auth.audit_log_entries where id = '77777777-0000-0000-0000-0000000000b1'), 0, 'een inlogregel van vier maanden oud is weg');
select is((select count(*)::int from auth.audit_log_entries where id = '77777777-0000-0000-0000-0000000000b2'), 1, 'een inlogregel van een maand oud blijft');
select is((select count(*)::int from cron.job where jobname = 'ruim-inloggegevens-op' and schedule = '15 3 * * *' and active), 1, 'de job staat elke nacht gepland');
select ok(not has_function_privilege('authenticated', 'privaat.ruim_inloggegevens_op()', 'execute'), 'ingelogd kan de opruiming niet zelf starten');
select ok(not has_function_privilege('anon', 'privaat.ruim_inloggegevens_op()', 'execute'), 'anoniem kan de opruiming niet starten');

select * from finish();
rollback;
