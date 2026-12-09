import { useMemo, useState } from "react";
import { DocentModus } from "../dekkingskaart/DocentModus";
import { eersteMethodes } from "../dekkingskaart/methode";
import { useRecords } from "../dekkingskaart/records";
import { useSchool } from "../dekkingskaart/SchoolContext";
import { useLessen } from "./lessen";

/* "Mijn vak" met echte gegevens: hetzelfde scherm als in de demo, gevoed vanuit Supabase.
   De naam komt uit de login; wie iets deed en wanneer, zet de database. */

export function MijnVak({ schoolId, mijnNaam, mijnKolommen }: { schoolId: string; mijnNaam: string; mijnKolommen: string[] }) {
  const { school, leergebied } = useSchool();
  const data = useLessen(schoolId, mijnNaam);
  const [kolomId, setKolomId] = useState(mijnKolommen.find((k) => school.kolommen.some((x) => x.id === k)) ?? school.kolommen[0].id);
  const [bevestigd, setBevestigd] = useState(false);

  const { alles } = useRecords(data.activiteiten, data.antwoorden);
  const regels = useMemo(() => alles.filter((a) => a.kolom === kolomId), [alles, kolomId]);

  if (data.laden) return <main className="mx-auto max-w-smal px-6 py-8 text-ink-soft">Even laden…</main>;
  const kolom = school.kolommen.find((k) => k.id === kolomId)!;

  return (
    <>
      {data.fout && <p role="alert" className="mx-auto max-w-smal px-6 pt-6">{data.fout}</p>}
      {bevestigd && <p role="status" className="mx-auto max-w-smal px-6 pt-6">Dank je. {kolom.naam} staat als bevestigd, met jouw naam en de datum van vandaag.</p>}
      <DocentModus
        key={`${kolomId}-${leergebied.id}`}
        kolom={kolom} methode={eersteMethodes(school)[kolomId]} regels={regels}
        naam={mijnNaam}
        nagelopen={data.nagelopenPer[leergebied.id]?.[kolomId]}
        setKolom={(k) => { setKolomId(k); setBevestigd(false); }}
        voegToe={(k, v) => { setBevestigd(false); data.voegToe(k, v); }}
        bewerk={(id, v) => { setBevestigd(false); data.bewerk(id, v); }}
        beantwoord={(id, w) => data.beantwoord(id, w)}
        klaar={() => { data.bevestig(leergebied.id, kolomId); setBevestigd(true); }}
      />
    </>
  );
}
