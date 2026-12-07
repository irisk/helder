-- Uitnodigen en toegang: wie mag uitnodigen, wie krijgt een account, waar komt die terecht.
begin;
create extension if not exists pgtap with schema extensions;
set local role postgres;
set local search_path = public, extensions;
select plan(28);

insert into auth.users (id, email) values
  ('11111111-0000-0000-0000-000000000001', 'docent-a@test.local'),
  ('11111111-0000-0000-0000-000000000002', 'coord-a@test.local'),
  ('22222222-0000-0000-0000-000000000002', 'coord-b@test.local');
insert into public.scholen (id, naam) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'School A'),
  ('aaaaaaaa-0000-0000-0000-000000000002', 'School B');
insert into public.leden (school_id, user_id, naam, rol) values
  ('aaaaaaaa-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000001', 'Docent A', 'docent'),
  ('aaaaaaaa-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000002', 'Coord A', 'coordinator'),
  ('aaaaaaaa-0000-0000-0000-000000000002', '22222222-0000-0000-0000-000000000002', 'Coord B', 'coordinator');

-- ---------- 1. wie mag uitnodigen ----------
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"11111111-0000-0000-0000-000000000001","role":"authenticated"}', true);
select throws_ok($$ insert into public.uitnodigingen (school_id, email, naam) values ('aaaaaaaa-0000-0000-0000-000000000001', 'x@test.local', 'X') $$,
  '42501', null, 'een docent kan niet uitnodigen');
select is((select count(*)::int from public.uitnodigingen), 0, 'een docent ziet geen uitnodigingen');

select set_config('request.jwt.claims', '{"sub":"11111111-0000-0000-0000-000000000002","role":"authenticated"}', true);
select lives_ok($$ insert into public.uitnodigingen (school_id, email, naam, kolommen) values ('aaaaaaaa-0000-0000-0000-000000000001', '  Joost@Test.LOCAL ', 'Joost', '{ned,eng}') $$,
  'coördinator A nodigt uit voor A');
select is((select email from public.uitnodigingen where naam = 'Joost'), 'joost@test.local', 'het adres wordt kleine letters, zonder spaties');
select is((select door_naam from public.uitnodigingen where naam = 'Joost'), 'Coord A', 'de uitnodiging zegt wie uitnodigde');
select throws_ok($$ insert into public.uitnodigingen (school_id, email, naam) values ('aaaaaaaa-0000-0000-0000-000000000002', 'y@test.local', 'Y') $$,
  '42501', null, 'coördinator A kan niet uitnodigen voor B');
select throws_ok($$ insert into public.uitnodigingen (school_id, email, naam) values ('aaaaaaaa-0000-0000-0000-000000000001', 'JOOST@test.local', 'Dubbel') $$,
  '23505', null, 'geen tweede open uitnodiging voor hetzelfde adres');
select throws_ok($$ update public.uitnodigingen set rol = 'coordinator' $$, '42501', null, 'een uitnodiging wijzig je niet, je trekt hem in');

-- ---------- 2. de poort ----------
-- `postgres` mag in de test niet de rol supabase_auth_admin aannemen. Dus: de functie zelf testen,
-- en apart controleren dat supabase_auth_admin precies de rechten heeft om hem te draaien.
-- Het echte bewijs (een login-mail aanvragen) staat in de end-to-end-check.
set local role postgres;
select ok(has_function_privilege('supabase_auth_admin', 'privaat.voor_nieuwe_gebruiker(jsonb)', 'EXECUTE'), 'auth mag de poort aanroepen');
select ok(has_schema_privilege('supabase_auth_admin', 'privaat', 'USAGE') and has_schema_privilege('supabase_auth_admin', 'public', 'USAGE'), 'auth mag in de schema''s kijken');
select ok(has_table_privilege('supabase_auth_admin', 'public.uitnodigingen', 'SELECT')
  and not has_table_privilege('supabase_auth_admin', 'public.uitnodigingen', 'INSERT')
  and not has_table_privilege('supabase_auth_admin', 'public.leden', 'SELECT'), 'auth leest alleen uitnodigingen, verder niets');
select is((select count(*)::int from pg_policies where tablename = 'uitnodigingen' and 'supabase_auth_admin' = any(roles) and cmd = 'SELECT'), 1, 'en er is een policy voor die rol');
select is(privaat.voor_nieuwe_gebruiker('{"user":{"email":"joost@test.local"}}'), '{}'::jsonb, 'uitgenodigd adres: toegelaten');
select is(privaat.voor_nieuwe_gebruiker('{"user":{"email":"JOOST@Test.local"}}'), '{}'::jsonb, 'hoofdletters maken niet uit');
select is(privaat.voor_nieuwe_gebruiker('{"user":{"email":"vreemde@test.local"}}')->'error'->>'http_code', '403', 'niet uitgenodigd: geweigerd');
select is(privaat.voor_nieuwe_gebruiker('{"user":{}}')->'error'->>'http_code', '403', 'geen adres: geweigerd');
set local role authenticated;
select throws_ok($$ select privaat.voor_nieuwe_gebruiker('{"user":{"email":"joost@test.local"}}') $$, '42501', null, 'een gewone gebruiker kan de poort niet aanroepen');

-- ---------- 3. account aangemaakt: lid van de juiste school ----------
set local role postgres;
insert into auth.users (id, email) values ('33333333-0000-0000-0000-000000000001', 'joost@test.local');
select is((select rol::text from public.leden where user_id = '33333333-0000-0000-0000-000000000001'), 'docent', 'Joost is lid, als docent');
select is((select school_id from public.leden where user_id = '33333333-0000-0000-0000-000000000001'), 'aaaaaaaa-0000-0000-0000-000000000001'::uuid, 'bij school A');
select is((select kolommen from public.leden where user_id = '33333333-0000-0000-0000-000000000001'), '{ned,eng}'::text[], 'met zijn twee vakken');
select isnt((select gebruikt_op from public.uitnodigingen where email = 'joost@test.local'), null, 'de uitnodiging is gebruikt');
select is(privaat.voor_nieuwe_gebruiker('{"user":{"email":"joost@test.local"}}')->'error'->>'http_code', '403', 'een gebruikte uitnodiging werkt niet nog een keer');

-- ---------- 4. bestaand account, tweede school ----------
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"22222222-0000-0000-0000-000000000002","role":"authenticated"}', true);
insert into public.uitnodigingen (school_id, email, naam, rol, jaren) values ('aaaaaaaa-0000-0000-0000-000000000002', 'joost@test.local', 'Joost', 'docent', '{5}');
set local role postgres;
select is((select count(*)::int from public.leden where user_id = '33333333-0000-0000-0000-000000000001'), 2, 'iemand met een account wordt meteen lid van de tweede school');
select is((select jaren from public.leden where user_id = '33333333-0000-0000-0000-000000000001' and school_id = 'aaaaaaaa-0000-0000-0000-000000000002'), '{5}'::int[], 'met de groep uit de uitnodiging');

-- ---------- 5. een school houdt altijd een coördinator ----------
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"22222222-0000-0000-0000-000000000002","role":"authenticated"}', true);
select throws_ok($$ delete from public.leden where user_id = '22222222-0000-0000-0000-000000000002' $$, null, 'Een school houdt altijd minstens één coördinator', 'de laatste coördinator kan niet weg');
select throws_ok($$ update public.leden set rol = 'docent' where user_id = '22222222-0000-0000-0000-000000000002' $$, null, 'Een school houdt altijd minstens één coördinator', 'en niet terug naar docent');
update public.leden set rol = 'coordinator' where user_id = '33333333-0000-0000-0000-000000000001' and school_id = 'aaaaaaaa-0000-0000-0000-000000000002';
select lives_ok($$ update public.leden set rol = 'docent' where user_id = '22222222-0000-0000-0000-000000000002' $$, 'met een tweede coördinator kan het wel');

-- ---------- 6. bevestigen per groep ----------
set local role postgres;
select throws_ok($$ insert into public.bevestigingen (school_id, leergebied_id) values ('aaaaaaaa-0000-0000-0000-000000000001', 'dg') $$,
  '23514', null, 'een bevestiging gaat over een vak of een jaar');

select * from finish();
rollback;
