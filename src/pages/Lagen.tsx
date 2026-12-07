import { Link } from "react-router-dom";
import { knopKlas, Voettekst } from "../dekkingskaart/ui";

const CONTACT_EMAIL = "helder@irisvandekieft.com";
const MAILTO = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Helder · de lagen")}`;

/* Hoe het onderwijs rond de kerndoelen in elkaar zit, zoals Iris het tot nu toe begrijpt.
   Bedoeld om aan docenten te laten zien en te laten corrigeren, niet als vaststaand beeld.
   Geen namen van mensen of scholen uit gesprekken, en geen oordeel over producten:
   voorbeelden zijn algemeen of breed bekend. */

type Laag = { naam: string; wat: string; voorbeelden: string[]; soort?: "helder" | "open"; tag?: string };

const LAGEN: Laag[] = [
  {
    naam: "Regels van buitenaf",
    wat: "De kerndoelen zeggen wát leerlingen moeten leren. De inspectie wil zien dat een school ze aanbiedt. Een bestuur kan daar eigen afspraken bovenop leggen.",
    voorbeelden: ["Kerndoelen van de SLO", "Inspectie", "Bestuur"],
  },
  {
    naam: "Overzicht van de school",
    wat: "Welke doelen aan bod komen, in welk vak of welke groep, in welk jaar, en waar het vandaan komt. Meestal bijgehouden door een coördinator of werkgroep. Vaak met de hand.",
    voorbeelden: ["Helder", "Excel-sheet", "Een eigen overzicht"],
    soort: "helder",
    tag: "Hier zit Helder",
  },
  {
    naam: "Planning",
    wat: "De leerlijn over de jaren heen, de planning per periode, de week. Welke doelen komen deze periode aan bod, en in welke klassen?",
    voorbeelden: ["Leerlijn", "Periodeplanning", "Planning uit de methode"],
    soort: "open",
    tag: "Grens nog open",
  },
  {
    naam: "Lessen",
    wat: "Een methode, losse lessen, of wat docenten zelf maken of uit eerdere jaren meenemen. Soms verweven met andere vakken, soms een apart vak.",
    voorbeelden: ["Methode", "Losse lessen", "Zelfgemaakt materiaal"],
  },
  {
    naam: "Uitvoering",
    wat: "Inloggen, het werk doen, toetsen en resultaten. Hier zijn de leerlingen. Helder komt hier niet.",
    voorbeelden: ["Basispoort", "Magister", "Somtoday", "Papier"],
  },
  {
    naam: "Mensen",
    wat: "In het po één leerkracht voor alle vakken. In het vo vakdocenten die in hun eigen vak blijven. Daaromheen coaches, een coördinator en een directie die beslist.",
    voorbeelden: ["Leerkracht", "Vakdocent", "Coördinator of ICT-coach", "Directie"],
  },
];

function LaagKaart({ laag }: { laag: Laag }) {
  const rand = laag.soort === "helder" ? "border-2 border-action bg-action-soft" : laag.soort === "open" ? "border border-dashed border-action bg-surface" : "border border-line bg-surface";
  return (
    <li className={`rounded-kaart p-4 ${rand}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 className="font-bold">{laag.naam}</h3>
        {laag.tag && <span className="text-klein font-semibold text-action">{laag.tag}</span>}
      </div>
      <p className="mt-1">{laag.wat}</p>
      <ul className="mt-2.5 flex flex-wrap gap-1.5" aria-label="Voorbeelden">
        {laag.voorbeelden.map((v) => (
          <li key={v} className={`rounded-full border px-2.5 py-0.5 text-klein ${v === "Helder" ? "border-action bg-action font-semibold text-surface" : "border-line-strong bg-surface text-ink"}`}>{v}</li>
        ))}
      </ul>
    </li>
  );
}

export function Lagen() {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-smal flex-wrap items-center justify-between gap-3 px-6 py-5">
        <Link to="/" className="text-kop text-action">Helder</Link>
        <a href={MAILTO} className={knopKlas("tweede")}>Klopt dit?</a>
      </header>
      <main className="mx-auto max-w-smal px-6 pb-12">
        <h1 className="text-titel">Hoe een school de kerndoelen organiseert</h1>
        <p className="mt-3">
          Zo begrijp ik het tot nu toe, uit gesprekken met docenten, coördinatoren en ICT-coaches. Het is een eerste versie en ik weet zeker dat het niet overal klopt. Daarom deel ik het: zie je iets dat bij jullie anders gaat, laat het me weten.
        </p>

        <section className="mt-8">
          <h2 className="text-kop">Zes lagen</h2>
          <p className="mt-1 text-ink-soft">Van boven naar beneden: van de regels die een school krijgt tot de mensen die lesgeven. De doelen komen van boven, wat er gebeurt komt van onder.</p>
          <ol className="mt-4 space-y-2.5">
            {LAGEN.map((l) => <LaagKaart key={l.naam} laag={l} />)}
          </ol>
        </section>

        <section className="mt-10 border-t border-line pt-8">
          <h2 className="text-kop">Waar Helder past</h2>
          <p className="mt-3">
            Helder is het overzicht van de school. Wat eronder gebeurt komt erin: wat de methode behandelt, wat docenten zelf doen, het overzicht dat jullie al hebben. En het geeft iets naar boven: laten zien wat de school aanbiedt, aan de inspectie of het bestuur.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-kaart border border-line bg-surface p-4">
              <h3 className="font-bold">Helder doet wel</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>Per kerndoel laten zien wat de school doet, per vak en leerjaar.</li>
                <li>Erbij zeggen waar het vandaan komt: de methode of een docent.</li>
                <li>Collega's het samen laten bijhouden.</li>
              </ul>
            </div>
            <div className="rounded-kaart border border-line bg-surface p-4">
              <h3 className="font-bold">Helder doet niet</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>Lessen maken.</li>
                <li>Iets met leerlingen: geen accounts, toetsen of cijfers.</li>
                <li>Docenten beoordelen of zeggen dat een doel "gedekt" is.</li>
              </ul>
            </div>
          </div>
          <p className="mt-4">
            De grens met planning is nog open. Sommige scholen willen vooruit plannen vanuit de doelen, andere willen vooral terugkijken op wat er gebeurd is. Ik weet nog niet waar Helder daar moet stoppen.
          </p>
        </section>

        <section className="mt-10">
          <div className="rounded-kaart border border-line bg-surface p-6">
            <h2 className="text-kop">Klopt dit bij jullie?</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5">
              <li>Mist er een laag, of zitten er twee in één?</li>
              <li>Wie houdt bij jullie het overzicht bij, en waarin?</li>
              <li>Kijken jullie vooral vooruit (planning) of terug (wat is er gegeven)?</li>
              <li>Welke tools gebruiken jullie op welke laag?</li>
            </ul>
            <a href={MAILTO} className={`mt-5 ${knopKlas("hoofd")}`}>Mail me je reactie</a>
          </div>
        </section>
      </main>
      <Voettekst />
    </div>
  );
}
