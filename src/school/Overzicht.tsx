import { useMemo } from "react";
import { Kaart } from "../dekkingskaart/Kaart";
import { Leerlijn } from "../dekkingskaart/Leerlijn";
import { eersteMethodes, methodeRecords } from "../dekkingskaart/methode";
import { useSchool } from "../dekkingskaart/SchoolContext";
import { useLessen } from "./lessen";

/* De kaart en de leerlijn met echte gegevens: dezelfde schermen als in de demo, gevoed vanuit
   Frankfurt. Alle records van de school, gefilterd op het gekozen leergebied. */

export function Overzicht({ schoolId, mijnNaam, scherm, perGroep }: {
  schoolId: string; mijnNaam: string; scherm: "kaart" | "leerlijn";
  perGroep: boolean; // PO: bevestigd wordt per groep, niet per kolom
}) {
  const { school, leergebied, onderdelen, titelVan } = useSchool();
  const data = useLessen(schoolId, mijnNaam);
  const methode = useMemo(() => eersteMethodes(school), [school]);
  const alles = useMemo(() => {
    const hier = new Set(onderdelen.map((o) => o.code));
    return [...methodeRecords(school, methode, data.antwoorden, titelVan), ...data.activiteiten].filter((a) => a.codes.some((c) => hier.has(c)));
  }, [school, methode, data.antwoorden, data.activiteiten, onderdelen, titelVan]);

  if (data.laden) return <main className="mx-auto max-w-smal px-6 py-8 text-ink-soft">Even laden…</main>;

  const laatstBijgewerkt = (k: string): string | null => {
    const eigen = alles.filter((a) => a.kolom === k && a.bron === "docent").map((a) => a.op).sort();
    return eigen.length ? eigen[eigen.length - 1] : null;
  };

  return (
    <>
      {data.fout && <p role="alert" className="mx-auto max-w-breed px-6 pt-6">{data.fout}</p>}
      {scherm === "kaart" ? (
        <Kaart alles={alles} laatstBijgewerkt={laatstBijgewerkt}
          nagelopen={perGroep ? {} : data.nagelopenPer[leergebied.id] ?? {}}
          nagelopenJaar={perGroep ? data.nagelopenJaarPer[leergebied.id] ?? {} : undefined}
          naam={mijnNaam} naamVast naVerwijderen="Per ongeluk weggehaald? Laat het Iris weten, dan zet ze hem terug."
          voegToe={data.voegToe} bewerk={data.bewerk} verwijder={data.verwijder} />
      ) : (
        <Leerlijn alles={alles} naam={mijnNaam} naamVast voegToe={data.voegToe} bewerk={data.bewerk} />
      )}
    </>
  );
}
