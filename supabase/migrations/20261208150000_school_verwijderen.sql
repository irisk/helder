-- Een school verwijderen lukte niet (gevonden 8 dec). Bij het verwijderen gaan de leden, lessen
-- enzovoort mee (on delete cascade). Elk van die rijen schreef een regel in `wijzigingen` voor een
-- school die op dat moment al weg is, en die regel weigerde de database (foreign key). Daarmee
-- stopte het hele verwijderen, en kon de bewaartermijn op /privacy niet worden waargemaakt.
--
-- Nu: bestaat de school niet meer, dan schrijft het logboek niets. Het logboek gaat met de school
-- mee; dat is ook de bedoeling. Zelfde controle als in privaat.laatste_coordinator().

create or replace function privaat.log() returns trigger
language plpgsql security definer set search_path = '' as $$
declare r jsonb := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
begin
  if not exists (select 1 from public.scholen where id = (r->>'school_id')::uuid) then
    return null; -- de school wordt zelf verwijderd
  end if;
  insert into public.wijzigingen (school_id, tabel, rij, actie, oud, nieuw, door_user)
  values ((r->>'school_id')::uuid, tg_table_name, coalesce(r->>'id', r->>'sleutel'), lower(tg_op),
          case when tg_op <> 'INSERT' then to_jsonb(old) end,
          case when tg_op <> 'DELETE' then to_jsonb(new) end,
          (select auth.uid()));
  return null;
end $$;
