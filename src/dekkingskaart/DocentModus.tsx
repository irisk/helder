import { useState } from "react";
import { ActiviteitFormulier } from "./ActiviteitFormulier";
import { KlaarRij, MethodeAntwoordKeuze, NalopenKop, Ontbreekt } from "./Nalopen";
import { useSchool } from "./SchoolContext";
import type { Activiteit, ActiviteitVelden, Kolom, MethodeAntwoord, Nagelopen } from "./types";
import { herkomst, Keuze, Knop, LijstRegel } from "./ui";

/* Nalopen wat er al staat. Opluchting eerst: het scherm opent met wat al waar is, niet met
   een lijst van wat ontbreekt. "Klaar" markeert de kolom als bevestigd; daar leest de kaart
   zijn schaduw uit. */

export function DocentModus({ kolom, methode, regels, naam, alsWie, bedankt = false, nagelopen, setKolom, voegToe, bewerk, beantwoord, klaar }: {
  kolom: Kolom; methode?: string; regels: Activiteit[]; naam: string; nagelopen?: Nagelopen;
  alsWie?: string; // demo: wie je bent, alsof je bent ingelogd (Iris, 9 dec)
  bedankt?: boolean; // net bevestigd: de bevestiging staat op dit scherm, in demo en pilot gelijk
  setKolom: (k: string) => void;
  voegToe: (kolom: string, v: ActiviteitVelden) => void;
  bewerk: (id: string, v: ActiviteitVelden) => void;
  beantwoord: (id: string, a: MethodeAntwoord["waarde"], door: string) => void;
  klaar: (door: string) => void;
}) {
  const { school, titelVan, jaarTekst } = useSchool();
  const [wie, setWie] = useState<string | null>(null);
  const [formulier, setFormulier] = useState(false);
  const [bezig, setBezig] = useState<Activiteit | null>(null);
  const [gaten, setGaten] = useState(false);

  const eigen = regels.filter((a) => a.bron === "docent");
  const uitMethode = regels.filter((a) => a.bron === "methode");
  const docenten = [...new Set([...school.docenten.filter((d) => d.kolom === kolom.id).map((d) => d.naam), ...eigen.map((a) => a.docent ?? a.door)])];
  const getoond = eigen.filter((a) => !wie || (a.docent ?? a.door) === wie);
  const details = (a: Activiteit) => `${a.codes.map(titelVan).join(", ")}, ${a.jaar === null ? `${school.jaarLabel} niet bekend` : jaarTekst(a.jaar)}. ${herkomst(a)}`;
  // `naam` staat altijd vast: uit de login, of in de demo de voorbeelddocent (Iris, 9 dec: nooit intypen).

  return (
    <main className="mx-auto max-w-smal px-6 py-6">
      {bedankt && <p role="status" className="mb-4">Dank je. {kolom.naam} staat als bevestigd, met jouw naam en de datum van vandaag.</p>}
      <NalopenKop titel={kolom.naam} alsWie={alsWie} leeg={!regels.length} nagelopen={nagelopen}
        kiezer={{ label: `Kies een ${school.kolomLabel}`, value: kolom.id, onChange: setKolom, opties: school.kolommen.map((k) => ({ waarde: k.id, tekst: k.naam })) }} />

      {uitMethode.length > 0 && (
        <section className="mt-6">
          <h2 className="text-kop">Uit {methode}</h2>
          <div className="mt-2 divide-y divide-line-soft rounded-kaart border border-line bg-surface">
            {uitMethode.map((a) => (
              <LijstRegel key={a.id} a={a} details={details(a)} acties={<MethodeAntwoordKeuze a={a} onKies={(w) => beantwoord(a.id, w, naam)} />} />
            ))}
          </div>
        </section>
      )}

      <section className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-kop">Eigen lessen</h2>
          {docenten.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {[null, ...docenten].map((n) => <Keuze key={n ?? "iedereen"} aan={wie === n} onClick={() => setWie(n)}>{n ?? "Iedereen"}</Keuze>)}
            </div>
          )}
        </div>
        <div className="mt-2 divide-y divide-line-soft rounded-kaart border border-line bg-surface">
          {getoond.map((a) => (
            <LijstRegel key={a.id} a={a} details={details(a)} acties={<Knop soort="stil" onClick={() => { setBezig(a); setFormulier(true); }}>Bewerken</Knop>} />
          ))}
          <div className="p-4">
            {formulier ? (
              <ActiviteitFormulier
                key={bezig?.id ?? "nieuw"}
                kop={bezig ? "Les bewerken" : "Les toevoegen"}
                begin={bezig ?? undefined} bewerken={!!bezig}
                naam={naam} kolomId={kolom.id} toonCodes={false}
                onOpslaan={(v) => { if (bezig) { bewerk(bezig.id, v); setBezig(null); } else voegToe(kolom.id, v); setFormulier(false); }}
                onAnnuleer={() => { setBezig(null); setFormulier(false); }}
              />
            ) : (
              <Knop soort="tweede" onClick={() => setFormulier(true)}>Les toevoegen</Knop>
            )}
          </div>
        </div>
      </section>

      <KlaarRij wat={kolom.naam} onKlaar={() => klaar(naam)} gaten={gaten} setGaten={setGaten} />
      {gaten && <Ontbreekt regels={regels} anders={`Een ander ${school.kolomLabel}`} />}
    </main>
  );
}
