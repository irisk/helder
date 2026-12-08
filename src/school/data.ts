import { supabase } from "../login/supabase";

/* Alles wat de schoolschermen lezen en schrijven. RLS in Supabase bepaalt wat mag;
   deze functies vertalen de foutcodes alleen naar gewone zinnen. */

export type Lid = { userId: string; naam: string; rol: "coordinator" | "docent"; kolommen: string[]; jaren: number[] };
export type Uitnodiging = { id: string; email: string; naam: string; rol: Lid["rol"]; kolommen: string[]; jaren: number[]; op: string };
export type SchoolRij = { id: string; naam: string; config: unknown };

type Fout = { code?: string; message?: string } | null;

function zin(fout: Fout): string {
  if (!fout) return "";
  if (fout.message?.includes("minstens één coördinator")) return "Een school houdt altijd minstens één coördinator. Maak eerst iemand anders coördinator.";
  if (fout.code === "23505") return "Deze collega staat er al, of heeft al een open uitnodiging.";
  if (fout.code === "23514") return "Dit e-mailadres klopt niet.";
  if (fout.code === "42501") return "Dat mag alleen een coördinator van deze school.";
  return "Dat lukte niet. Probeer het opnieuw, of laat het Iris weten.";
}

const db = () => {
  if (!supabase) throw new Error("Geen verbinding met Supabase");
  return supabase;
};

export async function haalSchool(id: string): Promise<SchoolRij | null> {
  const { data } = await db().from("scholen").select("id, naam, config").eq("id", id).maybeSingle();
  return data;
}

export async function haalLeden(schoolId: string): Promise<Lid[]> {
  const { data } = await db().from("leden").select("user_id, naam, rol, kolommen, jaren").eq("school_id", schoolId).order("naam");
  return (data ?? []).map((r) => ({ userId: r.user_id, naam: r.naam, rol: r.rol, kolommen: r.kolommen ?? [], jaren: r.jaren ?? [] }));
}

// Alleen coördinatoren zien uitnodigingen (RLS); voor anderen is dit een lege lijst.
export async function haalUitnodigingen(schoolId: string): Promise<Uitnodiging[]> {
  const { data } = await db().from("uitnodigingen").select("id, email, naam, rol, kolommen, jaren, op")
    .eq("school_id", schoolId).is("gebruikt_op", null).order("op");
  return data ?? [];
}

export async function nodigUit(schoolId: string, u: Omit<Uitnodiging, "id" | "op">): Promise<string | null> {
  const { error } = await db().from("uitnodigingen").insert({ school_id: schoolId, ...u });
  return error ? zin(error) : null;
}

export async function trekIn(id: string): Promise<string | null> {
  const { error } = await db().from("uitnodigingen").delete().eq("id", id);
  return error ? zin(error) : null;
}

export async function wijzigLid(schoolId: string, userId: string, w: Partial<Pick<Lid, "naam" | "rol" | "kolommen" | "jaren">>): Promise<string | null> {
  const { error } = await db().from("leden").update(w).eq("school_id", schoolId).eq("user_id", userId);
  return error ? zin(error) : null;
}

export async function verwijderLid(schoolId: string, userId: string): Promise<string | null> {
  const { error } = await db().from("leden").delete().eq("school_id", schoolId).eq("user_id", userId);
  return error ? zin(error) : null;
}

// De opzet zoals de app hem opslaat. methodeDekking zit er bewust niet in: die zet alleen Iris,
// en de database houdt de bestaande vast.
export type RuweOpzet = {
  sector: "po" | "vo"; jaarLabel: "leerjaar" | "groep"; jaren: number[]; kolomLabel: string;
  leergebieden: string[]; kolommen: { id: string; naam: string; afk: string; methodes: string[] }[];
};

export async function slaOpzetOp(schoolId: string, naam: string, opzet: RuweOpzet): Promise<string | null> {
  const { data, error } = await db().from("scholen").update({ naam, config: opzet }).eq("id", schoolId).select("id");
  if (error) {
    const wat = error.message?.replace(/^in gebruik: /, "");
    if (error.hint === "kolom") return `${wat} kan niet weg: daar staan nog lessen, bevestigingen of collega's bij. Haal die eerst weg, of laat het vak staan.`;
    if (error.hint === "jaar") return `${opzet.jaarLabel} ${wat} kan niet weg: daar staan nog lessen, bevestigingen of collega's bij. Haal die eerst weg, of laat het staan.`;
    if (error.hint === "leergebied") return "Dit leergebied kan niet weg: er is al iets bevestigd. Laat het Iris weten als het toch weg moet.";
    if (error.code === "23514" && error.message) return error.message; // de database zegt zelf wat er mist
    return zin(error);
  }
  return data?.length ? null : "Dat mag alleen een coördinator van deze school.";
}
