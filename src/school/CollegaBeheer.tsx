import { useEffect, useRef, useState, type FormEvent } from "react";
import { BevestigWeg, Keuze, Knop, knopKlas, Veld } from "../dekkingskaart/ui";
import { haalLeden, haalUitnodigingen, nodigUit, trekIn, verwijderLid, wijzigLid, type Lid, type Uitnodiging } from "./data";
import { plekTekst, type SchoolOpzet } from "./opzet";

/* Collega's van een echte school: wie er al in staat, wie is uitgenodigd, en iemand toevoegen.
   Toevoegen gaat altijd via een uitnodiging; de database maakt er een lid van zodra iemand inlogt.
   Helder mailt collega's niet zelf: de coördinator stuurt het bericht, want dat komt van iemand
   die ze kennen. */

type Plek = { rol: Lid["rol"]; kolommen: string[]; jaren: number[] };

const wissel = <T,>(lijst: T[], x: T) => (lijst.includes(x) ? lijst.filter((y) => y !== x) : [...lijst, x]);

// Vakken of groepen kiezen, plus coördinator ja/nee. Gedeeld door toevoegen en wijzigen.
function PlekKeuze({ opzet, plek, setPlek }: { opzet: SchoolOpzet; plek: Plek; setPlek: (p: Plek) => void }) {
  const po = opzet.sector === "po";
  return (
    <div className="space-y-3">
      <div>
        <div className="font-semibold">{po ? "Groep" : "Vakken"}</div>
        <div role="group" aria-label={po ? "Groep" : "Vakken"} className="mt-1.5 flex flex-wrap gap-2">
          {po
            ? opzet.jaren.map((j) => <Keuze key={j} meer aan={plek.jaren.includes(j)} onClick={() => setPlek({ ...plek, jaren: wissel(plek.jaren, j) })}>{`${opzet.jaarLabel} ${j}`}</Keuze>)
            : opzet.kolommen.map((k) => <Keuze key={k.id} meer aan={plek.kolommen.includes(k.id)} onClick={() => setPlek({ ...plek, kolommen: wissel(plek.kolommen, k.id) })}>{k.naam}</Keuze>)}
        </div>
      </div>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={plek.rol === "coordinator"} onChange={(e) => setPlek({ ...plek, rol: e.target.checked ? "coordinator" : "docent" })} className="h-4 w-4 accent-action" />
        Ook coördinator: mag collega's toevoegen en wijzigen
      </label>
    </div>
  );
}

function bericht(u: { naam: string; email: string }, po: boolean, van: string) {
  const voornaam = u.naam.trim().split(/\s+/)[0];
  return `Hoi ${voornaam},

Ik heb je toegevoegd aan Helder, ons overzicht van de kerndoelen. Log in op ${window.location.origin}/inloggen met ${u.email}. Je krijgt dan een mail met een code.

Het kost je een paar minuten: je ziet wat er voor ${po ? "jouw groep" : "jouw vak"} al staat en zegt of het klopt.

${van}`;
}

function Bericht({ tekst, onSluit }: { tekst: string; onSluit: () => void }) {
  const [stand, setStand] = useState<"klaar" | "gekopieerd" | "zelf">("klaar");
  const blok = useRef<HTMLPreElement>(null);
  // Sommige browsers (en dichtgezette schoollaptops) weigeren het klembord. Dan selecteren we de tekst zelf.
  const kopieer = async () => {
    try {
      await navigator.clipboard.writeText(tekst);
      setStand("gekopieerd");
    } catch {
      const bereik = document.createRange();
      if (blok.current) bereik.selectNodeContents(blok.current);
      const selectie = window.getSelection();
      selectie?.removeAllRanges();
      selectie?.addRange(bereik);
      setStand("zelf");
    }
  };
  return (
    <section className="rounded-kaart border border-line bg-surface p-4">
      <h2 className="text-kop">Stuur dit bericht</h2>
      <p className="mt-1 text-ink-soft">Helder mailt je collega niet zelf. Stuur dit via Teams, mail of hoe jullie elkaar meestal bereiken. Pas het gerust aan.</p>
      <pre ref={blok} className="mt-3 whitespace-pre-wrap rounded-veld border border-line-soft bg-ground p-3 font-figtree">{tekst}</pre>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Knop onClick={kopieer}>{stand === "gekopieerd" ? "Gekopieerd" : "Kopieer bericht"}</Knop>
        <Knop soort="stil" onClick={onSluit}>Sluiten</Knop>
      </div>
      {stand === "zelf" && <p role="status" className="mt-2">Kopiëren lukte niet vanzelf. De tekst is geselecteerd: druk op Ctrl+C (op een Mac Cmd+C).</p>}
    </section>
  );
}

function Toevoegen({ opzet, schoolId, onKlaar }: { opzet: SchoolOpzet; schoolId: string; onKlaar: (u: { naam: string; email: string }) => void }) {
  const [naam, setNaam] = useState("");
  const [email, setEmail] = useState("");
  const [plek, setPlek] = useState<Plek>({ rol: "docent", kolommen: [], jaren: [] });
  const [fout, setFout] = useState<string | null>(null);
  const [bezig, setBezig] = useState(false);

  const verstuur = async (e: FormEvent) => {
    e.preventDefault();
    const adres = email.trim().toLowerCase();
    if (!naam.trim()) return setFout("Vul een naam in.");
    if (!adres.includes("@")) return setFout("Vul een e-mailadres in.");
    setBezig(true);
    const f = await nodigUit(schoolId, { naam: naam.trim(), email: adres, ...plek });
    setBezig(false);
    if (f) return setFout(f);
    onKlaar({ naam: naam.trim(), email: adres });
  };

  return (
    <form onSubmit={verstuur} noValidate className="space-y-4 rounded-kaart border border-line bg-surface p-4">
      <h2 className="text-kop">Collega toevoegen</h2>
      <Veld label="Naam" value={naam} onChange={setNaam} autoComplete="off" autoFocus />
      <Veld label="E-mailadres" soort="email" inputMode="email" autoComplete="off" value={email} onChange={setEmail} placeholder="Meestal de schoolmail" />
      <PlekKeuze opzet={opzet} plek={plek} setPlek={setPlek} />
      <p className="text-klein text-ink-soft">Je kunt dit later nog aanpassen.</p>
      {fout && <p role="alert">{fout}</p>}
      <button type="submit" disabled={bezig} className={`${knopKlas("hoofd")} disabled:opacity-60`}>{bezig ? "Bezig…" : "Toevoegen"}</button>
    </form>
  );
}

function LidRegel({ lid, ik, opzet, schoolId, onWijziging }: { lid: Lid; ik: boolean; opzet: SchoolOpzet; schoolId: string; onWijziging: () => void }) {
  const [stand, setStand] = useState<"rust" | "wijzig" | "verwijder">("rust");
  const [plek, setPlek] = useState<Plek>({ rol: lid.rol, kolommen: lid.kolommen, jaren: lid.jaren });
  const [fout, setFout] = useState<string | null>(null);

  const doe = async (actie: () => Promise<string | null>) => {
    const f = await actie();
    if (f) return setFout(f);
    setFout(null);
    setStand("rust");
    onWijziging();
  };

  return (
    <div className="px-4 py-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="min-w-0 flex-1 basis-[240px]">
          <div className="font-semibold">{lid.naam}{ik && <span className="font-normal text-ink-soft"> (jij)</span>}</div>
          <div className="text-klein text-ink-soft">
            {[lid.rol === "coordinator" ? "Coördinator" : "", plekTekst(opzet, lid.kolommen, lid.jaren)].filter(Boolean).join(", ") || "Nog geen vak of groep"}
          </div>
        </div>
        {stand === "rust" && (
          <div className="flex shrink-0 items-center gap-2">
            <Knop soort="stil" onClick={() => setStand("wijzig")}>Wijzig</Knop>
            {!ik && <Knop soort="stil" onClick={() => setStand("verwijder")}>Verwijder</Knop>}
          </div>
        )}
      </div>
      {stand === "wijzig" && (
        <div className="mt-3 space-y-3">
          <PlekKeuze opzet={opzet} plek={plek} setPlek={setPlek} />
          <div className="flex flex-wrap gap-2">
            <Knop onClick={() => doe(() => wijzigLid(schoolId, lid.userId, plek))}>Opslaan</Knop>
            <Knop soort="stil" onClick={() => { setStand("rust"); setFout(null); setPlek({ rol: lid.rol, kolommen: lid.kolommen, jaren: lid.jaren }); }}>Annuleren</Knop>
          </div>
        </div>
      )}
      {stand === "verwijder" && (
        <BevestigWeg tekst={`${lid.naam} ziet deze school dan niet meer. Wat ${lid.naam} heeft ingevuld, blijft staan, met de naam erbij.`}
          ja="Ja, verwijder" onJa={() => doe(() => verwijderLid(schoolId, lid.userId))} onNee={() => { setStand("rust"); setFout(null); }} />
      )}
      {fout && <p role="alert" className="mt-2">{fout}</p>}
    </div>
  );
}

export function CollegaBeheer({ schoolId, opzet, ikId, ikNaam, gelukt, onEigenWijziging }: { schoolId: string; opzet: SchoolOpzet; ikId: string; ikNaam: string; gelukt?: string | null; onEigenWijziging: () => void }) {
  const [leden, setLeden] = useState<Lid[] | null>(null);
  const [uitnodigingen, setUitnodigingen] = useState<Uitnodiging[]>([]);
  const [toevoegen, setToevoegen] = useState(false);
  const [berichtTekst, setBerichtTekst] = useState<string | null>(null);
  const [fout, setFout] = useState<string | null>(null);
  const po = opzet.sector === "po";

  const laad = async () => {
    const [l, u] = await Promise.all([haalLeden(schoolId), haalUitnodigingen(schoolId)]);
    setLeden(l);
    setUitnodigingen(u);
  };
  useEffect(() => {
    laad();
  }, [schoolId]); // eslint-disable-line react-hooks/exhaustive-deps

  const naWijziging = async () => {
    await laad();
    onEigenWijziging(); // je eigen rol kan veranderd zijn
  };

  return (
    <main className="mx-auto max-w-smal px-6 py-8">
      {gelukt && <p role="status" className="mb-4">{gelukt}</p>}
      <h1 className="text-titel">Collega's</h1>
      <p className="mt-2">Voeg de collega's toe die meedoen. Zij zien daarna alleen deze school.</p>

      <div className="mt-5 space-y-5">
        {berichtTekst && <Bericht tekst={berichtTekst} onSluit={() => setBerichtTekst(null)} />}

        {toevoegen ? (
          <Toevoegen opzet={opzet} schoolId={schoolId} onKlaar={(u) => { setToevoegen(false); setBerichtTekst(bericht(u, po, ikNaam)); laad(); }} />
        ) : (
          <Knop onClick={() => { setToevoegen(true); setBerichtTekst(null); }}>Collega toevoegen</Knop>
        )}

        {uitnodigingen.length > 0 && (
          <section>
            <h2 className="text-kop">Uitgenodigd, nog niet ingelogd</h2>
            <div className="mt-2 divide-y divide-line-soft rounded-kaart border border-line bg-surface">
              {uitnodigingen.map((u) => (
                <UitnodigingRegel key={u.id} u={u} opzet={opzet}
                  onBericht={() => { setToevoegen(false); setBerichtTekst(bericht(u, po, ikNaam)); }}
                  onIntrekken={async () => { const f = await trekIn(u.id); setFout(f); laad(); }} />
              ))}
            </div>
            <p className="mt-2 text-klein text-ink-soft">Iets aanpassen? Trek de uitnodiging in en voeg je collega opnieuw toe.</p>
          </section>
        )}
        {fout && <p role="alert">{fout}</p>}

        <section>
          <h2 className="text-kop">In Helder</h2>
          {leden === null ? (
            <p className="mt-2 text-ink-soft">Even laden…</p>
          ) : (
            <div className="mt-2 divide-y divide-line-soft rounded-kaart border border-line bg-surface">
              {leden.map((l) => <LidRegel key={`${l.userId}-${l.rol}-${l.kolommen}-${l.jaren}`} lid={l} ik={l.userId === ikId} opzet={opzet} schoolId={schoolId} onWijziging={naWijziging} />)}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function UitnodigingRegel({ u, opzet, onBericht, onIntrekken }: { u: Uitnodiging; opzet: SchoolOpzet; onBericht: () => void; onIntrekken: () => void }) {
  const [zeker, setZeker] = useState(false);
  return (
    <div className="px-4 py-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="min-w-0 flex-1 basis-[240px]">
          <div className="font-semibold">{u.naam}</div>
          <div className="text-klein text-ink-soft">{[u.email, u.rol === "coordinator" ? "coördinator" : "", plekTekst(opzet, u.kolommen, u.jaren)].filter(Boolean).join(", ")}</div>
        </div>
        {!zeker && (
          <div className="flex shrink-0 items-center gap-2">
            <Knop soort="stil" onClick={onBericht}>Bericht</Knop>
            <Knop soort="stil" onClick={() => setZeker(true)}>Intrekken</Knop>
          </div>
        )}
      </div>
      {zeker && (
        <BevestigWeg tekst={`${u.naam} kan dan niet meer inloggen met deze uitnodiging. Je kunt later opnieuw uitnodigen.`}
          ja="Ja, trek in" onJa={onIntrekken} onNee={() => setZeker(false)} />
      )}
    </div>
  );
}
