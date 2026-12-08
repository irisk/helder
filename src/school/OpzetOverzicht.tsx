import { Knop } from "../dekkingskaart/ui";
import type { SchoolOpzet } from "./opzet";

/* De opzet van de school in één oogopslag. Aanpassen gaat via OpzetInvullen; alleen de
   coördinator ziet dit scherm. */

function Regel({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 px-4 py-3">
      <div className="w-40 shrink-0 font-semibold">{label}</div>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export function OpzetOverzicht({ opzet, gelukt, onAanpassen, onVerder }: { opzet: SchoolOpzet; gelukt?: string | null; onAanpassen: () => void; onVerder: () => void }) {
  const hoofd = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  return (
    <main className="mx-auto max-w-smal px-6 py-8">
      {gelukt && <p role="status" className="mb-4">{gelukt}</p>}
      <h1 className="text-titel">De opzet van je school</h1>
      <p className="mt-2">Hierop zijn de kaart en de schermen van je collega's gebouwd.</p>
      <div className="mt-5 divide-y divide-line-soft rounded-kaart border border-line bg-surface">
        <Regel label={hoofd(opzet.jaarLabel === "groep" ? "groepen" : "leerjaren")}>{opzet.jaren.join(", ")}</Regel>
        <Regel label="Leergebieden">{opzet.leergebieden.map((l) => l.naam).join(", ")}</Regel>
        <Regel label={hoofd(opzet.kolomLabel === "vakgebied" ? "vakgebieden" : "vakken")}>
          <ul className="space-y-1">
            {opzet.kolommen.map((k) => (
              <li key={k.id}>
                {k.naam}
                {k.methodes.length > 0 && <span className="text-ink-soft">, met {k.methodes.join(", ")}</span>}
              </li>
            ))}
          </ul>
        </Regel>
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <Knop onClick={onVerder}>Naar je collega's</Knop>
        <Knop soort="tweede" onClick={onAanpassen}>Aanpassen</Knop>
      </div>
    </main>
  );
}
