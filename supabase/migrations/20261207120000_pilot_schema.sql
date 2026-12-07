-- Helder pilot: schema en Row Level Security.
-- Regel: elke tabel in `public` heeft RLS aan. De test `rls.test.sql` faalt als dat ooit niet zo is.
-- Toegang loopt altijd via lidmaatschap van een school (`leden`). Een bestuur bestaat als kolom,
-- maar geeft nog geen toegang (besluit 7 dec). Iedereen in een school mag alle lessen bewerken;
-- fijnere rechten (bv. docent alleen eigen vak) kunnen later (PRD §0d).

create schema if not exists privaat;
revoke all on schema privaat from public, anon;
grant usage on schema privaat to authenticated;

-- ---------- tabellen ----------

create table public.besturen (
  id uuid primary key default gen_random_uuid(),
  naam text not null,
  aangemaakt_op timestamptz not null default now()
);

create table public.scholen (
  id uuid primary key default gen_random_uuid(),
  bestuur_id uuid references public.besturen on delete set null,
  naam text not null,
  -- Zelfde vorm als SchoolConfig in de app (jaarLabel, jaren, kolomLabel, kolommen,
  -- leergebied-ids, methodeDekking). De kerndoelen zelf staan in de code: dat is publieke SLO-inhoud.
  config jsonb not null default '{}'::jsonb,
  aangemaakt_op timestamptz not null default now()
);
create index on public.scholen (bestuur_id);

create type public.rol as enum ('coordinator', 'docent');

create table public.leden (
  school_id uuid not null references public.scholen on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  naam text not null,
  rol public.rol not null default 'docent',
  kolom text, -- welk vak; nog nergens voor rechten gebruikt
  aangemaakt_op timestamptz not null default now(),
  primary key (school_id, user_id)
);
create index on public.leden (user_id);

create table public.activiteiten (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.scholen on delete cascade,
  titel text not null check (char_length(titel) between 1 and 300),
  kolom text not null,
  jaar int,
  codes text[] not null default '{}',
  subdoelen text[] not null default '{}',
  bron text not null default 'docent' check (bron in ('methode', 'docent')),
  bron_notitie text,
  toelichting text,
  duur text,
  docent text,
  schooljaar text,
  status text check (status in ('gepland', 'gegeven')),
  in_leerlijn boolean,
  door_user uuid references auth.users on delete set null,
  door_naam text,
  op timestamptz not null default now()
);
create index on public.activiteiten (school_id);

-- Wie een vak voor een leergebied heeft nagelopen. Alleen toevoegen: de laatste telt, de rest is geschiedenis.
create table public.bevestigingen (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.scholen on delete cascade,
  leergebied_id text not null,
  kolom text not null,
  door_user uuid references auth.users on delete set null,
  door_naam text,
  op timestamptz not null default now()
);
create index on public.bevestigingen (school_id, leergebied_id, kolom, op desc);

-- Wat de school zegt over een methode-record ("we doen dit" / "doen we niet").
create table public.methode_antwoorden (
  school_id uuid not null references public.scholen on delete cascade,
  sleutel text not null, -- id van het methode-record uit de config
  waarde text not null check (waarde in ('ja', 'nee')),
  door_user uuid references auth.users on delete set null,
  door_naam text,
  op timestamptz not null default now(),
  primary key (school_id, sleutel)
);

-- Logboek. Alleen de database schrijft hierin (via triggers), niemand kan het aanpassen.
create table public.wijzigingen (
  id bigint generated always as identity primary key,
  school_id uuid not null references public.scholen on delete cascade,
  tabel text not null,
  rij text,
  actie text not null,
  oud jsonb,
  nieuw jsonb,
  door_user uuid,
  op timestamptz not null default now()
);
create index on public.wijzigingen (school_id, op desc);

-- ---------- hulpfuncties ----------
-- security definer: ze lezen `leden` zonder de RLS van `leden` zelf (anders oneindige lus).
-- search_path leeg, zodat niemand een eigen tabel `leden` kan voorschuiven.

create function privaat.is_lid(s uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.leden where school_id = s and user_id = (select auth.uid()));
$$;

create function privaat.is_coordinator(s uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.leden where school_id = s and user_id = (select auth.uid()) and rol = 'coordinator');
$$;

revoke all on function privaat.is_lid(uuid), privaat.is_coordinator(uuid) from public, anon;
grant execute on function privaat.is_lid(uuid), privaat.is_coordinator(uuid) to authenticated;

-- Zet wie en wanneer, zodat een gebruiker geen andere naam kan opgeven.
-- Zonder ingelogde gebruiker (Iris' importscript met de service-sleutel) blijft wat is meegegeven.
create function privaat.stempel() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and new.school_id is distinct from old.school_id then
    raise exception 'school_id kan niet veranderen' using errcode = '42501';
  end if;
  if (select auth.uid()) is not null then
    new.door_user := (select auth.uid());
    new.door_naam := (select naam from public.leden where school_id = new.school_id and user_id = (select auth.uid()));
    new.op := now();
  end if;
  return new;
end $$;

create function privaat.vast_school_id() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.school_id is distinct from old.school_id then
    raise exception 'school_id kan niet veranderen' using errcode = '42501';
  end if;
  return new;
end $$;

create function privaat.log() returns trigger
language plpgsql security definer set search_path = '' as $$
declare r jsonb := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
begin
  insert into public.wijzigingen (school_id, tabel, rij, actie, oud, nieuw, door_user)
  values ((r->>'school_id')::uuid, tg_table_name, coalesce(r->>'id', r->>'sleutel'), lower(tg_op),
          case when tg_op <> 'INSERT' then to_jsonb(old) end,
          case when tg_op <> 'DELETE' then to_jsonb(new) end,
          (select auth.uid()));
  return null;
end $$;

create trigger stempel before insert or update on public.activiteiten for each row execute function privaat.stempel();
create trigger stempel before insert or update on public.bevestigingen for each row execute function privaat.stempel();
create trigger stempel before insert or update on public.methode_antwoorden for each row execute function privaat.stempel();
create trigger vast_school_id before update on public.leden for each row execute function privaat.vast_school_id();

create trigger log after insert or update or delete on public.activiteiten for each row execute function privaat.log();
create trigger log after insert or update or delete on public.bevestigingen for each row execute function privaat.log();
create trigger log after insert or update or delete on public.methode_antwoorden for each row execute function privaat.log();
create trigger log after insert or update or delete on public.leden for each row execute function privaat.log();

-- ---------- rechten ----------
-- Twee muren: GRANT bepaalt welke tabellen een rol überhaupt mag aanraken, RLS welke rijen.
-- Supabase kan nieuwe tabellen automatisch openzetten voor de API (projectinstelling). Daar
-- vertrouwen we niet op: eerst alles weg, dan precies teruggeven wat nodig is. Zo werkt deze
-- migratie hetzelfde, hoe het project ook is ingesteld. De test controleert de uitkomst.
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;

-- Anoniem krijgt niets. Ingelogd:
grant select on public.besturen, public.scholen, public.wijzigingen to authenticated;
grant select, insert on public.bevestigingen to authenticated;
grant select, insert, update, delete on public.leden, public.activiteiten, public.methode_antwoorden to authenticated;

alter table public.besturen enable row level security;
alter table public.scholen enable row level security;
alter table public.leden enable row level security;
alter table public.activiteiten enable row level security;
alter table public.bevestigingen enable row level security;
alter table public.methode_antwoorden enable row level security;
alter table public.wijzigingen enable row level security;

create policy "lid ziet eigen bestuur" on public.besturen for select to authenticated
  using (exists (select 1 from public.scholen s where s.bestuur_id = besturen.id and privaat.is_lid(s.id)));

create policy "lid ziet eigen school" on public.scholen for select to authenticated
  using (privaat.is_lid(id));

create policy "lid ziet collega's" on public.leden for select to authenticated
  using (privaat.is_lid(school_id));
create policy "coordinator voegt toe" on public.leden for insert to authenticated
  with check (privaat.is_coordinator(school_id));
create policy "coordinator wijzigt" on public.leden for update to authenticated
  using (privaat.is_coordinator(school_id)) with check (privaat.is_coordinator(school_id));
create policy "coordinator verwijdert" on public.leden for delete to authenticated
  using (privaat.is_coordinator(school_id));

create policy "lid leest" on public.activiteiten for select to authenticated using (privaat.is_lid(school_id));
create policy "lid voegt toe" on public.activiteiten for insert to authenticated with check (privaat.is_lid(school_id));
create policy "lid wijzigt" on public.activiteiten for update to authenticated
  using (privaat.is_lid(school_id)) with check (privaat.is_lid(school_id));
create policy "lid verwijdert" on public.activiteiten for delete to authenticated using (privaat.is_lid(school_id));

create policy "lid leest" on public.bevestigingen for select to authenticated using (privaat.is_lid(school_id));
create policy "lid bevestigt" on public.bevestigingen for insert to authenticated with check (privaat.is_lid(school_id));

create policy "lid leest" on public.methode_antwoorden for select to authenticated using (privaat.is_lid(school_id));
create policy "lid antwoordt" on public.methode_antwoorden for insert to authenticated with check (privaat.is_lid(school_id));
create policy "lid wijzigt antwoord" on public.methode_antwoorden for update to authenticated
  using (privaat.is_lid(school_id)) with check (privaat.is_lid(school_id));
create policy "lid verwijdert antwoord" on public.methode_antwoorden for delete to authenticated using (privaat.is_lid(school_id));

create policy "lid leest logboek" on public.wijzigingen for select to authenticated using (privaat.is_lid(school_id));
