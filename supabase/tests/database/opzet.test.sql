-- De coördinator richt de school in en past de opzet aan; de database bewaakt de vorm.
begin;
create extension if not exists pgtap with schema extensions;
set local role postgres;
set local search_path = public, extensions;
select plan(16);

insert into auth.users (id, email) values
  ('66666666-0000-0000-0000-000000000001', 'coord@test.local'),
  ('66666666-0000-0000-0000-000000000002', 'docent@test.local'),
  ('66666666-0000-0000-0000-000000000003', 'ander@test.local');
insert into public.scholen (id, naam, config) values
  ('aaaaaaaa-0000-0000-0000-0000000000e0', 'School E', '{}'),
  ('aaaaaaaa-0000-0000-0000-0000000000f0', 'School F', '{}');
insert into public.leden (school_id, user_id, naam, rol) values
  ('aaaaaaaa-0000-0000-0000-0000000000e0', '66666666-0000-0000-0000-000000000001', 'Coord', 'coordinator'),
  ('aaaaaaaa-0000-0000-0000-0000000000e0', '66666666-0000-0000-0000-000000000002', 'Docent', 'docent'),
  ('aaaaaaaa-0000-0000-0000-0000000000f0', '66666666-0000-0000-0000-000000000003', 'Ander', 'coordinator');

create temp table opzet as select
  '{"sector":"vo","jaarLabel":"leerjaar","jaren":[1,2,3],"kolomLabel":"vak","leergebieden":["dg"],
    "kolommen":[{"id":"ned","naam":"Nederlands","afk":"NED","methodes":["Boek A"]},
                {"id":"inf","naam":"Informatica","afk":"INF","methodes":[]}],
    "methodeDekking":{"Boek A":[{"code":"21A","jaar":1}]}}'::jsonb as c;
grant select on opzet to authenticated;

-- ---------- de docent ----------
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"66666666-0000-0000-0000-000000000002","role":"authenticated"}', true);
select is_empty($$ update public.scholen set config = (select c from opzet) where id = 'aaaaaaaa-0000-0000-0000-0000000000e0' returning id $$,
  'een docent richt de school niet in');

-- ---------- de coördinator van een andere school ----------
select set_config('request.jwt.claims', '{"sub":"66666666-0000-0000-0000-000000000003","role":"authenticated"}', true);
select is_empty($$ update public.scholen set naam = 'Gekaapt' where id = 'aaaaaaaa-0000-0000-0000-0000000000e0' returning id $$,
  'een coördinator wijzigt geen andere school');

-- ---------- de coördinator ----------
select set_config('request.jwt.claims', '{"sub":"66666666-0000-0000-0000-000000000001","role":"authenticated"}', true);
select lives_ok($$ update public.scholen set naam = 'School E-college', config = (select c from opzet) where id = 'aaaaaaaa-0000-0000-0000-0000000000e0' $$,
  'de coördinator richt de eigen school in');
select is((select naam from public.scholen where id = 'aaaaaaaa-0000-0000-0000-0000000000e0'), 'School E-college', 'de naam is aangepast');
select is((select config->>'sector' from public.scholen where id = 'aaaaaaaa-0000-0000-0000-0000000000e0'), 'vo', 'de opzet staat erin');
select ok(not (select config ? 'methodeDekking' from public.scholen where id = 'aaaaaaaa-0000-0000-0000-0000000000e0'),
  'methodeDekking uit de app wordt niet bewaard');
select is((select count(*)::int from public.wijzigingen where tabel = 'scholen' and rij = 'aaaaaaaa-0000-0000-0000-0000000000e0'), 1,
  'de wijziging staat in het logboek');

-- vorm
select throws_ok($$ update public.scholen set config = jsonb_set(config, '{sector}', '"mbo"') where id = 'aaaaaaaa-0000-0000-0000-0000000000e0' $$,
  '23514', null, 'onbekende sector kan niet');
select throws_ok($$ update public.scholen set config = jsonb_set(config, '{jaren}', '[1,1]') where id = 'aaaaaaaa-0000-0000-0000-0000000000e0' $$,
  '23514', null, 'dubbele jaren kunnen niet');
select throws_ok($$ update public.scholen set config = jsonb_set(config, '{leergebieden}', '["lob"]') where id = 'aaaaaaaa-0000-0000-0000-0000000000e0' $$,
  '23514', null, 'onbekend leergebied kan niet');
select throws_ok($$ update public.scholen set config = jsonb_set(config, '{kolommen}', '[{"id":"a","naam":"A","afk":"A","methodes":[]},{"id":"a","naam":"B","afk":"B","methodes":[]}]') where id = 'aaaaaaaa-0000-0000-0000-0000000000e0' $$,
  '23514', null, 'twee vakken met dezelfde code kan niet');
select throws_ok($$ update public.scholen set config = '{}' where id = 'aaaaaaaa-0000-0000-0000-0000000000e0' $$,
  '23514', null, 'een ingerichte school kan niet leeg worden');

-- wat in gebruik is, blijft
insert into public.activiteiten (school_id, titel, kolom, jaar, codes) values
  ('aaaaaaaa-0000-0000-0000-0000000000e0', 'Les', 'inf', 2, '{21A}');
select throws_ok($$ update public.scholen set config = jsonb_set(config, '{kolommen}', (config->'kolommen') - 1) where id = 'aaaaaaaa-0000-0000-0000-0000000000e0' $$,
  '23514', 'in gebruik: Informatica', 'een vak met lessen kan niet weg');
select throws_ok($$ update public.scholen set config = jsonb_set(config, '{jaren}', '[1,3]') where id = 'aaaaaaaa-0000-0000-0000-0000000000e0' $$,
  '23514', 'in gebruik: 2', 'een jaar met lessen kan niet weg');
select lives_ok($$ update public.scholen set config = jsonb_set(jsonb_set(config, '{jaren}', '[1,2]'),
    '{kolommen}', (config->'kolommen') || '[{"id":"ges","naam":"Geschiedenis","afk":"GES","methodes":[]}]') where id = 'aaaaaaaa-0000-0000-0000-0000000000e0' $$,
  'een ongebruikt jaar weghalen en een vak toevoegen mag');

-- methodeDekking van Iris blijft staan als de app de opzet opslaat
set local role postgres;
select set_config('request.jwt.claims', '', true);
update public.scholen set config = config || '{"methodeDekking":{"Boek A":[]}}' where id = 'aaaaaaaa-0000-0000-0000-0000000000e0';
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"66666666-0000-0000-0000-000000000001","role":"authenticated"}', true);
update public.scholen set config = (config - 'methodeDekking') where id = 'aaaaaaaa-0000-0000-0000-0000000000e0';
select ok((select config ? 'methodeDekking' from public.scholen where id = 'aaaaaaaa-0000-0000-0000-0000000000e0'),
  'methodeDekking van Iris blijft staan');

select * from finish();
rollback;
