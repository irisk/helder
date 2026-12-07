import { Link } from "react-router-dom";
import { Knop } from "../dekkingskaart/ui";

/* De eerste keer dat een coördinator binnenkomt. Eén keer zeggen wat het is, wie wat ziet en
   waar het staat (ontwerpregel 7 van het toegangsontwerp), daarna niet op elk scherm. */

export function Welkom({ school, onVerder }: { school: string; onVerder: () => void }) {
  return (
    <main className="mx-auto max-w-smal px-6 py-8">
      <h1 className="text-titel">Welkom bij Helder</h1>
      <p className="mt-2">Je bent coördinator van {school}. Hier zet je samen met je collega's op een rij wat jullie school doet aan de kerndoelen.</p>

      <div className="mt-6 space-y-5">
        <section>
          <h2 className="text-kop">Wat Helder doet</h2>
          <p className="mt-1">Het laat zien wat er in jullie lessen en methodes al gebeurt, en wie dat heeft opgegeven. Collega's vullen hun eigen vak of groep aan.</p>
          <p className="mt-1">Helder geeft geen oordeel en geen score. Of het genoeg is, bepalen jullie. <Link to="/lagen" className="text-action hover:text-action-deep">Meer over wat het wel en niet doet</Link></p>
        </section>
        <section>
          <h2 className="text-kop">Wie wat ziet</h2>
          <p className="mt-1">Alleen de collega's die jij toevoegt, en Iris, die Helder maakt. Andere scholen zien niets van jullie.</p>
        </section>
        <section>
          <h2 className="text-kop">Waar het staat</h2>
          <p className="mt-1">Opgeslagen in Frankfurt, bij Supabase, een Amerikaans bedrijf. Geen leerlinggegevens.</p>
        </section>
        <section>
          <h2 className="text-kop">Het is een prototype</h2>
          <p className="mt-1">Dingen veranderen nog. Loop je ergens tegenaan, laat het Iris weten.</p>
        </section>
      </div>

      <div className="mt-6"><Knop onClick={onVerder}>Bekijk de opzet van je school</Knop></div>
    </main>
  );
}
