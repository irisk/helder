import { Kaart } from "../dekkingskaart/Kaart";
import { Leerlijn } from "../dekkingskaart/Leerlijn";
import { useRecords } from "../dekkingskaart/records";
import { useSchool } from "../dekkingskaart/SchoolContext";
import { useLessen } from "./lessen";

/* De kaart en de leerlijn met echte gegevens: dezelfde schermen als in de demo, gevoed vanuit
   Supabase. Alle records van de school, gefilterd op het gekozen leergebied. */

export function Overzicht({ schoolId, mijnNaam, scherm, perGroep }: {
  schoolId: string; mijnNaam: string; scherm: "kaart" | "leerlijn";
  perGroep: boolean; // PO: bevestigd wordt per groep, niet per kolom
}) {
  const { leergebied } = useSchool();
  const data = useLessen(schoolId, mijnNaam);
  const { alles, laatstBijgewerkt } = useRecords(data.activiteiten, data.antwoorden);

  if (data.laden) return <main className="mx-auto max-w-smal px-6 py-8 text-ink-soft">Even laden…</main>;


  return (
    <>
      {data.fout && <p role="alert" className="mx-auto max-w-breed px-6 pt-6">{data.fout}</p>}
      {scherm === "kaart" ? (
        <Kaart alles={alles} laatstBijgewerkt={laatstBijgewerkt}
          nagelopen={perGroep ? {} : data.nagelopenPer[leergebied.id] ?? {}}
          nagelopenJaar={perGroep ? data.nagelopenJaarPer[leergebied.id] ?? {} : undefined}
          naam={mijnNaam} naVerwijderen="Per ongeluk weggehaald? Laat het Iris weten, dan zet ze hem terug."
          voegToe={data.voegToe} bewerk={data.bewerk} verwijder={data.verwijder} />
      ) : (
        <Leerlijn alles={alles} naam={mijnNaam} voegToe={data.voegToe} bewerk={data.bewerk} />
      )}
    </>
  );
}
