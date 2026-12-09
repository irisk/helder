import { useState } from "react";
import { meervoud } from "../dekkingskaart/taal";
import { Keuze, Knop, knopKlas, Veld } from "../dekkingskaart/ui";
import { slaOpzetOp, type RuweOpzet } from "./data";
import { LEERGEBIEDEN, naarRuw, type SchoolOpzet } from "./opzet";

/* De coördinator richt de school zelf in: de eerste keer (onboarding) en later om aan te passen.
   Eén pagina, van boven naar beneden: soort school, jaren, leergebieden, vakken.
   Alles is aan/uit-keuzes die op hun plek blijven: er verschijnt niets onder je klik (Iris, 8 dec).
   Naam, afkorting en methode per vak staan alleen bij "Aanpassen": de afkorting maakt de app zelf,
   en een methode doet pas iets als Iris hem aan kerndoelen koppelt.
   Toevoegen en hernoemen mag altijd. Weghalen mag alleen als er nog niets aan hangt: dat bewaakt
   de database, en de fout zegt in gewone woorden waarom. De koppeling methode → kerndoel zet Iris. */

// Gangbare namen, alleen als suggestie. Een eigen vak toevoegen kan altijd.
const SUGGESTIES: Record<"po" | "vo", string[]> = {
  vo: ["Nederlands", "Engels", "Duits", "Frans", "Wiskunde", "Geschiedenis", "Aardrijkskunde", "Biologie",
    "Natuurkunde", "Scheikunde", "Economie", "Informatica", "Mens en maatschappij", "Kunst", "Lichamelijke opvoeding", "Mentoruur"],
  po: ["Taal", "Lezen", "Rekenen", "Wereldoriëntatie", "Engels", "Kunst en cultuur", "Bewegingsonderwijs", "ICT-les"],
};
const ALLE_JAREN: Record<"po" | "vo", number[]> = { vo: [1, 2, 3, 4, 5, 6], po: [1, 2, 3, 4, 5, 6, 7, 8] };
const BEGIN_JAREN: Record<"po" | "vo", number[]> = { vo: [1, 2, 3], po: [1, 2, 3, 4, 5, 6, 7, 8] };

type Vak = { id: string; naam: string; afk: string; methodes: string };

// "Mens en maatschappij" → "mens-en-maatschappij". Bestaande vakken houden hun id, ook als de naam verandert.
const slug = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "vak";
const uniek = (basis: string, bezet: string[]) => {
  let x = basis, i = 2;
  while (bezet.includes(x)) x = `${basis}${i++}`;
  return x;
};
const afkorting = (naam: string) => naam.replace(/[^A-Za-zÀ-ÿ]/g, "").slice(0, 3).toUpperCase() || "VAK";

export function OpzetInvullen({ schoolId, schoolNaam, opzet, onKlaar, onAnnuleer }: {
  schoolId: string; schoolNaam: string; opzet: SchoolOpzet | null;
  onKlaar: () => void; onAnnuleer?: () => void;
}) {
  const nieuw = !opzet;
  const [naam, setNaam] = useState(schoolNaam);
  const [sector, setSector] = useState<"po" | "vo" | null>(opzet?.sector ?? null);
  const [jaren, setJaren] = useState<number[]>(opzet?.jaren ?? []);
  const [vakken, setVakken] = useState<Vak[]>(opzet?.kolommen.map((k) => ({ ...k, methodes: k.methodes.join(", ") })) ?? []);
  const [leergebieden, setLeergebieden] = useState<string[]>(opzet ? naarRuw(opzet).leergebieden : ["dg"]);
  const [eigen, setEigen] = useState("");
  // Uitgezette vakken, zodat weer aanzetten hetzelfde vak terugzet (zelfde id, zelfde methode).
  const [weg, setWeg] = useState<Record<string, Vak>>({});
  const [fout, setFout] = useState<string | null>(null);
  const [bezig, setBezig] = useState(false);

  const vo = sector === "vo";
  const jaarWoord = vo ? "leerjaar" : "groep";
  const vakWoord = vo ? "vak" : "vakgebied";

  const kiesSector = (s: "po" | "vo") => { setSector(s); setJaren(BEGIN_JAREN[s]); setVakken([]); setWeg({}); setFout(null); };
  const wissel = <T,>(lijst: T[], x: T) => (lijst.includes(x) ? lijst.filter((y) => y !== x) : [...lijst, x]);
  const voegVakToe = (n: string) => {
    const schoon = n.trim();
    if (!schoon || vakken.some((v) => v.naam.toLowerCase() === schoon.toLowerCase())) return;
    const ids = vakken.map((v) => v.id);
    const afks = vakken.map((v) => v.afk);
    setVakken([...vakken, { id: uniek(slug(schoon), ids), naam: schoon, afk: uniek(afkorting(schoon), afks), methodes: "" }]);
  };
  const sleutel = (n: string) => n.trim().toLowerCase();
  const wisselVak = (n: string) => {
    const k = sleutel(n);
    const huidig = vakken.find((v) => sleutel(v.naam) === k);
    if (huidig) { setVakken(vakken.filter((v) => v !== huidig)); setWeg({ ...weg, [k]: huidig }); }
    else if (weg[k]) { setVakken([...vakken, weg[k]]); const { [k]: _, ...rest } = weg; setWeg(rest); }
    else voegVakToe(n);
  };
  // Vaste volgorde, zodat geen keuze verspringt: eerst de suggesties, dan eigen vakken (ook uitgezette).
  const chips = sector ? [...new Map([...SUGGESTIES[sector], ...vakken.map((v) => v.naam), ...Object.values(weg).map((v) => v.naam)]
    .map((n) => [sleutel(n), n] as const)).values()] : [];
  const wijzigVak = (id: string, w: Partial<Vak>) => setVakken(vakken.map((v) => (v.id === id ? { ...v, ...w } : v)));

  const opslaan = async () => {
    if (!sector) return setFout("Kies eerst of het een basisschool of een middelbare school is.");
    if (!naam.trim()) return setFout("De school heeft een naam nodig.");
    if (!jaren.length) return setFout(`Kies minstens één ${jaarWoord}.`);
    if (!vakken.length) return setFout(`Kies minstens één ${vakWoord}.`);
    if (vakken.some((v) => !v.naam.trim())) return setFout(`Elk ${vakWoord} heeft een naam nodig.`);
    if (new Set(vakken.map((v) => v.naam.trim().toLowerCase())).size < vakken.length) return setFout(`Twee ${meervoud(vakWoord)} hebben dezelfde naam.`);
    if (!leergebieden.length) return setFout("Kies minstens één leergebied.");
    const ruw: RuweOpzet = {
      sector, jaarLabel: vo ? "leerjaar" : "groep", kolomLabel: vakWoord,
      jaren: [...jaren].sort((a, b) => a - b),
      leergebieden: LEERGEBIEDEN[sector].map((l) => l.id).filter((id) => leergebieden.includes(id)),
      kolommen: vakken.map((v) => ({
        id: v.id, naam: v.naam.trim(), afk: v.afk.trim() || afkorting(v.naam),
        methodes: v.methodes.split(",").map((m) => m.trim()).filter(Boolean),
      })),
    };
    setBezig(true);
    setFout(null);
    const f = await slaOpzetOp(schoolId, naam.trim(), ruw);
    setBezig(false);
    if (f) setFout(f);
    else onKlaar();
  };

  return (
    <main className="mx-auto max-w-smal px-6 py-8">
      <h1 className="text-titel">{nieuw ? "Richt je school in" : "De opzet aanpassen"}</h1>
      <p className="mt-2">
        {nieuw
          ? "Hierop bouwen de kaart en de schermen van je collega's. Het hoeft niet in één keer perfect: je kunt het later aanpassen."
          : `Toevoegen en hernoemen kan altijd. Weghalen kan alleen als er nog niets bij staat.`}
      </p>

      <div className="mt-6 space-y-7">
        <Veld label="Naam van de school" value={naam} onChange={setNaam} />

        <section>
          <h2 className="text-kop">Soort school</h2>
          {nieuw ? (
            <div role="group" aria-label="Soort school" className="mt-2 flex flex-wrap gap-2">
              <Keuze aan={sector === "po"} onClick={() => kiesSector("po")}>Basisschool</Keuze>
              <Keuze aan={sector === "vo"} onClick={() => kiesSector("vo")}>Middelbare school</Keuze>
            </div>
          ) : (
            <p className="mt-1">{vo ? "Middelbare school" : "Basisschool"}. Dit verander je niet meer: alles is erop gebouwd.</p>
          )}
          {nieuw && <p className="mt-2 text-klein text-ink-soft">Speciaal onderwijs: kies wat het meest lijkt. De rest kun je zelf aanpassen.</p>}
        </section>

        {sector && (
          <>
            <section>
              <h2 className="text-kop">{vo ? "Welke leerjaren doen mee?" : "Welke groepen doen mee?"}</h2>
              <p className="mt-1 text-ink-soft">
                {nieuw && (vo ? "Leerjaar 1 tot en met 3 staan aan: daar gaan de kerndoelen over. Voeg meer toe als dat past." : "Alle groepen staan aan. Klik een groep om hem uit te zetten.")}
                {!nieuw && "Klik om aan of uit te zetten."}
              </p>
              <div role="group" aria-label={vo ? "Leerjaren" : "Groepen"} className="mt-2 flex flex-wrap gap-2">
                {ALLE_JAREN[sector].map((j) => <Keuze key={j} aan={jaren.includes(j)} onClick={() => setJaren(wissel(jaren, j))}>{jaarWoord} {j}</Keuze>)}
              </div>
            </section>

            <section>
              <h2 className="text-kop">Welke leergebieden?</h2>
              <p className="mt-1 text-ink-soft">De kerndoelen waar jullie naar kijken. Kies je er meer dan één, dan wissel je ertussen op de kaart.</p>
              <div role="group" aria-label="Leergebieden" className="mt-2 flex flex-wrap gap-2">
                {LEERGEBIEDEN[sector].map((l) => <Keuze key={l.id} aan={leergebieden.includes(l.id)} onClick={() => setLeergebieden(wissel(leergebieden, l.id))}>{l.naam}</Keuze>)}
              </div>
            </section>

            <section>
              <h2 className="text-kop">{vo ? "Welke vakken doen mee?" : "Welke vakgebieden doen mee?"}</h2>
              <p className="mt-1 text-ink-soft">Dit worden de kolommen op de kaart. Klik aan wat jullie hebben. Staat het er niet bij, voeg het dan toe.</p>
              <div role="group" aria-label={vo ? "Vakken" : "Vakgebieden"} className="mt-2 flex flex-wrap gap-2">
                {chips.map((n) => <Keuze key={sleutel(n)} aan={vakken.some((v) => sleutel(v.naam) === sleutel(n))} onClick={() => wisselVak(n)}>{n}</Keuze>)}
              </div>
              <form className="mt-3 flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); voegVakToe(eigen); setEigen(""); }}>
                <div className="min-w-0 flex-1"><Veld label={`Ander ${vakWoord}`} value={eigen} onChange={setEigen} /></div>
                <button type="submit" className={knopKlas("tweede")}>Toevoegen</button>
              </form>
            </section>

            {!nieuw && vakken.length > 0 && (
              <section>
                <h2 className="text-kop">Per {vakWoord}</h2>
                <p className="mt-1 text-ink-soft">De afkorting staat boven de kolom op de kaart. De methode is niet verplicht; meer dan één kan, met een komma ertussen.</p>
                <div className="mt-2 divide-y divide-line-soft rounded-kaart border border-line bg-surface">
                  {vakken.map((v) => (
                    <div key={v.id} className="grid gap-3 px-4 py-3 sm:grid-cols-[1fr_6rem_1fr]">
                      <Veld label="Naam" value={v.naam} onChange={(n) => wijzigVak(v.id, { naam: n })} />
                      <Veld label="Afkorting" value={v.afk} onChange={(a) => wijzigVak(v.id, { afk: a.toUpperCase().slice(0, 5) })} />
                      <Veld label="Methode" value={v.methodes} onChange={(m) => wijzigVak(v.id, { methodes: m })} />
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>

      {fout && <p role="alert" className="mt-6">{fout}</p>}
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" onClick={opslaan} disabled={bezig} className={`${knopKlas("hoofd")} disabled:opacity-60`}>
          {bezig ? "Bezig…" : "Opslaan"}
        </button>
        {onAnnuleer && <Knop soort="stil" onClick={onAnnuleer}>Annuleren</Knop>}
      </div>
    </main>
  );
}
