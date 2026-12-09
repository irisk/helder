import { useMemo, useState } from "react";
import { ActiviteitFormulier } from "../dekkingskaart/ActiviteitFormulier";
import { eersteMethodes, methodeRecords } from "../dekkingskaart/methode";
import { useSchool } from "../dekkingskaart/SchoolContext";
import { watGeleden } from "../dekkingskaart/tijd";
import type { Activiteit, ActiviteitVelden, MethodeAntwoord, Nagelopen } from "../dekkingskaart/types";
import { Code, herkomst, Keuze, Keuzelijst, Knop, LijstRegel, Veld } from "../dekkingskaart/ui";
import { useLessen } from "./lessen";
import { LeergebiedKeuze } from "../dekkingskaart/LeergebiedKeuze";

/* "Mijn groep" voor het PO: dezelfde gedachte als "Mijn vak", maar gedraaid. Een leerkracht
   staat bij een groep en geeft alle vakgebieden, dus de lijst is één groep, met per vakgebied
   wat er al staat. Opluchting eerst: het scherm opent met wat al waar is. "Klaar" bevestigt de
   groep (een bevestiging per jaar, niet per kolom). Het raster met assen volgt later. */

const hoofdletter = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/* Wat het scherm nodig heeft. In de pilot komt het uit Supabase (useLessen), in de demo uit het
   geheugen van de browser. Zo is er één PO-scherm, geen tweede versie voor de demo. `door` is de
   naam die iemand in de demo intypt; ingelogd zet de database de naam zelf. */
export type GroepData = {
  laden: boolean;
  fout: string | null;
  activiteiten: Activiteit[];
  antwoorden: Record<string, MethodeAntwoord>;
  nagelopenJaarPer: Record<string, Record<number, Nagelopen>>;
  voegToe: (kolom: string, v: ActiviteitVelden) => void;
  bewerk: (id: string, v: ActiviteitVelden) => void;
  beantwoord: (sleutel: string, waarde: MethodeAntwoord["waarde"], door: string) => void;
  bevestigGroep: (leergebiedId: string, jaar: number, door: string) => void;
};

export function MijnGroep({ schoolId, mijnNaam, mijnJaren }: { schoolId: string; mijnNaam: string; mijnJaren: number[] }) {
  const data = useLessen(schoolId, mijnNaam);
  return <GroepScherm data={data} naam={mijnNaam} naamVast mijnJaren={mijnJaren} />;
}

export function GroepScherm({ data, naam, naamVast = false, alsWie, mijnJaren = [] }: {
  data: GroepData; naam: string; mijnJaren?: number[];
  alsWie?: string; // demo: wie je bent, alsof je bent ingelogd (Iris, 9 dec)
  naamVast?: boolean; // ingelogd: de naam komt uit de login. In de demo vraagt het scherm erom
}) {
  const { school, leergebied, onderdelen, titelVan } = useSchool();
  const [ik, setIk] = useState(naam);
  const [naamNodig, setNaamNodig] = useState(false);
  const metNaam = (doe: (door: string) => void) => () => {
    if (naamVast) { doe(naam); return; }
    if (!ik.trim()) { setNaamNodig(true); return; }
    setNaamNodig(false); doe(ik.trim());
  };
  const [groep, setGroep] = useState(mijnJaren.find((j) => school.jaren.includes(j)) ?? school.jaren[0]);
  const [formulier, setFormulier] = useState(false);
  const [bezig, setBezig] = useState<Activiteit | null>(null);
  const [kolomId, setKolomId] = useState(school.kolommen[0].id);
  const [gaten, setGaten] = useState(false);
  const [bevestigd, setBevestigd] = useState(false);

  const methode = useMemo(() => eersteMethodes(school), [school]);
  const regels = useMemo(() => {
    const hier = new Set(onderdelen.map((o) => o.code));
    const alles = [...methodeRecords(school, methode, data.antwoorden, titelVan), ...data.activiteiten];
    // Een record zonder groep tonen we ook: anders valt het stil weg. De details zeggen dat de groep niet bekend is.
    return alles.filter((a) => (a.jaar === groep || a.jaar === null) && a.codes.some((c) => hier.has(c)));
  }, [school, methode, data.antwoorden, data.activiteiten, onderdelen, titelVan, groep]);

  if (data.laden) return <main className="mx-auto max-w-smal px-6 py-8 text-ink-soft">Even laden…</main>;

  const nagelopen = data.nagelopenJaarPer[leergebied.id]?.[groep];
  const perVak = school.kolommen.map((k) => ({ k, rij: regels.filter((a) => a.kolom === k.id) }));
  const leeg = perVak.filter((v) => v.rij.length === 0).map((v) => v.k.naam);
  const geraakt = new Set(regels.filter((a) => a.antwoord?.waarde !== "nee").flatMap((a) => a.codes));
  const ontbreekt = onderdelen.filter((o) => !geraakt.has(o.code));
  const details = (a: Activiteit) => `${a.codes.map(titelVan).join(", ")}${a.jaar === null ? `, ${school.jaarLabel} niet bekend` : ""}. ${herkomst(a)}`;
  const wijzig = () => setBevestigd(false);
  const kiesGroep = (j: number) => { setGroep(j); setFormulier(false); setBezig(null); setGaten(false); setBevestigd(false); };

  return (
    <main className="mx-auto max-w-smal px-6 py-6">
      {data.fout && <p role="alert" className="mb-4">{data.fout}</p>}
      {bevestigd && <p role="status" className="mb-4">Dank je. {hoofdletter(school.jaarLabel)} {groep} staat als bevestigd, met jouw naam en de datum van vandaag.</p>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-titel capitalize">{school.jaarLabel} {groep}</h1>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <LeergebiedKeuze />
          <div className="w-56">
            <Keuzelijst label={`Kies een ${school.jaarLabel}`} verborgenLabel value={String(groep)} onChange={(v) => kiesGroep(Number(v))}
              opties={school.jaren.map((j) => ({ waarde: String(j), tekst: `${school.jaarLabel} ${j}` }))} />
          </div>
        </div>
      </div>
      {alsWie && <p className="mt-1 text-ink-soft">In dit voorbeeld ben je {alsWie}.</p>}
      <p className="mt-1.5">
        {regels.length ? "Dit staat er al. Klopt het zo?" : "Hier staat nog niets. Vul in wat je doet, of zeg dat het klaar is als hier niets gebeurt."}
        {nagelopen && <span className="text-ink-soft"> Bevestigd door {nagelopen.door}, {watGeleden(nagelopen.op)}.</span>}
      </p>

      {perVak.filter((v) => v.rij.length > 0).map(({ k, rij }) => (
        <section key={k.id} className="mt-6">
          <h2 className="text-kop">{k.naam}</h2>
          <div className="mt-2 divide-y divide-line-soft rounded-kaart border border-line bg-surface">
            {rij.map((a) => (
              <LijstRegel key={a.id} a={a} details={details(a)} acties={a.bron === "methode"
                ? (["ja", "nee"] as const).map((w) => (
                  <Keuze key={w} aan={a.antwoord?.waarde === w} onClick={metNaam((door) => { wijzig(); data.beantwoord(a.id, w, door); })}>{w === "ja" ? "We doen dit" : "Doen we niet"}</Keuze>
                ))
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
            naam={naamVast ? naam : ik} naamVast={naamVast} kolomId={kolomId} toonCodes={false}
            onOpslaan={(v) => { wijzig(); if (!naamVast) setIk(v.door); if (bezig) { data.bewerk(bezig.id, v); setBezig(null); } else data.voegToe(kolomId, v); setFormulier(false); }}
            onAnnuleer={() => { setBezig(null); setFormulier(false); }}
          />
        ) : (
          <Knop soort="tweede" onClick={() => setFormulier(true)}>Les toevoegen</Knop>
        )}
      </div>

      {naamNodig && (
        <div className="mt-5 max-w-[280px]">
          <Veld label="Vul eerst je naam in" value={ik} onChange={setIk} placeholder="Je naam" />
        </div>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Knop onClick={metNaam((door) => { data.bevestigGroep(leergebied.id, groep, door); setBevestigd(true); })}>Klaar, dit klopt</Knop>
        <Knop soort="stil" onClick={() => setGaten(!gaten)}>{gaten ? "Verberg wat er nog niet staat" : `Wat staat er nog niet bij ${school.jaarLabel} ${groep}?`}</Knop>
      </div>

      {gaten && (
        <section className="mt-4">
          <p className="text-ink-soft">Niet per se een probleem. Een andere {school.jaarLabel} pakt dit misschien al op.</p>
          <div className="mt-2 divide-y divide-line-soft rounded-kaart border border-line bg-surface">
            {ontbreekt.map((o) => (
              <div key={o.code} className="px-4 py-3">
                <div className="flex items-baseline gap-2.5"><Code code={o.code} /><span>{o.titel}</span></div>
                {school.suggesties?.[o.code] && <p className="mt-0.5 text-klein text-ink-soft">Idee: {school.suggesties[o.code]}</p>}
              </div>
            ))}
            {ontbreekt.length === 0 && <p className="px-4 py-3 text-ink-soft">Alle onderdelen staan hier al.</p>}
          </div>
        </section>
      )}
    </main>
  );
}
