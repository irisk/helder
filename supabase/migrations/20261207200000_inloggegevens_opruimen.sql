-- /privacy belooft: inloggegevens (IP-adres, browser) zijn na drie maanden weg.
-- Supabase ruimt die zelf niet op, dus doet deze job het elke nacht.
--
-- Waar ze staan:
--   auth.audit_log_entries  een regel per inlog-gebeurtenis, met IP-adres
--   auth.sessions           een regel per sessie, met IP-adres en browser
--   auth.mfa_challenges     met IP-adres; Helder gebruikt geen MFA, maar voor de volledigheid
--
-- Een sessie die ouder is dan drie maanden verdwijnt helemaal: wie dan nog ingelogd was,
-- logt opnieuw in met een mail. Dat is eenvoudiger en zekerder dan alleen het IP wissen.
-- De logs van Supabase zelf (API en Auth) bewaren IP-adressen korter dan drie maanden.

create extension if not exists pg_cron with schema pg_catalog;

create or replace function privaat.ruim_inloggegevens_op() returns void
language plpgsql security definer set search_path = '' as $$
begin
  delete from auth.audit_log_entries where created_at < now() - interval '3 months';
  delete from auth.sessions where created_at < now() - interval '3 months';
  delete from auth.mfa_challenges where created_at < now() - interval '3 months';
end $$;

revoke all on function privaat.ruim_inloggegevens_op() from public, anon, authenticated;

-- Elke nacht om 03:15 UTC. Met dezelfde naam opnieuw plannen vervangt de job, dus dit mag twee keer draaien.
select cron.schedule('ruim-inloggegevens-op', '15 3 * * *', $$select privaat.ruim_inloggegevens_op()$$);
