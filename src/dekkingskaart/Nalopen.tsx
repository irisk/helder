import { LeergebiedKeuze } from "./LeergebiedKeuze";
import { useSchool } from "./SchoolContext";
import { watGeleden } from "./tijd";
import type { Activiteit, MethodeAntwoord, Nagelopen } from "./types";
import { Code, Keuze, Keuzelijst, Knop } from "./ui";

/* De delen die "Mijn vak" (DocentModus) en "Mijn groep" (GroepScherm) delen. De schermen zelf
   blijven twee: het ene is één vak over de leerjaren, het andere één groep over de vakgebieden.
   Maar kop, antwoord op een methode, "Klaar" en "wat staat er nog niet" zijn overal gelijk, en
   een tekstwijziging hoort op beide schermen tegelijk te landen (design review, 9 dec). */

export function NalopenKop({ titel, kiezer, alsWie, leeg, nagelopen }: {
  titel: string;
  kiezer: { label: string; value: string; onChange: (v: string) => void; opties: { waarde: string; tekst: string }[] };
  alsWie?: string; // demo: wie je bent, alsof je bent ingelogd
  leeg: boolean;
  nagelopen?: Nagelopen;
}) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-titel">{titel}</h1>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <LeergebiedKeuze />
          <div className="w-56">
            <Keuzelijst label={kiezer.label} verborgenLabel value={kiezer.value} onChange={kiezer.onChange} opties={kiezer.opties} />
          </div>
        </div>
      </div>
      {alsWie && <p className="mt-1 text-ink-soft">In dit voorbeeld ben je {alsWie}.</p>}
      <p className="mt-1.5">
        {leeg ? "Hier staat nog niets. Vul in wat je doet, of zeg dat het klaar is als hier niets gebeurt." : "Dit staat er al. Klopt het zo?"}
        {nagelopen && <span className="text-ink-soft"> Bevestigd door {nagelopen.door}, {watGeleden(nagelopen.op)}.</span>}
      </p>
    </>
  );
}

// "We doen dit" / "Doen we niet" bij een hoofdstuk uit een methode.
export function MethodeAntwoordKeuze({ a, onKies }: { a: Activiteit; onKies: (w: MethodeAntwoord["waarde"]) => void }) {
  return (
    <>
      {(["ja", "nee"] as const).map((w) => (
        <Keuze key={w} aan={a.antwoord?.waarde === w} onClick={() => onKies(w)}>{w === "ja" ? "We doen dit" : "Doen we niet"}</Keuze>
      ))}
    </>
  );
}

export function KlaarRij({ wat, onKlaar, gaten, setGaten }: {
  wat: string; // "Nederlands", "groep 4"
  onKlaar: () => void;
  gaten: boolean;
  setGaten: (g: boolean) => void;
}) {
  return (
    <div className="mt-5 flex flex-wrap items-center gap-3">
      <Knop onClick={onKlaar}>Klaar, dit klopt</Knop>
      <Knop soort="stil" onClick={() => setGaten(!gaten)}>{gaten ? "Verberg wat er nog niet staat" : `Wat staat er nog niet bij ${wat}?`}</Knop>
    </div>
  );
}

// Onderdelen die geen enkel record hier raakt. Een methode-hoofdstuk met "doen we niet" telt niet mee.
export function Ontbreekt({ regels, anders }: {
  regels: Activiteit[];
  anders: string; // "Een ander vak", "Een andere groep"
}) {
  const { school, onderdelen } = useSchool();
  const geraakt = new Set(regels.filter((a) => a.antwoord?.waarde !== "nee").flatMap((a) => a.codes));
  const ontbreekt = onderdelen.filter((o) => !geraakt.has(o.code));
  return (
    <section className="mt-4">
      <p className="text-ink-soft">Niet per se een probleem. {anders} pakt dit misschien al op.</p>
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
  );
}

export const hoofdletter = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
