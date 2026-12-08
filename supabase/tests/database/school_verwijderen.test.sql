-- Een school helemaal verwijderen lukt, en alles van die school gaat mee. Dit is de bewaartermijn
-- op /privacy: "binnen een maand nadat een school stopt". Alleen Iris doet dit, niet de app.
begin;
create extension if not exists pgtap with schema extensions;
set local role postgres;
set local search_path = public, extensions;
select plan(5);

insert into auth.users (id, email) values
  ('77777777-0000-0000-0000-000000000001', 'coord-g@test.local'),
  ('77777777-0000-0000-0000-000000000002', 'docent-g@test.local');
insert into public.scholen (id, naam) values
  ('aaaaaaaa-0000-0000-0000-000000000070', 'School G'),
  ('aaaaaaaa-0000-0000-0000-000000000071', 'School H blijft');
insert into public.leden (school_id, user_id, naam, rol) values
  ('aaaaaaaa-0000-0000-0000-000000000070', '77777777-0000-0000-0000-000000000001', 'Coord G', 'coordinator'),
  ('aaaaaaaa-0000-0000-0000-000000000070', '77777777-0000-0000-0000-000000000002', 'Docent G', 'docent'),
  ('aaaaaaaa-0000-0000-0000-000000000071', '77777777-0000-0000-0000-000000000001', 'Coord G', 'coordinator');
insert into public.activiteiten (school_id, titel, kolom, codes, door_naam) values
  ('aaaaaaaa-0000-0000-0000-000000000070', 'Les G', 'ned', '{21A}', 'Docent G'),
  ('aaaaaaaa-0000-0000-0000-000000000071', 'Les H', 'ned', '{21A}', 'Coord G');
insert into public.bevestigingen (school_id, leergebied_id, kolom) values ('aaaaaaaa-0000-0000-0000-000000000070', 'dg', 'ned');
insert into public.methode_antwoorden (school_id, sleutel, waarde) values ('aaaaaaaa-0000-0000-0000-000000000070', 'm-x-21A-0', 'ja');
insert into public.uitnodigingen (school_id, email, naam) values ('aaaaaaaa-0000-0000-0000-000000000070', 'nog@test.local', 'Nog Iemand');

-- de app kan geen school verwijderen
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"77777777-0000-0000-0000-000000000001","role":"authenticated"}', true);
select throws_ok($$ delete from public.scholen where id = 'aaaaaaaa-0000-0000-0000-000000000070' $$, '42501', null,
  'een coördinator kan de school niet verwijderen via de app');

-- Iris wel
set local role postgres;
select set_config('request.jwt.claims', '', true);
select lives_ok($$ delete from public.scholen where id = 'aaaaaaaa-0000-0000-0000-000000000070' $$,
  'een school met leden, lessen en een logboek kan weg');
select is((select count(*)::int from (
    select school_id from public.leden union all select school_id from public.activiteiten
    union all select school_id from public.bevestigingen union all select school_id from public.methode_antwoorden
    union all select school_id from public.uitnodigingen union all select school_id from public.wijzigingen) x
  where school_id = 'aaaaaaaa-0000-0000-0000-000000000070'), 0, 'niets van die school blijft over, ook het logboek niet');
select is((select count(*)::int from public.activiteiten where school_id = 'aaaaaaaa-0000-0000-0000-000000000071'), 1,
  'een andere school houdt alles');
select is((select count(*)::int from public.leden where user_id = '77777777-0000-0000-0000-000000000001'), 1,
  'de coördinator blijft lid van de andere school');

select * from finish();
rollback;
