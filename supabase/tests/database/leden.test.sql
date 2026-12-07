-- Wat een coördinator aan een lid mag wijzigen, en wat niet.
begin;
create extension if not exists pgtap with schema extensions;
set local role postgres;
set local search_path = public, extensions;
select plan(9);

insert into auth.users (id, email) values
  ('11111111-0000-0000-0000-0000000000c1', 'coord@test.local'),
  ('11111111-0000-0000-0000-0000000000d1', 'docent@test.local'),
  ('11111111-0000-0000-0000-0000000000e1', 'buiten@test.local');
insert into public.scholen (id, naam) values ('aaaaaaaa-0000-0000-0000-0000000000c0', 'School C');
insert into public.leden (school_id, user_id, naam, rol, kolommen) values
  ('aaaaaaaa-0000-0000-0000-0000000000c0', '11111111-0000-0000-0000-0000000000c1', 'Coord', 'coordinator', '{}'),
  ('aaaaaaaa-0000-0000-0000-0000000000c0', '11111111-0000-0000-0000-0000000000d1', 'Docent', 'docent', '{ned}');

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"11111111-0000-0000-0000-0000000000c1","role":"authenticated"}', true);

select lives_ok($$ update public.leden set kolommen = '{ned,eng}', jaren = '{1,2}', naam = 'Docent D'
  where user_id = '11111111-0000-0000-0000-0000000000d1' $$, 'coördinator wijzigt vakken, jaren en naam');
select lives_ok($$ update public.leden set rol = 'coordinator' where user_id = '11111111-0000-0000-0000-0000000000d1' $$,
  'coördinator maakt een collega coördinator');
select throws_ok($$ update public.leden set user_id = '11111111-0000-0000-0000-0000000000e1' where user_id = '11111111-0000-0000-0000-0000000000d1' $$,
  '42501', null, 'van wie een rij is, verandert niet');
select throws_ok($$ insert into public.leden (school_id, user_id, naam) values ('aaaaaaaa-0000-0000-0000-0000000000c0', '11111111-0000-0000-0000-0000000000e1', 'Buiten') $$,
  '42501', null, 'niemand rechtstreeks toevoegen');
select throws_ok($$ insert into public.uitnodigingen (school_id, email, naam) values ('aaaaaaaa-0000-0000-0000-0000000000c0', 'docent@test.local', 'Nog een keer') $$,
  '23505', null, 'wie al bij de school staat, kun je niet nog eens uitnodigen');

select lives_ok($$ update public.leden set rol = 'docent' where user_id = '11111111-0000-0000-0000-0000000000c1' $$,
  'een coördinator kan stoppen als er nog een is');

-- docent D is nu de enige coördinator; die kan zichzelf niet weghalen
select set_config('request.jwt.claims', '{"sub":"11111111-0000-0000-0000-0000000000d1","role":"authenticated"}', true);
select throws_ok($$ delete from public.leden where user_id = '11111111-0000-0000-0000-0000000000d1' $$,
  null, 'Een school houdt altijd minstens één coördinator', 'de laatste coördinator blijft');

set local role postgres;
select is((select kolommen from public.leden where user_id = '11111111-0000-0000-0000-0000000000d1'), '{ned,eng}'::text[], 'de vakken zijn opgeslagen');
select is((select count(*)::int from public.leden where user_id = '11111111-0000-0000-0000-0000000000e1'), 0, 'het account van buiten zit er niet in');

select * from finish();
rollback;
