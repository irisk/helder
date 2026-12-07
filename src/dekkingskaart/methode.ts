import type { Activiteit, MethodeAntwoord, SchoolConfig } from "./types";

/* Methode-dekking als virtuele activiteiten: alles is één soort record. Gedeeld door de demo
   (Dekkingskaart) en de ingelogde schermen, zodat ze niet uit elkaar lopen.
   Het id is ook de sleutel van het antwoord van de school ("we doen dit" / "doen we niet"). */

export function methodeRecords(
  school: Pick<SchoolConfig, "kolommen" | "methodeDekking">,
  methode: Record<string, string>,
  antwoorden: Record<string, MethodeAntwoord>,
  titelVan: (code: string) => string,
): Activiteit[] {
  return school.kolommen.flatMap((k) => {
    const m = methode[k.id];
    return (school.methodeDekking[m] ?? []).map((d, i): Activiteit => {
      const id = `m-${m}-${d.code}-${i}`;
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
