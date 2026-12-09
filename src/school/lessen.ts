import { useCallback, useEffect, useState } from "react";
import { datumVan, schooljaarVan, vandaagISO } from "../dekkingskaart/tijd";
import type { Activiteit, ActiviteitVelden, MethodeAntwoord, Nagelopen } from "../dekkingskaart/types";
import { supabase } from "../login/supabase";

/* Lessen, bevestigingen en methode-antwoorden van één school, uit Supabase.
   Vertaalt de tabellen naar de vormen die de schermen van de dekkingskaart al gebruiken, zodat
   "Mijn vak" hetzelfde scherm blijft als in de demo. Wie iets deed en wanneer, zet de database
   (trigger `stempel`); wat de browser daarvoor meestuurt, telt niet. */

type LesRij = {
  id: string; titel: string; kolom: string; jaar: number | null; codes: string[]; subdoelen: string[];
  bron: "methode" | "docent"; bron_notitie: string | null; toelichting: string | null; duur: string | null;
  docent: string | null; schooljaar: string | null; status: "gepland" | "gegeven" | null; in_leerlijn: boolean | null;
  door_naam: string | null; op: string;
};

const naarActiviteit = (r: LesRij): Activiteit => ({
  id: r.id, titel: r.titel, kolom: r.kolom, jaar: r.jaar, codes: r.codes, bron: r.bron,
  door: r.door_naam ?? "Onbekend", op: datumVan(r.op),
  toelichting: r.toelichting ?? undefined, duur: r.duur ?? undefined, docent: r.docent ?? undefined,
  schooljaar: r.schooljaar ?? undefined, status: r.status ?? undefined, inLeerlijn: r.in_leerlijn ?? undefined,
  subdoelen: r.subdoelen.length ? r.subdoelen : undefined, bronNotitie: r.bron_notitie ?? undefined,
});

// Velden uit het formulier naar kolommen. `door` laten we weg: de database vult de naam in.
const naarRij = (v: ActiviteitVelden) => ({
  titel: v.titel, jaar: v.jaar, codes: v.codes, subdoelen: v.subdoelen ?? [],
  toelichting: v.toelichting ?? null, in_leerlijn: v.inLeerlijn ?? null, status: v.status ?? null,
});

const FOUT = "Opslaan lukte niet. Probeer het opnieuw; blijft het misgaan, laat het Iris weten.";

export function useLessen(schoolId: string, mijnNaam: string) {
  const [activiteiten, setActiviteiten] = useState<Activiteit[] | null>(null);
  // per leergebied, per kolom: de laatste bevestiging
  const [nagelopenPer, setNagelopenPer] = useState<Record<string, Record<string, Nagelopen>>>({});
  // PO: per leergebied, per groep (jaar): de laatste bevestiging van een leerkracht
  const [nagelopenJaarPer, setNagelopenJaarPer] = useState<Record<string, Record<number, Nagelopen>>>({});
  const [antwoorden, setAntwoorden] = useState<Record<string, MethodeAntwoord>>({});
  const [fout, setFout] = useState<string | null>(null);

  const laad = useCallback(async () => {
    if (!supabase) return;
    const [les, bev, ant] = await Promise.all([
      supabase.from("activiteiten").select("*").eq("school_id", schoolId).order("op"),
      supabase.from("bevestigingen").select("leergebied_id, kolom, jaar, door_naam, op").eq("school_id", schoolId).order("op"),
      supabase.from("methode_antwoorden").select("sleutel, waarde, door_naam, op").eq("school_id", schoolId),
    ]);
    if (les.error || bev.error || ant.error) {
      setFout("De lessen konden niet worden geladen. Herlaad de pagina; blijft het misgaan, laat het Iris weten.");
      return;
    }
    setActiviteiten((les.data as LesRij[]).map(naarActiviteit));
    const per: Record<string, Record<string, Nagelopen>> = {};
    const perJaar: Record<string, Record<number, Nagelopen>> = {};
    for (const b of bev.data) {
      // oplopend gesorteerd: de laatste overschrijft. Een bevestiging is per vak (VO) of per groep (PO).
      const n = { door: b.door_naam ?? "Onbekend", op: datumVan(b.op) };
      if (b.kolom) (per[b.leergebied_id] ??= {})[b.kolom] = n;
      else if (b.jaar !== null) (perJaar[b.leergebied_id] ??= {})[b.jaar] = n;
    }
    setNagelopenPer(per);
    setNagelopenJaarPer(perJaar);
    setAntwoorden(Object.fromEntries(ant.data.map((a) => [a.sleutel, { waarde: a.waarde, door: a.door_naam ?? "Onbekend", op: datumVan(a.op) }])));
  }, [schoolId]);

  useEffect(() => {
    laad();
  }, [laad]);

  const schrijf = async (actie: () => PromiseLike<{ error: unknown }>) => {
    const { error } = await actie();
    setFout(error ? FOUT : null);
    await laad();
    return !error; // zodat een scherm pas "Dank je" zegt als het echt is opgeslagen
  };

  const db = supabase!;
  return {
    laden: activiteiten === null && !fout,
    activiteiten: activiteiten ?? [],
    nagelopenPer,
    nagelopenJaarPer,
    antwoorden,
    fout,
    voegToe: (kolom: string, v: ActiviteitVelden) =>
      schrijf(() => db.from("activiteiten").insert({ school_id: schoolId, kolom, bron: "docent", docent: mijnNaam, schooljaar: schooljaarVan(vandaagISO()), ...naarRij(v) })),
    bewerk: (id: string, v: ActiviteitVelden) =>
      schrijf(() => db.from("activiteiten").update(naarRij(v)).eq("id", id)),
    beantwoord: (sleutel: string, waarde: MethodeAntwoord["waarde"]) =>
      schrijf(() => db.from("methode_antwoorden").upsert({ school_id: schoolId, sleutel, waarde })),
    // Mag iedereen van de school; de log (`wijzigingen`) bewaart de hele les, dus Iris kan hem terugzetten.
    verwijder: (id: string) =>
      schrijf(() => db.from("activiteiten").delete().eq("id", id)),
    bevestig: (leergebiedId: string, kolom: string) =>
      schrijf(() => db.from("bevestigingen").insert({ school_id: schoolId, leergebied_id: leergebiedId, kolom })),
    bevestigGroep: (leergebiedId: string, jaar: number) =>
      schrijf(() => db.from("bevestigingen").insert({ school_id: schoolId, leergebied_id: leergebiedId, jaar })),
  };
}
