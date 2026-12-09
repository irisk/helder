import { useState } from "react";
import { useSchool } from "./SchoolContext";
import type { Docent, Nagelopen } from "./types";
import { Datum, Knop } from "./ui";

/* Wie er bij de school staat en hoe hun deel ervoor staat. Per persoon: waar (een vak, of in
   het PO een groep), de laatste wijziging en de bevestiging. Dat "waar" bepaalt de pagina die
   dit scherm toont, zodat VO en PO hetzelfde scherm gebruiken. */
export function Collegas({ stand, onOpen, onTerug }: {
  stand: (p: Docent) => { waar: string; laatst: string | null; bevestigd?: Nagelopen };
  onOpen: (p: Docent) => void;
  onTerug: () => void;
}) {
  const { school } = useSchool();
  const [gevraagd, setGevraagd] = useState<string[]>([]);
  return (
    <main className="mx-auto max-w-smal px-6 py-6">
      <h1 className="text-titel">Collega's</h1>
      <div className="mt-4 divide-y divide-line-soft rounded-kaart border border-line bg-surface">
        {school.docenten.map((p) => {
          const sleutel = `${p.naam}-${p.kolom}-${p.jaren ?? ""}`;
          const { waar, laatst: lb, bevestigd: n } = stand(p);
          // De laatste van de twee, met het woord erbij.
          const isBevestigd = !!n && (!lb || n.op >= lb);
          const datum = isBevestigd ? n!.op : lb;
          return (
            <div key={sleutel} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
              {/* Zelfde opbouw als een lijstregel: titel, details eronder, acties rechts */}
              <div className="min-w-0 flex-1 basis-[240px]">
                <div className="font-semibold">{p.naam}</div>
                <div className="flex flex-wrap items-center gap-x-2 text-klein text-ink-soft">
                  <span>{waar}</span>
                  <Datum iso={datum} woord={isBevestigd ? "Bevestigd" : "Bijgewerkt"} leeg="Nog niets ingevuld" />
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Knop soort="stil" onClick={() => onOpen(p)}>Bekijk hun scherm</Knop>
                {gevraagd.includes(sleutel)
                  ? <span className="px-[18px] text-ink-soft">Gevraagd</span>
                  : <Knop soort="tweede" onClick={() => setGevraagd((l) => [...l, sleutel])}>Vraag na</Knop>}
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-4"><Knop soort="stil" onClick={onTerug}>Terug naar de kaart</Knop></div>
    </main>
  );
}
