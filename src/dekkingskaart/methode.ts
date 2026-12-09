import type { Activiteit, MethodeAntwoord, MethodeKoppeling, SchoolConfig } from "./types";

/* Methode-dekking als virtuele activiteiten: alles is één soort record. Gedeeld door de demo
   (Dekkingskaart) en de ingelogde schermen, zodat ze niet uit elkaar lopen.
   Het id is ook de sleutel van het antwoord van de school ("we doen dit" / "doen we niet"), en
   staat zo in de database (methode_antwoorden.sleutel). Daarom op inhoud, niet op plek in de lijst
   (9 dec): een regel ertussen of een andere volgorde mag een antwoord niet naar een ander hoofdstuk
   verschuiven. Met de kolom erin, want twee vakken met dezelfde methode antwoorden elk voor zich. */

export function methodeRecords(
  school: Pick<SchoolConfig, "kolommen" | "methodeDekking">,
  methode: Record<string, string>,
  antwoorden: Record<string, MethodeAntwoord>,
  titelVan: (code: string) => string,
): Activiteit[] {
  return school.kolommen.flatMap((k) => {
    const m = methode[k.id];
    return (school.methodeDekking[m] ?? []).map((d): Activiteit => {
      const id = methodeSleutel(k.id, m, d);
      const antwoord = antwoorden[id];
      return {
        id,
        titel: d.titel ?? `${m}: hoofdstuk over ${titelVan(d.code).toLowerCase()}`,
        kolom: k.id, jaar: d.jaar, codes: [d.code], bron: "methode", door: m, op: "",
        bronNotitie: d.bron, toelichting: d.toelichting, antwoord,
        inLeerlijn: d.inLeerlijn || antwoord?.waarde === "ja", status: d.status,
      };
    });
  });
}

export const methodeSleutel = (kolom: string, methode: string, d: Pick<MethodeKoppeling, "code" | "jaar" | "titel">) =>
  ["m", kolom, methode, d.code, d.jaar ?? "?", d.titel ?? ""].join("|");

// Per kolom de eerste methode uit de opzet. Kiezen tussen methodes doet alleen de demo nog.
export const eersteMethodes = (school: Pick<SchoolConfig, "kolommen">): Record<string, string> =>
  Object.fromEntries(school.kolommen.filter((k) => k.methodes.length).map((k) => [k.id, k.methodes[0]]));
