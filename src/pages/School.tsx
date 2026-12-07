import { useEffect, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { Keuzelijst, knopKlas, TabKnop } from "../dekkingskaart/ui";
import { useSessie, type Lidmaatschap } from "../login/Sessie";
import { CollegaBeheer } from "../school/CollegaBeheer";
import { haalSchool } from "../school/data";
import { leesOpzet, plekTekst, type SchoolOpzet } from "../school/opzet";
import { OpzetOverzicht } from "../school/OpzetOverzicht";
import { Welkom } from "../school/Welkom";
import { InlogKader } from "./Inloggen";

/* Het ingelogde deel: /school/:schoolId. Hier kom je na het inloggen.
   Coördinator: Welkom (eerste keer), Opzet, Collega's. Docent: voorlopig alleen waar je staat;
   "Mijn vak" en de kaart met echte gegevens volgen in de volgende stappen. */

type Scherm = "welkom" | "opzet" | "collegas";

// Of de welkomstpagina al gezien is, per persoon, school en apparaat. Bewust niet in de database: dat is voor de pilot genoeg.
const welkomSleutel = (userId: string, schoolId: string) => `helder-welkom-${userId}-${schoolId}`;

function Balk({ lid, lidmaatschappen, scherm, setScherm }: { lid: Lidmaatschap; lidmaatschappen: Lidmaatschap[]; scherm: Scherm | null; setScherm: (s: Scherm) => void }) {
  const { uitloggen } = useSessie();
  const navigate = useNavigate();
  const tabs = [["welkom", "Welkom"], ["opzet", "Opzet"], ["collegas", "Collega's"]] as const;
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface">
      <div className="mx-auto flex max-w-breed flex-wrap items-center gap-x-8 gap-y-2 px-6 py-2.5">
        <span className="text-kop text-action">Helder</span>
        {scherm && (
          <nav className="flex flex-wrap gap-1" aria-label="Hoofdmenu">
            {tabs.map(([k, l]) => <TabKnop key={k} aan={scherm === k} onClick={() => setScherm(k)}>{l}</TabKnop>)}
          </nav>
        )}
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

function Docent({ lid, opzet }: { lid: Lidmaatschap; opzet: SchoolOpzet | null }) {
  const plek = opzet ? plekTekst(opzet, lid.kolommen, lid.jaren) : "";
  return (
    <main className="mx-auto max-w-smal px-6 py-8">
      <h1 className="text-titel">Welkom, {lid.naam.split(/\s+/)[0]}</h1>
      <p className="mt-2">{plek ? `Je staat bij ${plek}.` : "Je staat nog niet bij een vak of groep."} Klopt dat niet? Laat het je coördinator weten.</p>
      <p className="mt-4 text-ink-soft">Je scherm met wat er voor jou al staat, komt hier binnenkort.</p>
    </main>
  );
}

export function School() {
  const { schoolId } = useParams();
  const { klaar, sessie, lidmaatschappen, herlaad } = useSessie();
  const [opzet, setOpzet] = useState<SchoolOpzet | null | "laden">("laden");
  const [scherm, setScherm] = useState<Scherm>("opzet");

  const lid = lidmaatschappen.find((l) => l.schoolId === schoolId);
  const userId = sessie?.user.id;

  useEffect(() => {
    if (!lid || !userId) return; // bij uitloggen: niet nog als anoniem ophalen
    setOpzet("laden");
    haalSchool(lid.schoolId).then((s) => setOpzet(s ? leesOpzet(s.config) : null));
    if (lid.rol === "coordinator") setScherm(localStorage.getItem(welkomSleutel(userId, lid.schoolId)) ? "opzet" : "welkom");
  }, [lid?.schoolId, userId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!klaar) return <InlogKader titel="Even laden"><p className="text-ink-soft">Even kijken…</p></InlogKader>;
  if (!sessie) return <Navigate to="/inloggen" replace />;
  if (lidmaatschappen.length === 0) {
    return <InlogKader titel="Nog geen school"><p>Je staat nog bij geen enkele school. Vraag je coördinator om je toe te voegen.</p></InlogKader>;
  }
  if (!lid) return <Navigate to={`/school/${lidmaatschappen[0].schoolId}`} replace />;

  const kies = (s: Scherm) => {
    if (s !== "welkom" && userId) localStorage.setItem(welkomSleutel(userId, lid.schoolId), "gezien");
    setScherm(s);
  };
  const coordinator = lid.rol === "coordinator";

  return (
    <div className="min-h-screen">
      <Balk lid={lid} lidmaatschappen={lidmaatschappen} scherm={coordinator ? scherm : null} setScherm={kies} />
      {opzet === "laden" ? (
        <main className="mx-auto max-w-smal px-6 py-8 text-ink-soft">Even laden…</main>
      ) : !coordinator ? (
        <Docent lid={lid} opzet={opzet} />
      ) : scherm === "welkom" ? (
        <Welkom school={lid.school} onVerder={() => kies("opzet")} />
      ) : opzet === null ? (
        <main className="mx-auto max-w-smal px-6 py-8">
          <h1 className="text-titel">De opzet is nog niet klaar</h1>
          <p className="mt-2">Iris richt jullie school nog in. Daarna kun je hier je collega's toevoegen.</p>
        </main>
      ) : scherm === "opzet" ? (
        <OpzetOverzicht opzet={opzet} onVerder={() => kies("collegas")} />
      ) : (
        <CollegaBeheer schoolId={lid.schoolId} opzet={opzet} ikId={userId!} ikNaam={lid.naam} onEigenWijziging={herlaad} />
      )}
    </div>
  );
}
