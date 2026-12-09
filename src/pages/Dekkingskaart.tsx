import { useState } from "react";
import { useParams } from "react-router-dom";
import { Collegas } from "../dekkingskaart/Collegas";
import { DocentModus } from "../dekkingskaart/DocentModus";
import { Kaart } from "../dekkingskaart/Kaart";
import { Leerlijn } from "../dekkingskaart/Leerlijn";
import { Opzet } from "../dekkingskaart/Opzet";
import { GroepScherm } from "../school/MijnGroep";
import { SchoolProvider, useSchool } from "../dekkingskaart/SchoolContext";
import { useRecords } from "../dekkingskaart/records";
import { schoolMetId } from "../dekkingskaart/scholen";
import { TabKnop } from "../dekkingskaart/ui";
import { schooljaarVan, vandaagISO } from "../dekkingskaart/tijd";
import type { Activiteit, ActiviteitVelden, Docent, MethodeAntwoord, Nagelopen, SchoolConfig } from "../dekkingskaart/types";

/* ============================================================================
   Helder: de kerndoelen dekkingskaart
   ----------------------------------------------------------------------------
   Drie beslissingen die alles sturen:

   1. HET ATOOM IS EEN ACTIVITEIT, geen cel. De kaart, de tellingen en de panelen
      zijn VIEWS over dezelfde lijst records.
   2. HET IS EEN KAART, GEEN SCORE. Geen percentages, geen voortgangsbalk. Een leeg
      gebied is niet een fout, het is nog niet bezocht.
   3. VEROUDERING IS ZICHTBAAR. Elk record heeft een datum.

   Alles wat per school verschilt staat in een SchoolConfig (dekkingskaart/scholen).
   ========================================================================== */

type Scherm = "opzet" | "kaart" | "leerlijn" | "uitnodigen" | "docent";

export function Dekkingskaart() {
  const { schoolId } = useParams();
  const school = schoolMetId(schoolId);
  if (!school) {
    return (
      <div className="min-h-screen">
        <main className="mx-auto max-w-smal px-6 py-16">
          <h1 className="text-titel">Deze school bestaat hier niet</h1>
          <p className="mt-2"><a href="/dekkingskaart/voorbeeldcollege" className="font-semibold text-action hover:text-action-deep">Naar het voorbeeld</a></p>
        </main>
      </div>
    );
  }
  // key: een andere school begint met schone state
  return <SchoolProvider key={school.id} school={school}><App school={school} /></SchoolProvider>;
}

function App({ school }: { school: SchoolConfig }) {
  const { kolomVan, leergebied, jaarTekst } = useSchool();
  const [scherm, setScherm] = useState<Scherm>("opzet");
  const [methode, setMethode] = useState<Record<string, string>>(
    () => Object.fromEntries(school.kolommen.filter((k) => k.methodes.length).map((k) => [k.id, k.methodes[0]]))
  );
  const [activiteiten, setActiviteiten] = useState<Activiteit[]>(school.activiteiten);
  // Bevestigd geldt per leergebied: "hier gebeurt niets" voor digitale geletterdheid zegt niets over burgerschap.
  // De seed in de config hoort bij het eerste leergebied.
  const [nagelopenPer, setNagelopenPer] = useState<Record<string, Record<string, Nagelopen>>>({ [school.leergebieden[0].id]: school.nagelopen ?? {} });
  const nagelopen = nagelopenPer[leergebied.id] ?? {};
  // PO bevestigt per groep, net als in de pilot (decisions.md, 7 dec: optie A).
  const po = school.sector === "po";
  const [nagelopenJaarPer, setNagelopenJaarPer] = useState<Record<string, Record<number, Nagelopen>>>({ [school.leergebieden[0].id]: school.nagelopenJaar ?? {} });
  const [antwoorden, setAntwoorden] = useState<Record<string, MethodeAntwoord>>({});
  // In de demo ben je altijd iemand, alsof je bent ingelogd: nooit je naam intypen (Iris, 9 dec).
  // Op Kaart en Leerlijn de voorbeeldleerkracht (PO) of de eerste docent van het eerste vak (VO).
  const ik = school.voorbeeldLeerkracht?.naam ?? school.docenten.find((d) => d.kolom === school.kolommen[0].id)?.naam ?? school.docenten[0]?.naam ?? "Voorbeelddocent";
  const [docentKolom, setDocentKolom] = useState(school.kolommen[0].id);
  // In de demo ben je in "Mijn vak" een docent van dat vak, alsof je bent ingelogd: de eerste
  // docent, of wie je bij Collega's opende. Een vak zonder docent: dan ben je de voorbeelddocent.
  const [geopend, setGeopend] = useState<Record<string, string>>({});
  // PO: wie je bent in "Mijn groep". Standaard de voorbeeldleerkracht, of wie je bij Collega's opende.
  const [leerkracht, setLeerkracht] = useState(() => ({ naam: ik, jaar: school.voorbeeldLeerkracht?.jaar ?? school.jaren[0] }));
  const [bedankt, setBedankt] = useState(false); // net "Klaar" gezegd in Mijn vak: de bevestiging staat op dat scherm
  const docentNaam = geopend[docentKolom] ?? school.docenten.find((d) => d.kolom === docentKolom)?.naam ?? ik;

  const { alles, laatstBijgewerkt } = useRecords(activiteiten, antwoorden, methode);

  const perKolom = (k: string) => alles.filter((a) => a.kolom === k);

  const beantwoord = (id: string, waarde: MethodeAntwoord["waarde"], door: string) => {
    setAntwoorden((l) => ({ ...l, [id]: { waarde, door, op: vandaagISO() } }));
  };
  const klaar = (door: string) => {
    setNagelopenPer((p) => ({ ...p, [leergebied.id]: { ...(p[leergebied.id] ?? {}), [docentKolom]: { door, op: vandaagISO() } } }));
    setBedankt(true); // blijf op het scherm, net als in de pilot (design review, 9 dec)
  };

  const voegToe = (kolom: string, v: ActiviteitVelden) => {
    const op = vandaagISO();
    setActiviteiten((l) => [...l, { ...v, id: crypto.randomUUID(), kolom, bron: "docent", op, docent: v.door, schooljaar: schooljaarVan(op) }]);
  };
  // Een wijziging telt als bijwerken: naam en datum gaan mee, wie het geeft blijft staan.
  const bewerk = (id: string, v: ActiviteitVelden) => {
    setActiviteiten((l) => l.map((a) => (a.id === id ? { ...a, ...v, op: vandaagISO() } : a)));
  };
  const verwijder = (id: string) => setActiviteiten((l) => l.filter((a) => a.id !== id));

  // "Mijn groep" is hetzelfde scherm als in de pilot; hier gevoed uit het geheugen van de browser.
  const groepData = {
    laden: false, fout: null, activiteiten, antwoorden, nagelopenJaarPer, voegToe, bewerk,
    beantwoord: (sleutel: string, waarde: MethodeAntwoord["waarde"], door: string) => beantwoord(sleutel, waarde, door),
    bevestigGroep: (lg: string, jaar: number, door: string) => {
      setNagelopenJaarPer((p) => ({ ...p, [lg]: { ...(p[lg] ?? {}), [jaar]: { door, op: vandaagISO() } } }));
    },
  };

  // Collega's: per persoon waar ze staan en hoe dat ervoor staat. VO per vak, PO per groep.
  const stand = (p: Docent) => {
    const jaar = p.jaren?.[0];
    if (!po || jaar === undefined) return { waar: kolomVan(p.kolom).naam, laatst: laatstBijgewerkt(p.kolom), bevestigd: po ? undefined : nagelopen[p.kolom] };
    const eigen = alles.filter((a) => a.bron === "docent" && a.jaar !== null && p.jaren!.includes(a.jaar)).map((a) => a.op).sort();
    return { waar: jaarTekst(jaar), laatst: eigen.length ? eigen[eigen.length - 1] : null, bevestigd: nagelopenJaarPer[leergebied.id]?.[jaar] };
  };

  return (
    <div className="min-h-screen">
      <TopBar scherm={scherm} setScherm={setScherm} />
      {scherm === "opzet" && <Opzet methode={methode} setMethode={setMethode} onKlaar={() => setScherm("kaart")} />}
      {scherm === "kaart" && (
        <Kaart alles={alles} laatstBijgewerkt={laatstBijgewerkt} nagelopen={po ? {} : nagelopen} naam={ik}
          nagelopenJaar={po ? nagelopenJaarPer[leergebied.id] ?? {} : undefined}
          voegToe={voegToe} bewerk={bewerk} verwijder={verwijder} />
      )}
      {scherm === "leerlijn" && <Leerlijn alles={alles} naam={ik} voegToe={voegToe} bewerk={bewerk} />}
      {scherm === "uitnodigen" && (
        <Collegas stand={stand}
          onOpen={(p) => {
            if (po) setLeerkracht({ naam: p.naam, jaar: p.jaren?.[0] ?? school.jaren[0] });
            else { setDocentKolom(p.kolom); setGeopend((g) => ({ ...g, [p.kolom]: p.naam })); }
            setBedankt(false); setScherm("docent");
          }}
          onTerug={() => setScherm("kaart")} />
      )}
      {scherm === "docent" && po && <GroepScherm key={`${leergebied.id}-${leerkracht.naam}`} data={groepData} naam={leerkracht.naam}
        alsWie={`${leerkracht.naam}, leerkracht van ${jaarTekst(leerkracht.jaar)}`} mijnJaren={[leerkracht.jaar]} />}
      {scherm === "docent" && !po && (
        <DocentModus key={docentKolom} kolom={kolomVan(docentKolom)} methode={methode[docentKolom]} regels={perKolom(docentKolom)} naam={docentNaam}
          alsWie={`${docentNaam}, docent ${kolomVan(docentKolom).naam}`} bedankt={bedankt}
          nagelopen={nagelopen[docentKolom]} setKolom={(k) => { setBedankt(false); setDocentKolom(k); }}
          voegToe={(k, v) => { setBedankt(false); voegToe(k, v); }} bewerk={(id, v) => { setBedankt(false); bewerk(id, v); }}
          beantwoord={(id, w, d) => { setBedankt(false); beantwoord(id, w, d); }} klaar={klaar} />
      )}
    </div>
  );
}

function TopBar({ scherm, setScherm }: { scherm: Scherm; setScherm: (s: Scherm) => void }) {
  const { school } = useSchool();
  const tabs = [["kaart", "Kaart"], ["leerlijn", "Leerlijn"], ["uitnodigen", "Collega's"], ["docent", school.sector === "po" ? "Mijn groep" : "Mijn vak"]] as const;
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface">
      <div className="mx-auto flex max-w-breed flex-wrap items-center gap-x-8 gap-y-2 px-6 py-2.5">
        <span className="text-kop text-action">Helder</span>
        {scherm !== "opzet" && (
          <nav className="flex flex-wrap gap-1" aria-label="Hoofdmenu">
            {tabs.map(([k, l]) => (
              <TabKnop key={k} aan={scherm === k} onClick={() => setScherm(k)}>{l}</TabKnop>
            ))}
          </nav>
        )}
        <div className="ml-auto hidden items-center gap-4 sm:flex">
          <a href="/product" className="text-action hover:text-action-deep">Over dit product</a>
          <span className="text-ink-soft">{school.naam}</span>
        </div>
      </div>
    </header>
  );
}
