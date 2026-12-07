-- Wie iets deed en wanneer, zet de database, ook bij bewerken, bevestigen en antwoorden.
begin;
create extension if not exists pgtap with schema extensions;
set local role postgres;
set local search_path = public, extensions;
select plan(11);

insert into auth.users (id, email) values
  ('55555555-0000-0000-0000-000000000001', 'sam@test.local'),
  ('55555555-0000-0000-0000-000000000002', 'noor@test.local');
insert into public.scholen (id, naam) values ('aaaaaaaa-0000-0000-0000-0000000000d0', 'School D');
insert into public.leden (school_id, user_id, naam, rol, kolommen) values
  ('aaaaaaaa-0000-0000-0000-0000000000d0', '55555555-0000-0000-0000-000000000001', 'Sam', 'docent', '{eng}'),
  ('aaaaaaaa-0000-0000-0000-0000000000d0', '55555555-0000-0000-0000-000000000002', 'Noor', 'coordinator', '{ned}');
-- een oude les van Noor, van vorig jaar
insert into public.activiteiten (id, school_id, titel, kolom, codes, door_user, door_naam, op) values
  ('d0000000-0000-0000-0000-00000000000d', 'aaaaaaaa-0000-0000-0000-0000000000d0', 'Oude les', 'eng', '{21A}',
   '55555555-0000-0000-0000-000000000002', 'Noor', now() - interval '1 year');

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"55555555-0000-0000-0000-000000000001","role":"authenticated"}', true);

-- Sam bewerkt de les en probeert de naam en datum mee te sturen
update public.activiteiten set titel = 'Bijgewerkte les', door_naam = 'Noor', op = now() - interval '2 years'
  where id = 'd0000000-0000-0000-0000-00000000000d';
select is((select door_naam from public.activiteiten where id = 'd0000000-0000-0000-0000-00000000000d'), 'Sam', 'bewerken: de naam wordt die van wie bewerkt');
select ok((select op > now() - interval '1 minute' from public.activiteiten where id = 'd0000000-0000-0000-0000-00000000000d'), 'bewerken: de datum wordt nu');

insert into public.bevestigingen (school_id, leergebied_id, kolom, door_naam) values ('aaaaaaaa-0000-0000-0000-0000000000d0', 'dg', 'eng', 'Noor');
select is((select door_naam from public.bevestigingen where school_id = 'aaaaaaaa-0000-0000-0000-0000000000d0'), 'Sam', 'bevestigen: met de eigen naam');

insert into public.methode_antwoorden (school_id, sleutel, waarde) values ('aaaaaaaa-0000-0000-0000-0000000000d0', 'm-x-21A-0', 'ja')
  on conflict (school_id, sleutel) do update set waarde = excluded.waarde;
select is((select door_naam from public.methode_antwoorden where sleutel = 'm-x-21A-0'), 'Sam', 'antwoorden: met de eigen naam');

-- Noor verandert het antwoord: nu staat haar naam erbij
select set_config('request.jwt.claims', '{"sub":"55555555-0000-0000-0000-000000000002","role":"authenticated"}', true);
insert into public.methode_antwoorden (school_id, sleutel, waarde) values ('aaaaaaaa-0000-0000-0000-0000000000d0', 'm-x-21A-0', 'nee')
  on conflict (school_id, sleutel) do update set waarde = excluded.waarde;
select is((select waarde || ' ' || door_naam from public.methode_antwoorden where sleutel = 'm-x-21A-0'), 'nee Noor', 'een nieuw antwoord overschrijft, met de nieuwe naam');

-- PO: een leerkracht bevestigt een groep (jaar), niet een vak
insert into public.bevestigingen (school_id, leergebied_id, jaar, door_naam) values ('aaaaaaaa-0000-0000-0000-0000000000d0', 'dg', 5, 'Sam');
select is((select door_naam || ' ' || coalesce(kolom, '-') from public.bevestigingen where jaar = 5), 'Noor -', 'groep bevestigen: per jaar, met de eigen naam');
select throws_ok($$ insert into public.bevestigingen (school_id, leergebied_id) values ('aaaaaaaa-0000-0000-0000-0000000000d0', 'dg') $$, '23514', null, 'een bevestiging zonder vak of groep kan niet');

-- Bevestigingen zijn alleen toevoegen: niemand wist of verandert ze
select throws_ok($$ update public.bevestigingen set kolom = 'ned' $$, '42501', null, 'een bevestiging verandert niet');
select throws_ok($$ delete from public.bevestigingen $$, '42501', null, 'een bevestiging verdwijnt niet');

-- Verwijderen mag iedereen van de school; de log bewaart de hele les, zodat die terug kan
delete from public.activiteiten where id = 'd0000000-0000-0000-0000-00000000000d';
select is((select count(*)::int from public.activiteiten where id = 'd0000000-0000-0000-0000-00000000000d'), 0, 'een lid verwijdert een les');
set local role postgres;
select is((select oud->>'titel' from public.wijzigingen where rij = 'd0000000-0000-0000-0000-00000000000d' and actie = 'delete'), 'Bijgewerkte les', 'de log bewaart de verwijderde les');

select * from finish();
rollback;
