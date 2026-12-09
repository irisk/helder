import { useMemo, useState } from "react";
import { ActiviteitFormulier } from "../dekkingskaart/ActiviteitFormulier";
import { KlaarRij, MethodeAntwoordKeuze, NalopenKop, Ontbreekt } from "../dekkingskaart/Nalopen";
import { hoofdletter } from "../dekkingskaart/taal";
import { useRecords } from "../dekkingskaart/records";
import { useSchool } from "../dekkingskaart/SchoolContext";
import type { Activiteit, ActiviteitVelden, MethodeAntwoord, Nagelopen } from "../dekkingskaart/types";
import { herkomst, Keuzelijst, Knop, LijstRegel, Laden } from "../dekkingskaart/ui";
import { useLessen } from "./lessen";

/* "Mijn groep" voor het PO: dezelfde gedachte als "Mijn vak", maar gedraaid. Een leerkracht
   staat bij een groep en geeft alle vakgebieden, dus de lijst is één groep, met per vakgebied
   wat er al staat. Opluchting eerst: het scherm opent met wat al waar is. "Klaar" bevestigt de
   groep (een bevestiging per jaar, niet per kolom). Het raster met assen volgt later. */


/* Wat het scherm nodig heeft. In de pilot komt het uit Supabase (useLessen), in de demo uit het
   geheugen van de browser. Zo is er één PO-scherm, geen tweede versie voor de demo. `door` is wie
   je bent (in de demo de voorbeeldleerkracht); ingelogd zet de database de naam zelf. */
export type GroepData = {
  laden: boolean;
  fout: string | null;
  activiteiten: Activiteit[];
  antwoorden: Record<string, MethodeAntwoord>;
  nagelopenJaarPer: Record<string, Record<number, Nagelopen>>;
  voegToe: (kolom: string, v: ActiviteitVelden) => void;
  bewerk: (id: string, v: ActiviteitVelden) => void;
  beantwoord: (sleutel: string, waarde: MethodeAntwoord["waarde"], door: string) => void;
  bevestigGroep: (leergebiedId: string, jaar: number, door: string) => void | Promise<boolean>; // pilot: false als het niet lukte
};

export function MijnGroep({ schoolId, mijnNaam, mijnJaren }: { schoolId: string; mijnNaam: string; mijnJaren: number[] }) {
  const data = useLessen(schoolId, mijnNaam);
  return <GroepScherm data={data} naam={mijnNaam} mijnJaren={mijnJaren} />;
}

export function GroepScherm({ data, naam, alsWie, mijnJaren = [] }: {
  data: GroepData; naam: string; mijnJaren?: number[];
  alsWie?: string; // demo: wie je bent, alsof je bent ingelogd (Iris, 9 dec)
}) {
  const { school, leergebied, titelVan } = useSchool();
  // `naam` staat altijd vast: uit de login, of in de demo de voorbeelddocent (Iris, 9 dec: nooit intypen).
  const [groep, setGroep] = useState(mijnJaren.find((j) => school.jaren.includes(j)) ?? school.jaren[0]);
  const [formulier, setFormulier] = useState(false);
  const [bezig, setBezig] = useState<Activiteit | null>(null);
  const [kolomId, setKolomId] = useState(school.kolommen[0].id);
  const [gaten, setGaten] = useState(false);
  const [bevestigd, setBevestigd] = useState(false);

  const { alles } = useRecords(data.activiteiten, data.antwoorden);
  // Een record zonder groep tonen we ook: anders valt het stil weg. De details zeggen dat de groep niet bekend is.
  const regels = useMemo(() => alles.filter((a) => a.jaar === groep || a.jaar === null), [alles, groep]);

  if (data.laden) return <Laden />;

  const nagelopen = data.nagelopenJaarPer[leergebied.id]?.[groep];
  const perVak = school.kolommen.map((k) => ({ k, rij: regels.filter((a) => a.kolom === k.id) }));
  const leeg = perVak.filter((v) => v.rij.length === 0).map((v) => v.k.naam);
  const details = (a: Activiteit) => `${a.codes.map(titelVan).join(", ")}${a.jaar === null ? `, ${school.jaarLabel} niet bekend` : ""}. ${herkomst(a)}`;
  const wijzig = () => setBevestigd(false);
  const kiesGroep = (j: number) => { setGroep(j); setFormulier(false); setBezig(null); setGaten(false); setBevestigd(false); };

  return (
    <main className="mx-auto max-w-smal px-6 py-6">
      {data.fout && <p role="alert" className="mb-4">{data.fout}</p>}
      {bevestigd && <p role="status" className="mb-4">Dank je. {hoofdletter(school.jaarLabel)} {groep} staat als bevestigd, met jouw naam en de datum van vandaag.</p>}
      <NalopenKop titel={hoofdletter(`${school.jaarLabel} ${groep}`)} alsWie={alsWie} leeg={!regels.length} nagelopen={nagelopen}
        kiezer={{ label: `Kies een ${school.jaarLabel}`, value: String(groep), onChange: (v) => kiesGroep(Number(v)), opties: school.jaren.map((j) => ({ waarde: String(j), tekst: `${school.jaarLabel} ${j}` })) }} />

      {perVak.filter((v) => v.rij.length > 0).map(({ k, rij }) => (
        <section key={k.id} className="mt-6">
          <h2 className="text-kop">{k.naam}</h2>
          <div className="mt-2 divide-y divide-line-soft rounded-kaart border border-line bg-surface">
            {rij.map((a) => (
              <LijstRegel key={a.id} a={a} details={details(a)} acties={a.bron === "methode"
                ? <MethodeAntwoordKeuze a={a} onKies={(w) => { wijzig(); data.beantwoord(a.id, w, naam); }} />
                : <Knop soort="stil" onClick={() => { setBezig(a); setKolomId(a.kolom); setFormulier(true); }}>Bewerken</Knop>} />
            ))}
          </div>
        </section>
      ))}
      {leeg.length > 0 && regels.length > 0 && <p className="mt-4 text-ink-soft">Nog niets bij {leeg.join(", ")}.</p>}

      <div className="mt-6 rounded-kaart border border-line bg-surface p-4">
        {formulier ? (
          <ActiviteitFormulier
            key={bezig?.id ?? `nieuw-${groep}`}
            kop={bezig ? "Les bewerken" : "Les toevoegen"}
            boven={bezig ? undefined : (
              <Keuzelijst label={hoofdletter(school.kolomLabel)} value={kolomId} onChange={setKolomId}
                opties={school.kolommen.map((k) => ({ waarde: k.id, tekst: k.naam }))} />
            )}
            begin={bezig ?? { jaar: groep }} bewerken={!!bezig}
            naam={naam} kolomId={kolomId} toonCodes={false}
            onOpslaan={(v) => { wijzig(); if (bezig) { data.bewerk(bezig.id, v); setBezig(null); } else data.voegToe(kolomId, v); setFormulier(false); }}
            onAnnuleer={() => { setBezig(null); setFormulier(false); }}
          />
        ) : (
          <Knop soort="tweede" onClick={() => setFormulier(true)}>Les toevoegen</Knop>
        )}
      </div>

      <KlaarRij wat={`${school.jaarLabel} ${groep}`} onKlaar={async () => { if ((await data.bevestigGroep(leergebied.id, groep, naam)) !== false) setBevestigd(true); }} gaten={gaten} setGaten={setGaten} />
      {gaten && <Ontbreekt regels={regels} anders={`Een andere ${school.jaarLabel}`} />}
    </main>
  );
}
