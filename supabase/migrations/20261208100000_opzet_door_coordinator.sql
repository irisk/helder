-- De coördinator richt de school zelf in (onboarding) en kan de opzet later aanpassen.
-- Iris maakt alleen de school met een naam en nodigt de coördinator uit.
--
--  * wijzigen: alleen naam en config, alleen door een coördinator van die school.
--  * de database controleert de vorm van de opzet, zodat een kapotte opzet de app niet breekt.
--  * een vak, jaar of leergebied dat nog gebruikt wordt, kan niet weg. Anders verdwijnen
--    lessen, bevestigingen of collega's stil van de kaart.
--  * methodeDekking (welke methode welk kerndoel raakt) zet alleen Iris, niet de app.
--  * elke wijziging komt in het logboek, met de oude en de nieuwe opzet.

grant update (naam, config) on public.scholen to authenticated;

create policy "coordinator wijzigt eigen school" on public.scholen for update to authenticated
  using (privaat.is_coordinator(id)) with check (privaat.is_coordinator(id));

create function privaat.controleer_opzet() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  c jsonb := new.config;
  oud jsonb := old.config;
  k jsonb;
  weg text;
  weg_jaar int;
begin
  if (select auth.uid()) is not null then
    -- De koppeling methode → kerndoel komt van Iris, niet uit de app.
    if oud ? 'methodeDekking' then c := jsonb_set(c, '{methodeDekking}', oud->'methodeDekking');
    else c := c - 'methodeDekking';
    end if;
    new.config := c;
  end if;

  if new.naam is null or btrim(new.naam) = '' then
    raise exception 'De school heeft een naam nodig.' using errcode = '23514';
  end if;

  -- Een lege opzet mag (zo begint een school), maar alleen als er nog niets bestond.
  if c = '{}'::jsonb then
    if oud <> '{}'::jsonb then raise exception 'De opzet kan niet leeg worden.' using errcode = '23514'; end if;
    return new;
  end if;

  if jsonb_typeof(c) <> 'object'
     or c->>'sector' is null or c->>'sector' not in ('po', 'vo')
     or jsonb_typeof(c->'jaarLabel') is distinct from 'string' or btrim(c->>'jaarLabel') = ''
     or jsonb_typeof(c->'kolomLabel') is distinct from 'string' or btrim(c->>'kolomLabel') = ''
     or jsonb_typeof(c->'jaren') is distinct from 'array' or jsonb_array_length(c->'jaren') = 0
     or jsonb_typeof(c->'leergebieden') is distinct from 'array' or jsonb_array_length(c->'leergebieden') = 0
     or jsonb_typeof(c->'kolommen') is distinct from 'array' or jsonb_array_length(c->'kolommen') = 0 then
    raise exception 'De opzet mist iets: sector, jaren, leergebieden en minstens één vak.' using errcode = '23514';
  end if;

  if exists (select 1 from jsonb_array_elements(c->'jaren') j
             where jsonb_typeof(j) <> 'number' or (j #>> '{}') !~ '^[0-9]+$' or (j #>> '{}')::int not between 1 and 12)
     or (select count(distinct j) <> count(*) from jsonb_array_elements(c->'jaren') j) then
    raise exception 'De jaren moeten verschillende hele getallen zijn.' using errcode = '23514';
  end if;

  if exists (select 1 from jsonb_array_elements(c->'leergebieden') l where l #>> '{}' not in ('dg', 'burgerschap'))
     or (select count(distinct l) <> count(*) from jsonb_array_elements(c->'leergebieden') l) then
    raise exception 'Onbekend leergebied.' using errcode = '23514';
  end if;

  for k in select * from jsonb_array_elements(c->'kolommen') loop
    if jsonb_typeof(k) <> 'object'
       or jsonb_typeof(k->'id') is distinct from 'string' or btrim(k->>'id') = ''
       or jsonb_typeof(k->'naam') is distinct from 'string' or btrim(k->>'naam') = ''
       or jsonb_typeof(k->'afk') is distinct from 'string' or btrim(k->>'afk') = ''
       or jsonb_typeof(k->'methodes') is distinct from 'array'
       or exists (select 1 from jsonb_array_elements(k->'methodes') m where jsonb_typeof(m) <> 'string' or btrim(m #>> '{}') = '') then
      raise exception 'Elk vak heeft een naam en een afkorting nodig.' using errcode = '23514';
    end if;
  end loop;
  if (select count(distinct x->>'id') <> count(*) from jsonb_array_elements(c->'kolommen') x) then
    raise exception 'Twee vakken hebben dezelfde code.' using errcode = '23514';
  end if;

  -- Wat nog gebruikt wordt, kan niet weg.
  if oud ? 'kolommen' then
    for weg in
      select x->>'id' from jsonb_array_elements(oud->'kolommen') x
      except select x->>'id' from jsonb_array_elements(c->'kolommen') x
    loop
      if exists (select 1 from public.activiteiten where school_id = new.id and kolom = weg)
         or exists (select 1 from public.bevestigingen where school_id = new.id and kolom = weg)
         or exists (select 1 from public.leden where school_id = new.id and weg = any(kolommen))
         or exists (select 1 from public.uitnodigingen where school_id = new.id and weg = any(kolommen)) then
        raise exception 'in gebruik: %', (select x->>'naam' from jsonb_array_elements(oud->'kolommen') x where x->>'id' = weg)
          using errcode = '23514', hint = 'kolom';
      end if;
    end loop;
  end if;
  if oud ? 'jaren' then
    for weg_jaar in
      select (j #>> '{}')::int from jsonb_array_elements(oud->'jaren') j
      except select (j #>> '{}')::int from jsonb_array_elements(c->'jaren') j
    loop
      if exists (select 1 from public.activiteiten where school_id = new.id and jaar = weg_jaar)
         or exists (select 1 from public.bevestigingen where school_id = new.id and jaar = weg_jaar)
         or exists (select 1 from public.leden where school_id = new.id and weg_jaar = any(jaren))
         or exists (select 1 from public.uitnodigingen where school_id = new.id and weg_jaar = any(jaren)) then
        raise exception 'in gebruik: %', weg_jaar using errcode = '23514', hint = 'jaar';
      end if;
    end loop;
  end if;
  if oud ? 'leergebieden' then
    for weg in
      select l #>> '{}' from jsonb_array_elements(oud->'leergebieden') l
      except select l #>> '{}' from jsonb_array_elements(c->'leergebieden') l
    loop
      if exists (select 1 from public.bevestigingen where school_id = new.id and leergebied_id = weg) then
        raise exception 'in gebruik: %', weg using errcode = '23514', hint = 'leergebied';
      end if;
    end loop;
  end if;

  return new;
end $$;

create trigger controleer_opzet before update on public.scholen
  for each row execute function privaat.controleer_opzet();

-- privaat.log() leest school_id uit de rij; bij scholen heet dat id. Daarom een eigen logfunctie.
create function privaat.log_school() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.naam is distinct from old.naam or new.config is distinct from old.config then
    insert into public.wijzigingen (school_id, tabel, rij, actie, oud, nieuw, door_user)
    values (new.id, 'scholen', new.id::text, 'update',
            jsonb_build_object('naam', old.naam, 'config', old.config),
            jsonb_build_object('naam', new.naam, 'config', new.config),
            (select auth.uid()));
  end if;
  return null;
end $$;

create trigger log after update on public.scholen
  for each row execute function privaat.log_school();

revoke all on function privaat.controleer_opzet(), privaat.log_school() from public, anon, authenticated;
