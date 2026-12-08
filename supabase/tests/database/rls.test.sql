-- Isolatietests: school A mag nooit bij school B. Draaien met `supabase test db`.
-- Alles gebeurt in één transactie die aan het eind wordt teruggedraaid.
begin;
create extension if not exists pgtap with schema extensions;
-- Op het gehoste project draait de test als `cli_login_postgres`, lokaal als `postgres`. Dus
-- expliciet postgres worden (ook verderop, in plaats van `reset role`), en `extensions` in het
-- zoekpad zetten, waar pgTAP staat.
set local role postgres;
set local search_path = public, extensions;
select plan(35);

-- ---------- opzet (als postgres, zonder RLS) ----------
insert into auth.users (id, email) values
  ('11111111-0000-0000-0000-000000000001', 'docent-a@test.local'),
  ('11111111-0000-0000-0000-000000000002', 'coord-a@test.local'),
  ('22222222-0000-0000-0000-000000000001', 'docent-b@test.local'),
  ('33333333-0000-0000-0000-000000000001', 'beide@test.local'),
  ('44444444-0000-0000-0000-000000000001', 'niemand@test.local');

insert into public.besturen (id, naam) values ('bbbbbbbb-0000-0000-0000-000000000001', 'Bestuur X');
insert into public.scholen (id, naam, bestuur_id) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'School A', 'bbbbbbbb-0000-0000-0000-000000000001'),
  ('aaaaaaaa-0000-0000-0000-000000000002', 'School B', 'bbbbbbbb-0000-0000-0000-000000000001');

insert into public.leden (school_id, user_id, naam, rol) values
  ('aaaaaaaa-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000001', 'Docent A', 'docent'),
  ('aaaaaaaa-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000002', 'Coord A', 'coordinator'),
  ('aaaaaaaa-0000-0000-0000-000000000002', '22222222-0000-0000-0000-000000000001', 'Docent B', 'docent'),
  ('aaaaaaaa-0000-0000-0000-000000000001', '33333333-0000-0000-0000-000000000001', 'Beide', 'docent'),
  ('aaaaaaaa-0000-0000-0000-000000000002', '33333333-0000-0000-0000-000000000001', 'Beide', 'docent');

insert into public.activiteiten (id, school_id, titel, kolom, codes, door_naam) values
  ('a0000000-0000-0000-0000-00000000000a', 'aaaaaaaa-0000-0000-0000-000000000001', 'Les A', 'ned', '{21A}', 'Docent A'),
  ('b0000000-0000-0000-0000-00000000000b', 'aaaaaaaa-0000-0000-0000-000000000002', 'Les B', 'ned', '{21A}', 'Docent B');
insert into public.bevestigingen (school_id, leergebied_id, kolom, door_naam) values
  ('aaaaaaaa-0000-0000-0000-000000000002', 'dg', 'ned', 'Docent B');
insert into public.methode_antwoorden (school_id, sleutel, waarde, door_naam) values
  ('aaaaaaaa-0000-0000-0000-000000000002', 'm1', 'ja', 'Docent B');

-- ---------- 1. de regel zelf: elke tabel heeft RLS en minstens één policy ----------
select is(
  (select count(*)::int from pg_tables where schemaname = 'public' and not rowsecurity), 0,
  'elke tabel in public heeft RLS aan');
select is(
  (select count(*)::int from pg_tables t where schemaname = 'public'
     and not exists (select 1 from pg_policies p where p.schemaname = 'public' and p.tablename = t.tablename)), 0,
  'elke tabel in public heeft minstens één policy');

-- ---------- 1b. rechten (GRANT): anoniem niets, ingelogd precies de lijst ----------
-- Vangt een nieuwe tabel die automatisch voor de API is opengezet.
select is(
  (select count(*)::int from pg_tables t, unnest(array['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER']) p
     where t.schemaname = 'public' and has_table_privilege('anon', format('public.%I', t.tablename), p)), 0,
  'anon heeft op geen enkele tabel rechten');
select is(
  (select string_agg(t.tablename::text || ':' || p, ', ' order by t.tablename::text collate "C", p collate "C")
     from pg_tables t, unnest(array['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER']) p
     where t.schemaname = 'public' and has_table_privilege('authenticated', format('public.%I', t.tablename), p)),
  'activiteiten:DELETE, activiteiten:INSERT, activiteiten:SELECT, activiteiten:UPDATE, besturen:SELECT, '
  'bevestigingen:INSERT, bevestigingen:SELECT, leden:DELETE, leden:SELECT, '
  'methode_antwoorden:DELETE, methode_antwoorden:INSERT, methode_antwoorden:SELECT, methode_antwoorden:UPDATE, '
  'scholen:SELECT, uitnodigingen:DELETE, uitnodigingen:INSERT, uitnodigingen:SELECT, wijzigingen:SELECT',
  'ingelogd heeft precies de bedoelde rechten, niets meer');

-- ---------- 2. anoniem ziet niets ----------
set local role anon;
select throws_ok($$ select * from public.activiteiten $$, '42501', null, 'anoniem: geen toegang tot activiteiten');
select throws_ok($$ select * from public.scholen $$, '42501', null, 'anoniem: geen toegang tot scholen');
select throws_ok($$ select * from public.leden $$, '42501', null, 'anoniem: geen toegang tot leden');
set local role postgres;

-- ---------- 3. docent A leest alleen school A ----------
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"11111111-0000-0000-0000-000000000001","role":"authenticated"}', true);

select is((select count(*)::int from public.scholen), 1, 'A ziet één school');
select is((select naam from public.scholen), 'School A', 'en dat is school A');
select is((select count(*)::int from public.activiteiten where school_id = 'aaaaaaaa-0000-0000-0000-000000000002'), 0, 'A ziet geen lessen van B');
select is((select count(*)::int from public.leden where school_id = 'aaaaaaaa-0000-0000-0000-000000000002'), 0, 'A ziet geen leden van B');
select is((select count(*)::int from public.bevestigingen), 0, 'A ziet geen bevestigingen van B');
select is((select count(*)::int from public.methode_antwoorden), 0, 'A ziet geen methode-antwoorden van B');
select is((select count(*)::int from public.wijzigingen where school_id = 'aaaaaaaa-0000-0000-0000-000000000002'), 0, 'A ziet het logboek van B niet');
select is((select count(*)::int from public.besturen), 1, 'A ziet het eigen bestuur');

-- ---------- 4. docent A schrijft niet in school B ----------
select throws_ok($$ insert into public.activiteiten (school_id, titel, kolom) values ('aaaaaaaa-0000-0000-0000-000000000002', 'Inbraak', 'ned') $$,
  '42501', null, 'A kan geen les toevoegen bij B');
select throws_ok($$ insert into public.bevestigingen (school_id, leergebied_id, kolom) values ('aaaaaaaa-0000-0000-0000-000000000002', 'dg', 'ned') $$,
  '42501', null, 'A kan niet bevestigen bij B');
select throws_ok($$ insert into public.methode_antwoorden (school_id, sleutel, waarde) values ('aaaaaaaa-0000-0000-0000-000000000002', 'm2', 'nee') $$,
  '42501', null, 'A kan geen methode-antwoord geven bij B');
select lives_ok($$ update public.activiteiten set titel = 'Overschreven' where id = 'b0000000-0000-0000-0000-00000000000b' $$, 'update op B loopt zonder fout...');
select lives_ok($$ delete from public.activiteiten where id = 'b0000000-0000-0000-0000-00000000000b' $$, 'delete op B loopt zonder fout...');
select throws_ok($$ update public.activiteiten set school_id = 'aaaaaaaa-0000-0000-0000-000000000002' where id = 'a0000000-0000-0000-0000-00000000000a' $$,
  '42501', null, 'A kan een eigen les niet naar B verhuizen');

-- ---------- 5. wat niemand mag ----------
select throws_ok($$ insert into public.leden (school_id, user_id, naam) values ('aaaaaaaa-0000-0000-0000-000000000001', '44444444-0000-0000-0000-000000000001', 'Nieuw') $$,
  '42501', null, 'een docent kan geen leden toevoegen');
select is_empty($$ update public.scholen set naam = 'X' returning id $$, 'een docent wijzigt geen school (dat doet de coördinator)');
select throws_ok($$ update public.scholen set bestuur_id = null $$, '42501', null, 'niemand wijzigt het bestuur van een school');
select throws_ok($$ insert into public.wijzigingen (school_id, tabel, actie) values ('aaaaaaaa-0000-0000-0000-000000000001', 'x', 'x') $$,
  '42501', null, 'niemand schrijft in het logboek');
select throws_ok($$ delete from public.wijzigingen $$, '42501', null, 'niemand wist het logboek');

-- ---------- 6. stempel: je kunt niet als iemand anders schrijven ----------
insert into public.activiteiten (school_id, titel, kolom, door_naam, door_user)
  values ('aaaaaaaa-0000-0000-0000-000000000001', 'Eigen les', 'ned', 'Iemand anders', '22222222-0000-0000-0000-000000000001');
select is((select door_naam from public.activiteiten where titel = 'Eigen les'), 'Docent A', 'de naam komt uit leden, niet uit de invoer');
select is((select door_user from public.activiteiten where titel = 'Eigen les'), '11111111-0000-0000-0000-000000000001'::uuid, 'de gebruiker komt uit de login');
select is((select count(*)::int from public.wijzigingen where tabel = 'activiteiten' and actie = 'insert' and door_user = '11111111-0000-0000-0000-000000000001'), 1,
  'de nieuwe les staat in het logboek');

-- ---------- 7. iemand in twee scholen kan niets tussen ze verschuiven ----------
select set_config('request.jwt.claims', '{"sub":"33333333-0000-0000-0000-000000000001","role":"authenticated"}', true);
select is((select count(*)::int from public.scholen), 2, 'lid van twee scholen ziet er twee');
select throws_ok($$ update public.activiteiten set school_id = 'aaaaaaaa-0000-0000-0000-000000000002' where id = 'a0000000-0000-0000-0000-00000000000a' $$,
  '42501', 'school_id kan niet veranderen', 'ook dan kan een les niet van school wisselen');

-- ---------- 8. een coördinator beheert alleen de eigen school ----------
select set_config('request.jwt.claims', '{"sub":"11111111-0000-0000-0000-000000000002","role":"authenticated"}', true);
select throws_ok($$ insert into public.leden (school_id, user_id, naam) values ('aaaaaaaa-0000-0000-0000-000000000001', '44444444-0000-0000-0000-000000000001', 'Nieuw') $$,
  '42501', null, 'ook een coördinator voegt niemand rechtstreeks toe: dat gaat via een uitnodiging');
select throws_ok($$ insert into public.leden (school_id, user_id, naam, rol) values ('aaaaaaaa-0000-0000-0000-000000000002', '11111111-0000-0000-0000-000000000002', 'Coord A', 'coordinator') $$,
  '42501', null, 'coördinator A kan zichzelf niet aan B toevoegen');

-- ---------- 9. nakijken als postgres: is B echt onaangeroerd? ----------
set local role postgres;
select is((select titel from public.activiteiten where id = 'b0000000-0000-0000-0000-00000000000b'), 'Les B', 'de update van A heeft B niet geraakt');
select is((select school_id from public.activiteiten where id = 'a0000000-0000-0000-0000-00000000000a'), 'aaaaaaaa-0000-0000-0000-000000000001'::uuid, 'les A staat nog bij A');

select * from finish();
rollback;
