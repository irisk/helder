import { Link } from "react-router-dom";
import { Knop } from "../dekkingskaart/ui";

/* De eerste keer dat een coördinator binnenkomt. Eén keer zeggen wat het is, wie wat ziet en
   waar het staat (ontwerpregel 7 van het toegangsontwerp), daarna niet op elk scherm. */

export function Welkom({ school, ingericht, onVerder }: { school: string; ingericht: boolean; onVerder: () => void }) {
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

      <div className="mt-6"><Knop onClick={onVerder}>{ingericht ? "Bekijk de opzet van je school" : "Richt je school in"}</Knop></div>
    </main>
  );
}

// De eerste keer voor een docent: waar je staat, en bij wie je moet zijn als dat niet klopt.
export function WelkomDocent({ voornaam, plek, coordinatoren, onVerder }: { voornaam: string; plek: string; coordinatoren: string[]; onVerder: () => void }) {
  const wie = coordinatoren.length ? coordinatoren.join(" of ") : "je coördinator";
  return (
    <main className="mx-auto max-w-smal px-6 py-8">
      <h1 className="text-titel">Welkom, {voornaam}</h1>
      <p className="mt-2">{plek ? `Je staat bij ${plek}. Klopt dat?` : "Je staat nog niet bij een vak of groep."} Zo niet, laat het {wie} weten.</p>
      <p className="mt-4">Je ziet zo wat er voor jou al staat. Klopt het, dan zeg je dat met één knop. Doe je meer, dan vul je dat aan. Alleen je collega's van deze school en Iris, die Helder maakt, zien wat je invult.</p>
      <div className="mt-6"><Knop onClick={onVerder}>Verder</Knop></div>
    </main>
  );
}
