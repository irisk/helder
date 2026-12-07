-- Een collega komt er alleen nog bij via een uitnodiging.
-- Tot nu toe kon een coördinator elk bestaand account rechtstreeks in `leden` zetten, en elke kolom
-- van een lid wijzigen, ook van wie de rij is (user_id). Nu:
--  * toevoegen: alleen via `uitnodigingen`. De triggers uit de vorige migratie maken er een lid van.
--  * wijzigen: alleen naam, rol, kolommen en jaren. Niet user_id, niet school_id, niet de tijdstempels.

drop policy "coordinator voegt toe" on public.leden;
revoke insert, update on public.leden from authenticated;
grant update (naam, rol, kolommen, jaren) on public.leden to authenticated;

-- Een uitnodiging voor iemand die al bij deze school staat, wordt geweigerd (23505) in plaats van
-- stil als gebruikt gemarkeerd. Anders zegt het scherm "stuur dit bericht" aan iemand die er al is.
create or replace function privaat.uitnodiging_bestaande_gebruiker() returns trigger
language plpgsql security definer set search_path = '' as $$
declare uid uuid;
begin
  select id into uid from auth.users where lower(email) = new.email limit 1;
  if uid is not null then
    if exists (select 1 from public.leden where school_id = new.school_id and user_id = uid) then
      raise exception 'Deze collega staat al bij deze school' using errcode = '23505';
    end if;
    insert into public.leden (school_id, user_id, naam, rol, kolommen, jaren)
    values (new.school_id, uid, new.naam, new.rol, new.kolommen, new.jaren);
    update public.uitnodigingen set gebruikt_op = now(), gebruikt_door = uid where id = new.id;
  end if;
  return null;
end $$;
