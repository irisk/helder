import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/* De verbinding met Supabase (Frankfurt, of lokaal tijdens het bouwen).
   De publishable key mag in de browser: wat iemand mag zien, bepaalt RLS in de database,
   niet deze sleutel. De secret key komt hier nooit.
   Zonder de twee variabelen (zoals nu op productie) is er geen verbinding en zegt
   /inloggen dat inloggen nog niet kan. */

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const sleutel = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

export const supabase: SupabaseClient | null = url && sleutel ? createClient(url, sleutel) : null;
