-- Helder pilot, stap 2: uitnodigen en toegang (design/07-toegang-en-onboarding.md §6).
-- Nieuwe migratie: de eerste draait al in Frankfurt en wordt niet meer aangepast.

-- ---------- leden: meerdere vakken, en groepen of leerjaren ----------
-- Een VO-docent geeft soms twee vakken, een PO-leerkracht heeft een groep (of een combinatiegroep).
alter table public.leden drop column kolom;
alter table public.leden
  add column kolommen text[] not null default '{}',
  add column jaren int[] not null default '{}';

-- ---------- bevestigingen: per vak óf per jaar ----------
-- Een PO-leerkracht bevestigt een groep, geen vakgebied.
alter table public.bevestigingen alter column kolom drop not null;
alter table public.bevestigingen add column jaar int;
alter table public.bevestigingen add constraint bevestiging_vak_of_jaar check (kolom is not null or jaar is not null);

-- ---------- uitnodigingen ----------
create table public.uitnodigingen (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.scholen on delete cascade,
  email text not null check (email = lower(btrim(email)) and email like '%_@_%'),
  naam text not null check (char_length(naam) between 1 and 200),
  rol public.rol not null default 'docent',
  kolommen text[] not null default '{}',
  jaren int[] not null default '{}',
  door_user uuid references auth.users on delete set null,
  door_naam text,
  op timestamptz not null default now(),
  gebruikt_op timestamptz,
  gebruikt_door uuid references auth.users on delete set null
);
-- Eén open uitnodiging per adres per school.
create unique index uitnodigingen_open_per_school on public.uitnodigingen (school_id, email) where gebruikt_op is null;
create index uitnodigingen_open_email on public.uitnodigingen (email) where gebruikt_op is null;

-- Hoofdletters en spaties maken niet uit: "Joost@School.nl " wordt "joost@school.nl".
create function privaat.normaliseer_email() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.email := lower(btrim(new.email));
  return new;
end $$;
create trigger a_normaliseer before insert or update on public.uitnodigingen for each row execute function privaat.normaliseer_email();
create trigger b_stempel before insert or update on public.uitnodigingen for each row execute function privaat.stempel();
-- Bewust geen logboek-trigger: het logboek is leesbaar voor alle leden, en dan zouden docenten
-- de e-mailadressen van collega's zien. De tabel zelf bewaart wie wanneer uitnodigde.

-- Iemand die al een account heeft (bijvoorbeeld bij een andere school) wordt meteen lid.
create function privaat.uitnodiging_bestaande_gebruiker() returns trigger
language plpgsql security definer set search_path = '' as $$
declare uid uuid;
begin
  select id into uid from auth.users where lower(email) = new.email limit 1;
  if uid is not null then
    insert into public.leden (school_id, user_id, naam, rol, kolommen, jaren)
    values (new.school_id, uid, new.naam, new.rol, new.kolommen, new.jaren)
    on conflict (school_id, user_id) do nothing;
    update public.uitnodigingen set gebruikt_op = now(), gebruikt_door = uid where id = new.id;
  end if;
  return null;
end $$;
create trigger c_bestaande_gebruiker after insert on public.uitnodigingen for each row execute function privaat.uitnodiging_bestaande_gebruiker();

-- Nieuw account aangemaakt: alle open uitnodigingen voor dat adres worden lidmaatschappen.
create function privaat.koppel_uitnodigingen() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.leden (school_id, user_id, naam, rol, kolommen, jaren)
  select u.school_id, new.id, u.naam, u.rol, u.kolommen, u.jaren
  from public.uitnodigingen u
  where u.email = lower(new.email) and u.gebruikt_op is null
  on conflict (school_id, user_id) do nothing;
  update public.uitnodigingen set gebruikt_op = now(), gebruikt_door = new.id
  where email = lower(new.email) and gebruikt_op is null;
  return new;
end $$;
create trigger helder_koppel_uitnodigingen after insert on auth.users for each row execute function privaat.koppel_uitnodigingen();

-- ---------- de poort: alleen uitgenodigde adressen krijgen een account ----------
-- Supabase roept dit aan vóór een nieuw account bestaat. Volgens de docs geen security definer:
-- de rol supabase_auth_admin krijgt precies wat nodig is, en niet meer.
create function privaat.voor_nieuwe_gebruiker(event jsonb) returns jsonb
language plpgsql stable set search_path = '' as $$
declare mail text := lower(btrim(event->'user'->>'email'));
begin
  if mail is not null and exists (select 1 from public.uitnodigingen where email = mail and gebruikt_op is null) then
    return '{}'::jsonb;
  end if;
  return jsonb_build_object('error', jsonb_build_object('http_code', 403, 'message', 'Dit adres is niet uitgenodigd voor Helder.'));
end $$;
revoke execute on function privaat.voor_nieuwe_gebruiker(jsonb) from public, anon, authenticated;
grant usage on schema privaat to supabase_auth_admin;
grant usage on schema public to supabase_auth_admin;
grant execute on function privaat.voor_nieuwe_gebruiker(jsonb) to supabase_auth_admin;
grant select on public.uitnodigingen to supabase_auth_admin;

-- ---------- een school houdt altijd een coördinator ----------
create function privaat.laatste_coordinator() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.rol = 'coordinator'
     and (tg_op = 'DELETE' or new.rol <> 'coordinator')
     and exists (select 1 from public.scholen where id = old.school_id) -- school wordt niet zelf verwijderd
     and not exists (select 1 from public.leden where school_id = old.school_id and rol = 'coordinator' and user_id <> old.user_id) then
    raise exception 'Een school houdt altijd minstens één coördinator';
  end if;
  return coalesce(new, old);
end $$;
create trigger laatste_coordinator before update or delete on public.leden for each row execute function privaat.laatste_coordinator();

-- ---------- rechten en RLS ----------
revoke all on public.uitnodigingen from anon, authenticated;
grant select, insert, delete on public.uitnodigingen to authenticated;
alter table public.uitnodigingen enable row level security;

create policy "coordinator ziet uitnodigingen" on public.uitnodigingen for select to authenticated
  using (privaat.is_coordinator(school_id));
create policy "coordinator nodigt uit" on public.uitnodigingen for insert to authenticated
  with check (privaat.is_coordinator(school_id));
create policy "coordinator trekt in" on public.uitnodigingen for delete to authenticated
  using (privaat.is_coordinator(school_id) and gebruikt_op is null);
create policy "auth controleert open uitnodigingen" on public.uitnodigingen for select to supabase_auth_admin
  using (gebruikt_op is null);
