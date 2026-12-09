import { useCallback, useMemo } from "react";
import { eersteMethodes, methodeRecords } from "./methode";
import { useSchool } from "./SchoolContext";
import type { Activiteit, MethodeAntwoord } from "./types";

/* Alle records die het gekozen leergebied raken: methode-hoofdstukken als virtuele activiteiten,
   plus de lessen. Eén plek voor de demo, de kaart en leerlijn in de pilot, "Mijn vak" en
   "Mijn groep" (design review, 9 dec: dit stond er vier keer). Een les die twee leergebieden
   raakt staat op beide kaarten. `methode`: welke methode elke kolom gebruikt; zonder is het de
   eerste uit de opzet (kiezen doet alleen de demo). */

export function useRecords(activiteiten: Activiteit[], antwoorden: Record<string, MethodeAntwoord>, methode?: Record<string, string>) {
  const { school, onderdelen, titelVan } = useSchool();
  const standaard = useMemo(() => eersteMethodes(school), [school]);
  const gekozen = methode ?? standaard;

  const alles = useMemo(() => {
    const hier = new Set(onderdelen.map((o) => o.code));
    return [...methodeRecords(school, gekozen, antwoorden, titelVan), ...activiteiten].filter((a) => a.codes.some((c) => hier.has(c)));
  }, [school, gekozen, antwoorden, activiteiten, titelVan, onderdelen]);

  // De datum van de nieuwste eigen les in een kolom: wat de kolomkop op de kaart laat zien.
  const laatstBijgewerkt = useCallback((kolom: string): string | null => {
    const eigen = alles.filter((a) => a.kolom === kolom && a.bron === "docent").map((a) => a.op).sort();
    return eigen.length ? eigen[eigen.length - 1] : null;
  }, [alles]);

  return { alles, laatstBijgewerkt };
}
