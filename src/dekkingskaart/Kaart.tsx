import { Fragment, useEffect, useState } from "react";
import { LeergebiedKeuze } from "./LeergebiedKeuze";
import { useSchool } from "./SchoolContext";
import { watGeleden } from "./tijd";
import type { Activiteit, ActiviteitVelden, Nagelopen, Onderdeel } from "./types";
import { Boek, Code, Datum, herkomst, Keuze, Merk, Persoon } from "./ui";
import { VakPaneel } from "./VakPaneel";

const KOLOM_BREEDTE = 112;
const LABEL_BREEDTE = 320;

function Cel({ regels, schaduw, label, onKlik, onHover, onWeg }: {
  regels: Activiteit[]; schaduw: boolean; label: string;
  onKlik: () => void; onHover: (e: { currentTarget: HTMLElement }) => void; onWeg: () => void;
}) {
  const methode = regels.some((a) => a.bron === "methode");
  const docent = regels.some((a) => a.bron === "docent");
  return (
    <button onClick={onKlik} onMouseEnter={onHover} onMouseLeave={onWeg} onFocus={onHover} onBlur={onWeg} aria-label={label}
      className={`flex min-h-11 items-center justify-center gap-1 transition hover:bg-action-soft ${schaduw ? "bg-shade" : ""}`}>
      {regels.length > 0 && <Merk methode={methode} docent={docent} />}
      {regels.length > 1 && <span className="text-klein tabular-nums text-ink-soft">{regels.length}</span>}
    </button>
  );
}

export function Kaart({ alles, laatstBijgewerkt, nagelopen, nagelopenJaar, naam, naamVast, naVerwijderen, voegToe, bewerk, verwijder }: {
  alles: Activiteit[];
  laatstBijgewerkt: (kolom: string) => string | null;
  nagelopen: Record<string, Nagelopen>; // per kolom (VO: per vak)
  // PO: bevestigd per groep, niet per kolom. Met een groep gekozen geldt die bevestiging voor de hele
  // kaart; bij "Alle" is er geen schaduw en zegt een regel boven de kaart welke groepen bevestigd zijn.
  // Tijdelijk: het raster met verwisselbare assen zet groepen straks in de kolommen.
  nagelopenJaar?: Record<number, Nagelopen>;
  naam: string;
  naamVast?: boolean;
  naVerwijderen?: string;
  voegToe: (kolom: string, v: ActiviteitVelden) => void;
  bewerk: (id: string, v: ActiviteitVelden) => void;
  verwijder: (id: string) => void;
}) {
  const { school, leergebied, titelVan, kolomVan, welkJaar, elkJaar, jaarTekst } = useSchool();
  const [openKolom, setOpenKolom] = useState<string | null>(null);
  const [viaCode, setViaCode] = useState<string | null>(null);
  const [jaar, setJaar] = useState(0); // 0 = alle
  const [open, setOpen] = useState<string[]>([]);
  // De volledige SLO-zin bij een kerndoel, onderdeel of subdoel in de linkerkolom (Iris, 9 dec):
  // de namen op de kaart zijn kort, de hover laat de hele tekst zien.
  const [uitleg, setUitleg] = useState<{ kop: string; code?: string; tekst: string; x: number; y: number } | null>(null);
  const metUitleg = (kop: string, tekst: string | undefined, code?: string) => tekst ? {
    onMouseEnter: (e: React.MouseEvent<HTMLElement>) => { const r = e.currentTarget.getBoundingClientRect(); setUitleg({ kop, code, tekst, x: r.left + 16, y: r.bottom }); },
    onFocus: (e: React.FocusEvent<HTMLElement>) => { const r = e.currentTarget.getBoundingClientRect(); setUitleg({ kop, code, tekst, x: r.left + 16, y: r.bottom }); },
    onMouseLeave: () => setUitleg(null), onBlur: () => setUitleg(null),
  } : {};
  const [hover, setHover] = useState<{ code: string; kolom: string; regels: Activiteit[]; x: number; y: number } | null>(null);
  // Bij wisselen van leergebied verdwijnt de cel onder de muis zonder mouseleave: ruim de hoverkaart op.
  useEffect(() => setHover(null), [leergebied.id]);

  // Een record zonder bekend jaar blijft bij elk filter staan; de voetnoot zegt dat erbij.
  const inJaar = (a: Activiteit) => jaar === 0 || a.jaar === null || a.jaar === jaar;
  // "Doen we niet" blijft in het vakpaneel staan, maar telt niet op de kaart.
  const zichtbaar = alles.filter((a) => inJaar(a) && a.antwoord?.waarde !== "nee");
  const rijen = { gridTemplateColumns: `minmax(${LABEL_BREEDTE}px,1fr) repeat(${school.kolommen.length}, minmax(${KOLOM_BREEDTE}px, 1fr))` };
  const onbekendJaar = jaar > 0 && zichtbaar.some((a) => a.jaar === null);
  const perGroep = !!nagelopenJaar;
  const schaduwAan = !perGroep || jaar > 0;
  const bevestiging = (kolom: string): Nagelopen | undefined => (perGroep ? (jaar ? nagelopenJaar[jaar] : undefined) : nagelopen[kolom]);
  const bevestigdeGroepen = perGroep ? school.jaren.filter((j) => nagelopenJaar[j]) : [];

  const toonHover = (e: { currentTarget: HTMLElement }, code: string, kolom: string, regels: Activiteit[]) => {
    if (!regels.length) return;
    const r = e.currentTarget.getBoundingClientRect();
    setHover({ code, kolom, regels, x: r.left + r.width / 2, y: r.bottom });
  };
  const celProps = (o: Onderdeel, k: { id: string; naam: string }, regels: Activiteit[], wat: string) => ({
    regels, schaduw: schaduwAan && !bevestiging(k.id),
    label: regels.length ? `${k.naam}, ${wat}: ${regels.length === 1 ? "1 les" : `${regels.length} lessen`}`
      : `${k.naam}, ${wat}: ${!schaduwAan ? "niets" : bevestiging(k.id) ? "bevestigd, hier niets" : "nog niet bevestigd"}`,
    onKlik: () => { setViaCode(o.code); setOpenKolom(k.id); },
    onHover: (e: { currentTarget: HTMLElement }) => toonHover(e, o.code, k.id, regels),
    onWeg: () => setHover(null),
  });

  return (
    <main className="mx-auto max-w-breed px-6 py-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-titel">Kerndoelen per {school.kolomLabel}</h1>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
        <LeergebiedKeuze />
        <div className="flex flex-wrap items-center gap-2">
          <span className="capitalize text-ink-soft">{school.jaarLabel}</span>
          {[0, ...school.jaren].map((j) => <Keuze key={j} aan={jaar === j} onClick={() => setJaar(j)}>{j === 0 ? "Alle" : j}</Keuze>)}
        </div>
        </div>
      </div>

      {perGroep && jaar === 0 && (
        <p className="mb-3 text-ink-soft">
          {bevestigdeGroepen.length
            ? <>Bevestigd: {bevestigdeGroepen.map((j) => `${jaarTekst(j)} door ${nagelopenJaar![j].door}, ${watGeleden(nagelopenJaar![j].op)}`).join("; ")}. </>
            : "Nog geen " + school.jaarLabel + " bevestigd. "}
          Kies een {school.jaarLabel} om te zien wat nog niet bevestigd is.
        </p>
      )}
      <div className="overflow-x-auto rounded-kaart border border-line bg-surface">
        <div style={{ minWidth: LABEL_BREEDTE + school.kolommen.length * KOLOM_BREEDTE }}>
          <div className="grid items-stretch border-b border-line-strong" style={rijen}>
            <div className="sticky left-0 z-10 flex items-end bg-surface px-4 py-3 font-semibold">Onderdeel</div>
            {school.kolommen.map((k) => {
              const n = bevestiging(k.id); const lb = laatstBijgewerkt(k.id);
              const stand = !schaduwAan ? "" : n ? ` Bevestigd door ${n.door}, ${watGeleden(n.op)}.` : " Nog niet bevestigd.";
              const uitleg = `${k.naam}.${stand}${lb ? ` Laatst bijgewerkt ${watGeleden(lb)}.` : ""}`;
              return (
                <button key={k.id} onClick={() => setOpenKolom(k.id)} title={uitleg} aria-label={uitleg}
                  className={`px-1.5 py-2.5 text-center transition hover:bg-action-soft ${schaduwAan && !n ? "bg-shade" : ""}`}>
                  <span className="block font-semibold leading-tight">{k.naam}</span>
                  {schaduwAan && <span className="mt-0.5 block"><Datum iso={n?.op ?? null} /></span>}
                </button>
              );
            })}
          </div>

          {leergebied.kerndoelen.map((kd) => (
            <Fragment key={kd.nummer}>
              <div className="border-b border-line bg-ground">
                <div className="sticky left-0 inline-flex items-baseline gap-2.5 px-4 py-2.5" {...metUitleg(`Kerndoel ${kd.nummer}`, kd.volledig)}>
                  <span className="font-bold">{kd.naam}</span>
                  <span className="text-klein text-ink-soft">Kerndoel {kd.nummer}</span>
                  {kd.volledig && <span className="sr-only">{kd.volledig}</span>}
                </div>
              </div>
              {kd.onderdelen.map((o) => {
                const isOpen = open.includes(o.code);
                const kanOpen = !!o.subdoelen?.length;
                const hier = zichtbaar.filter((a) => a.codes.includes(o.code));
                const zonderSubdoel = hier.filter((a) => !a.subdoelen?.some((s) => s.startsWith(`${o.code}.`)));
                return (
                  <Fragment key={o.code}>
                    <div className="grid border-b border-line-soft" style={rijen}>
                      <div className="sticky left-0 z-10 flex bg-surface">
                        {kanOpen ? (
                          <button onClick={() => setOpen(isOpen ? open.filter((c) => c !== o.code) : [...open, o.code])} aria-expanded={isOpen} {...metUitleg(o.titel, o.volledig, o.code)}
                            className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left transition hover:text-action">
                            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" className={`shrink-0 text-ink-soft transition ${isOpen ? "rotate-90" : ""}`}><path d="M4 2 L8 6 L4 10" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
                            <Code code={o.code} /><span>{o.titel}</span>{o.volledig && <span className="sr-only">. {o.volledig}</span>}
                          </button>
                        ) : (
                          <div className="flex items-center gap-2.5 px-4 py-2.5" {...metUitleg(o.titel, o.volledig, o.code)}><Code code={o.code} /><span>{o.titel}</span>{o.volledig && <span className="sr-only">. {o.volledig}</span>}</div>
                        )}
                      </div>
                      {school.kolommen.map((k) => (
                        <Cel key={k.id} {...celProps(o, k, hier.filter((a) => a.kolom === k.id), o.titel)} />
                      ))}
                    </div>
                    {isOpen && o.subdoelen!.map((s) => (
                      <div key={s.code} className="grid border-b border-line-soft" style={rijen}>
                        <div {...metUitleg(s.titel, s.volledig ? `Het gaat hierbij om: ${s.volledig}.` : undefined)} className="sticky left-0 z-10 flex items-center bg-surface py-2 pl-[52px] pr-4 text-legenda text-ink-soft">{s.titel}{s.volledig && <span className="sr-only">. {s.volledig}</span>}</div>
                        {school.kolommen.map((k) => (
                          <Cel key={k.id} {...celProps(o, k, hier.filter((a) => a.kolom === k.id && a.subdoelen?.includes(s.code)), s.titel)} />
                        ))}
                      </div>
                    ))}
                    {isOpen && zonderSubdoel.length > 0 && (
                      <div className="grid border-b border-line-soft" style={rijen}>
                        <div className="sticky left-0 z-10 flex items-center bg-surface py-2 pl-[52px] pr-4 text-legenda text-ink-soft">Geen subdoel aangegeven</div>
                        {school.kolommen.map((k) => (
                          <Cel key={k.id} {...celProps(o, k, zonderSubdoel.filter((a) => a.kolom === k.id), "geen subdoel aangegeven")} />
                        ))}
                      </div>
                    )}
                  </Fragment>
                );
              })}
            </Fragment>
          ))}
        </div>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center gap-x-6 gap-y-2 text-legenda text-ink-soft">
        <span className="inline-flex items-center gap-2"><Boek /> Uit de methode</span>
        <span className="inline-flex items-center gap-2"><Persoon /> Van een docent</span>
        <span className="inline-flex items-center gap-2"><span className="text-klein tabular-nums">3</span> Aantal lessen en projecten</span>
        {schaduwAan && <>
          <span className="inline-flex items-center gap-2"><span className="inline-block h-3.5 w-3.5 border border-line bg-shade" /> Nog niet bevestigd door een {perGroep ? "leerkracht" : "docent"}</span>
          <span className="inline-flex items-center gap-2"><span className="inline-block h-3.5 w-3.5 border border-line bg-surface" /> Leeg en bevestigd: hier gebeurt niets</span>
        </>}
      </div>
      {onbekendJaar && (
        <p className="mt-2 max-w-regel text-legenda text-ink-soft">
          Van sommige methode-onderdelen is niet bekend in {welkJaar} ze vallen. Die blijven daarom bij {elkJaar} staan.
        </p>
      )}

      {uitleg && (
        <div role="tooltip" className="pointer-events-none fixed z-40 w-[320px] rounded-kaartje border border-line bg-surface p-3 shadow-m"
             style={{ left: Math.min(uitleg.x, window.innerWidth - 336), top: uitleg.y + 4 }}>
          <div className="flex items-baseline gap-2">
            {uitleg.code && <Code code={uitleg.code} />}
            <span className="font-semibold">{uitleg.kop}</span>
          </div>
          <p className="mt-1.5 leading-snug">{uitleg.tekst}</p>
        </div>
      )}

      {hover && (
        <div className="pointer-events-none fixed z-40 w-[320px] -translate-x-1/2 rounded-kaartje border border-line bg-surface p-3 shadow-m"
             style={{ left: Math.min(Math.max(hover.x, 170), window.innerWidth - 170), top: hover.y + 6 }}>
          <div className="flex items-baseline gap-2 border-b border-line-soft pb-2">
            <Code code={hover.code} />
            <span className="font-semibold">{titelVan(hover.code)}</span>
            <span className="ml-auto text-klein text-ink-soft">{kolomVan(hover.kolom).naam}</span>
          </div>
          {hover.regels.map((a) => (
            <div key={a.id} className="mt-2 flex items-start gap-2">
              <span className="mt-0.5 shrink-0"><Merk methode={a.bron === "methode"} docent={a.bron === "docent"} /></span>
              <div>
                <div className="leading-snug">{a.titel}</div>
                <div className="text-klein text-ink-soft">{herkomst(a)}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {openKolom && (
        <VakPaneel kolom={kolomVan(openKolom)} regels={alles.filter((a) => a.kolom === openKolom)} laatst={laatstBijgewerkt(openKolom)} bevestigd={bevestiging(openKolom)} viaCode={viaCode} naam={naam} naamVast={naamVast} naVerwijderen={naVerwijderen}
                   onSluit={() => { setOpenKolom(null); setViaCode(null); }} setViaCode={setViaCode}
                   voegToe={voegToe} bewerk={bewerk} verwijder={verwijder} />
      )}
    </main>
  );
}
