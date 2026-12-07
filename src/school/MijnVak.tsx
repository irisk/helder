import { useMemo, useState } from "react";
import { DocentModus } from "../dekkingskaart/DocentModus";
import { methodeRecords } from "../dekkingskaart/methode";
import { useSchool } from "../dekkingskaart/SchoolContext";
import { useLessen } from "./lessen";

/* "Mijn vak" met echte gegevens: hetzelfde scherm als in de demo, gevoed vanuit Frankfurt.
   De naam komt uit de login; wie iets deed en wanneer, zet de database. */

export function MijnVak({ schoolId, mijnNaam, mijnKolommen }: { schoolId: string; mijnNaam: string; mijnKolommen: string[] }) {
  const { school, leergebied, onderdelen, titelVan } = useSchool();
  const data = useLessen(schoolId, mijnNaam);
  const [kolomId, setKolomId] = useState(mijnKolommen.find((k) => school.kolommen.some((x) => x.id === k)) ?? school.kolommen[0].id);
  const [bevestigd, setBevestigd] = useState(false);

  // Per vak de eerste methode uit de opzet. Kiezen tussen methodes is iets voor later.
  const methode = useMemo(() => Object.fromEntries(school.kolommen.filter((k) => k.methodes.length).map((k) => [k.id, k.methodes[0]])), [school]);
  const regels = useMemo(() => {
    const hier = new Set(onderdelen.map((o) => o.code));
    const alles = [...methodeRecords(school, methode, data.antwoorden, titelVan), ...data.activiteiten];
    return alles.filter((a) => a.kolom === kolomId && a.codes.some((c) => hier.has(c)));
  }, [school, methode, data.antwoorden, data.activiteiten, onderdelen, titelVan, kolomId]);

  if (data.laden) return <main className="mx-auto max-w-smal px-6 py-8 text-ink-soft">Even laden…</main>;
  const kolom = school.kolommen.find((k) => k.id === kolomId)!;

  return (
    <>
      {data.fout && <p role="alert" className="mx-auto max-w-smal px-6 pt-6">{data.fout}</p>}
      {bevestigd && <p role="status" className="mx-auto max-w-smal px-6 pt-6">Dank je. {kolom.naam} staat als bevestigd, met jouw naam en de datum van vandaag.</p>}
      <DocentModus
        key={`${kolomId}-${leergebied.id}`}
        kolom={kolom} methode={methode[kolomId]} regels={regels}
        naam={mijnNaam} naamVast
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
