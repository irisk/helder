import { useEffect, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { SchoolProvider, useSchool } from "../dekkingskaart/SchoolContext";
import type { SchoolConfig } from "../dekkingskaart/types";
import { Keuze, Keuzelijst, knopKlas, TabKnop } from "../dekkingskaart/ui";
import { useSessie, type Lidmaatschap } from "../login/Sessie";
import { CollegaBeheer } from "../school/CollegaBeheer";
import { haalLeden, haalSchool, type Lid } from "../school/data";
import { MijnGroep } from "../school/MijnGroep";
import { MijnVak } from "../school/MijnVak";
import { Overzicht } from "../school/Overzicht";
import { leesOpzet, naarSchoolConfig, plekTekst, type SchoolOpzet } from "../school/opzet";
import { OpzetInvullen } from "../school/OpzetInvullen";
import { OpzetOverzicht } from "../school/OpzetOverzicht";
import { Welkom, WelkomDocent } from "../school/Welkom";
import { InlogKader } from "./Inloggen";

/* Het ingelogde deel: /school/:schoolId. Hier kom je na het inloggen.
   Coördinator: Welkom (eerste keer), Opzet, Collega's, en Mijn vak (VO) of Mijn groep (PO).
   Een nieuwe school heeft alleen een naam: de coördinator richt hem eerst in (OpzetInvullen).
   Docent: Welkom (eerste keer), dan Mijn vak (VO) of Mijn groep (PO). Beide heten intern "mijnvak".
   Iedereen: Kaart en Leerlijn, met de gegevens van de hele school. */

type Scherm = "welkom" | "opzet" | "collegas" | "mijnvak" | "kaart" | "leerlijn";

// Of de welkomstpagina al gezien is, per persoon, school en apparaat. Bewust niet in de database: dat is voor de pilot genoeg.
const welkomSleutel = (userId: string, schoolId: string) => `helder-welkom-${userId}-${schoolId}`;

type Geladen = { opzet: SchoolOpzet | null; leden: Lid[]; config: SchoolConfig | null };

function Balk({ lid, lidmaatschappen, tabs, scherm, setScherm, metLeergebied }: {
  lid: Lidmaatschap; lidmaatschappen: Lidmaatschap[]; metLeergebied: boolean;
  tabs: [Scherm, string][]; scherm: Scherm; setScherm: (s: Scherm) => void;
}) {
  const { uitloggen } = useSessie();
  const navigate = useNavigate();
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface">
      <div className="mx-auto flex max-w-breed flex-wrap items-center gap-x-8 gap-y-2 px-6 py-2.5">
        <span className="text-kop text-action">Helder</span>
        {tabs.length > 1 && (
          <nav className="flex flex-wrap gap-1" aria-label="Hoofdmenu">
            {tabs.map(([k, l]) => <TabKnop key={k} aan={scherm === k} onClick={() => setScherm(k)}>{l}</TabKnop>)}
          </nav>
        )}
        {metLeergebied && <LeergebiedKeuze />}
        <div className="ml-auto flex flex-wrap items-center gap-4">
          {lidmaatschappen.length > 1 ? (
            <div className="w-56">
              <Keuzelijst label="School" verborgenLabel value={lid.schoolId} onChange={(id) => navigate(`/school/${id}`)}
                opties={lidmaatschappen.map((l) => ({ waarde: l.schoolId, tekst: l.school }))} />
            </div>
          ) : (
            <span className="text-ink-soft">{lid.school}</span>
          )}
          <button onClick={uitloggen} className={knopKlas("stil")}>Uitloggen</button>
        </div>
      </div>
    </header>
  );
}

// Zelfde schakelaar als op de kaart: alleen als de school meer dan één leergebied heeft.
function LeergebiedKeuze() {
  const { school, leergebied, setLeergebied } = useSchool();
  if (school.leergebieden.length < 2) return null;
  return (
    <div role="group" aria-label="Leergebied" className="flex flex-wrap gap-2">
      {school.leergebieden.map((l) => <Keuze key={l.id} aan={leergebied.id === l.id} onClick={() => setLeergebied(l.id)}>{l.naam}</Keuze>)}
    </div>
  );
}

function Tekst({ titel, children }: { titel: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto max-w-smal px-6 py-8">
      <h1 className="text-titel">{titel}</h1>
      <p className="mt-2">{children}</p>
    </main>
  );
}

export function School() {
  const { schoolId } = useParams();
  const { klaar, sessie, lidmaatschappen, herlaad } = useSessie();
  const [geladen, setGeladen] = useState<Geladen | null>(null);
  const [scherm, setScherm] = useState<Scherm>("opzet");
  const [bewerken, setBewerken] = useState(false); // de opzet aanpassen
  const [versie, setVersie] = useState(0); // na opslaan opnieuw ophalen
  // Bevestiging na opslaan, op het scherm waar je daarna bent. Weg zodra je verder klikt.
  const [gelukt, setGelukt] = useState<string | null>(null);

  const lid = lidmaatschappen.find((l) => l.schoolId === schoolId);
  const userId = sessie?.user.id;

  // Bij een andere school of persoon: terug naar het beginscherm. Niet na opslaan (versie).
  useEffect(() => {
    if (!lid || !userId) return;
    setGeladen(null);
    setBewerken(false);
    const gezien = !!localStorage.getItem(welkomSleutel(userId, lid.schoolId));
    setScherm(!gezien ? "welkom" : lid.rol === "coordinator" ? "opzet" : "mijnvak");
  }, [lid?.schoolId, userId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!lid || !userId) return; // bij uitloggen: niet nog als anoniem ophalen
    setBewerken(false);
    Promise.all([haalSchool(lid.schoolId), haalLeden(lid.schoolId)]).then(([s, leden]) => {
      const opzet = s ? leesOpzet(s.config) : null;
      // Wie bij welk vak staat, voor de namenlijst in "Mijn vak"
      const docenten = leden.flatMap((l) => l.kolommen.map((kolom) => ({ naam: l.naam, kolom })));
      setGeladen({ opzet, leden, config: s && opzet ? naarSchoolConfig(s.id, s.naam, opzet, docenten) : null });
    });
  }, [lid?.schoolId, userId, versie]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!klaar) return <InlogKader titel="Even laden"><p className="text-ink-soft">Even kijken…</p></InlogKader>;
  if (!sessie) return <Navigate to="/inloggen" replace />;
  if (lidmaatschappen.length === 0) {
    return <InlogKader titel="Nog geen school"><p>Je staat nog bij geen enkele school. Vraag je coördinator om je toe te voegen.</p></InlogKader>;
  }
  if (!lid) return <Navigate to={`/school/${lidmaatschappen[0].schoolId}`} replace />;

  const kies = (s: Scherm) => {
    if (s !== "welkom" && userId) localStorage.setItem(welkomSleutel(userId, lid.schoolId), "gezien");
    setScherm(s);
    setGelukt(null);
  };
  const coordinator = lid.rol === "coordinator";
  const vo = geladen?.opzet?.sector === "vo";
  const eigen: [Scherm, string][] = [["mijnvak", vo ? "Mijn vak" : "Mijn groep"], ["kaart", "Kaart"], ["leerlijn", "Leerlijn"]];
  const ingericht = !!geladen?.config;
  // Zolang de school niet is ingericht, heeft alleen de opzet zin.
  const tabs: [Scherm, string][] = coordinator
    ? [["welkom", "Welkom"], ["opzet", "Opzet"], ...(ingericht ? [["collegas", "Collega's"] as [Scherm, string], ...eigen] : [])]
    : eigen;
  const opgeslagen = (nieuw: boolean) => {
    setVersie((v) => v + 1);
    herlaad(); // de schoolnaam in de balk komt uit de sessie
    if (nieuw) kies("collegas");
    setGelukt(nieuw ? "De opzet staat." : "De opzet is bijgewerkt.");
  };

  const inhoud = () => {
    if (!geladen) return <main className="mx-auto max-w-smal px-6 py-8 text-ink-soft">Even laden…</main>;
    const { opzet, leden, config } = geladen;
    if (scherm === "welkom") {
      if (coordinator) return <Welkom school={lid.school} ingericht={!!config} onVerder={() => kies("opzet")} />;
      const coordinatoren = leden.filter((l) => l.rol === "coordinator").map((l) => l.naam);
      return <WelkomDocent voornaam={lid.naam.split(/\s+/)[0]} plek={opzet ? plekTekst(opzet, lid.kolommen, lid.jaren) : ""} coordinatoren={coordinatoren} onVerder={() => kies("mijnvak")} />;
    }
    if (!opzet || !config) {
      if (coordinator) return <OpzetInvullen schoolId={lid.schoolId} schoolNaam={lid.school} opzet={null} onKlaar={() => opgeslagen(true)} />;
      return <Tekst titel="De opzet is nog niet klaar">Je coördinator richt de school nog in. Daarna kun je hier verder.</Tekst>;
    }
    if (scherm === "opzet" && coordinator) {
      if (bewerken) return <OpzetInvullen schoolId={lid.schoolId} schoolNaam={lid.school} opzet={opzet} onKlaar={() => opgeslagen(false)} onAnnuleer={() => setBewerken(false)} />;
      return <OpzetOverzicht opzet={opzet} gelukt={gelukt} onAanpassen={() => { setGelukt(null); setBewerken(true); }} onVerder={() => kies("collegas")} />;
    }
    if (scherm === "collegas" && coordinator) {
      return <CollegaBeheer schoolId={lid.schoolId} opzet={opzet} ikId={userId!} ikNaam={lid.naam} gelukt={gelukt} onEigenWijziging={herlaad} />;
    }
    if (scherm === "kaart" || scherm === "leerlijn") return <Overzicht schoolId={lid.schoolId} mijnNaam={lid.naam} scherm={scherm} perGroep={!vo} />;
    if (!vo) return <MijnGroep schoolId={lid.schoolId} mijnNaam={lid.naam} mijnJaren={lid.jaren} />;
    return <MijnVak schoolId={lid.schoolId} mijnNaam={lid.naam} mijnKolommen={lid.kolommen} />;
  };

  const pagina = (
    <div className="min-h-screen">
      <Balk lid={lid} lidmaatschappen={lidmaatschappen} tabs={tabs} scherm={scherm} setScherm={kies} metLeergebied={["mijnvak", "kaart", "leerlijn"].includes(scherm) && !!geladen?.config} />
      {inhoud()}
    </div>
  );
  // key: een andere school begint met een schone leergebied-keuze
  return geladen?.config ? <SchoolProvider key={geladen.config.id} school={geladen.config}>{pagina}</SchoolProvider> : pagina;
}
