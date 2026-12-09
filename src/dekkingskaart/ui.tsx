import type { ChangeEvent, ReactNode } from "react";
import { Link } from "react-router-dom";
import { useSchool } from "./SchoolContext";
import { versheid, watGeleden } from "./tijd";
import type { Activiteit, Status } from "./types";

/* De gedeelde bouwstenen van het design system. Knoppen hier zijn type="button": in een
   formulier verstuurt alleen de knop die daar expliciet type="submit" heeft.
   Schermen stellen hieruit samen, zodat ze niet uit elkaar kunnen lopen. */

/* ---------- merken: bron en status, op vorm ---------- */

const icoon = { width: 17, height: 17, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", role: "img" } as const;

export const Boek = () => (
  <svg {...icoon} aria-label="Uit de methode" className="shrink-0 text-present">
    <path d="M12 7v14" />
    <path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" />
  </svg>
);

export const Persoon = () => (
  <svg {...icoon} aria-label="Van een docent" className="shrink-0 text-present">
    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

export function Merk({ methode, docent }: { methode: boolean; docent: boolean }) {
  if (!methode && !docent) return null;
  return (
    <span className="inline-flex items-center gap-1">
      {methode && <Boek />}
      {docent && <Persoon />}
    </span>
  );
}

export function StatusTeken({ status }: { status: Status }) {
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap text-klein text-ink-soft">
      {status === "gegeven" ? (
        <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true"><path d="M2 7 L5 10 L11 3" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
      ) : (
        <span className="h-[11px] w-[11px] rounded-full border-[1.5px] border-ink-soft" />
      )}
      {status}
    </span>
  );
}

/* ---------- knoppen en keuzes ---------- */

type KnopSoort = "hoofd" | "tweede" | "stil";

export const knopKlas = (soort: KnopSoort = "hoofd") => {
  const stijl = soort === "hoofd" ? "rounded-full bg-action px-[18px] text-surface hover:bg-action-deep"
    : soort === "tweede" ? "rounded-full border border-line-strong bg-surface px-[18px] text-ink hover:border-field"
    : "px-2 text-action hover:text-action-deep";
  return `inline-flex h-10 items-center font-semibold transition ${stijl}`;
};

export function Knop({ children, onClick, soort = "hoofd" }: { children: ReactNode; onClick: () => void; soort?: KnopSoort }) {
  return <button type="button" onClick={onClick} className={knopKlas(soort)}>{children}</button>;
}

// Eén geselecteerde stand voor filters, chips en antwoorden.
// "Aan" heeft altijd een vinkje (Iris, 8 dec): de lila vulling alleen zegt niet welke gekozen is,
// ook niet met een witte ernaast. Kleur is dan ook niet het enige verschil.
export function Keuze({ children, aan, onClick, label, titel }: { children: ReactNode; aan: boolean; onClick: () => void; label?: string; titel?: string }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={aan} aria-label={label} title={titel}
      className={`min-h-9 rounded-full border px-3.5 py-1 text-left transition ${aan ? "border-transparent bg-action-soft font-bold text-action" : "border-line-strong bg-surface text-ink hover:border-field"}`}>
      {aan && (
        <svg aria-hidden="true" viewBox="0 0 16 16" className="-ml-0.5 mr-1.5 inline-block h-3.5 w-3.5 align-[-2px]" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 8.5l3.2 3L13 4.5" />
        </svg>
      )}
      {children}
    </button>
  );
}

// Een tab in een bovenbalk: de map (Kaart, Leerlijn, ...) en de schoolschermen (Welkom, Opzet, Collega's).
export function TabKnop({ children, aan, onClick }: { children: ReactNode; aan: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-current={aan ? "page" : undefined}
      className={`rounded-full px-3.5 py-1.5 transition ${aan ? "bg-action-soft font-bold text-action" : "text-ink hover:text-action"}`}>
      {children}
    </button>
  );
}

// Eerst zeggen wat er gebeurt, dan pas doen. Voor alles wat iets weghaalt: een les, een collega,
// een uitnodiging. Staat onder de regel waar de knop stond, niet in een pop-up.
export function BevestigWeg({ tekst, ja, onJa, onNee }: { tekst: ReactNode; ja: string; onJa: () => void; onNee: () => void }) {
  return (
    <div role="group" aria-label={ja} className="mt-3 space-y-3">
      <p>{tekst}</p>
      <div className="flex flex-wrap gap-2">
        <Knop onClick={onJa}>{ja}</Knop>
        <Knop soort="stil" onClick={onNee}>Annuleren</Knop>
      </div>
    </div>
  );
}

/* ---------- formulier ---------- */

const veldKlas = "h-10 w-full rounded-veld border border-field bg-surface px-3 font-normal text-ink placeholder:text-ink-soft";

// `soort`, `autoComplete` en `inputMode` laten de browser en het toetsenbord meehelpen (mail, code).
export function Veld({ label, value, onChange, placeholder, list, soort = "text", autoComplete, inputMode, autoFocus }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; list?: string; soort?: "text" | "email"; autoComplete?: string; inputMode?: "text" | "email" | "numeric"; autoFocus?: boolean }) {
  return (
    <label className="block font-semibold">
      {label}
      <input type={soort} value={value} list={list} placeholder={placeholder} autoComplete={autoComplete} inputMode={inputMode} autoFocus={autoFocus} onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)} className={`mt-1.5 ${veldKlas}`} />
    </label>
  );
}

export function Keuzelijst({ label, verborgenLabel, value, onChange, opties }: { label: string; verborgenLabel?: boolean; value: string; onChange: (v: string) => void; opties: { waarde: string; tekst: string }[] }) {
  return (
    <label className="block font-semibold">
      <span className={verborgenLabel ? "sr-only" : ""}>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={`${verborgenLabel ? "" : "mt-1.5"} ${veldKlas}`}>
        {opties.map((o) => <option key={o.waarde} value={o.waarde}>{o.tekst}</option>)}
      </select>
    </label>
  );
}

/* Een stille keuzelijst voor wat de hele pagina bepaalt (het leergebied). Zelfde opbouw als
   "Leerjaar  Alle 1 2 3": een grijs label, dan de keuze in indigo. Geen wit vak, want het is
   geen formulierveld. Een gewone <select>, dus toetsenbord en schermlezer werken vanzelf. */
export function StilleKeuze({ label, value, onChange, opties }: { label: string; value: string; onChange: (v: string) => void; opties: { waarde: string; tekst: string }[] }) {
  return (
    <label className="inline-flex items-center gap-2">
      <span className="text-ink-soft">{label}</span>
      <span className="relative inline-flex items-center">
        <select value={value} onChange={(e) => onChange(e.target.value)}
          className="min-h-9 cursor-pointer appearance-none rounded-full bg-transparent [field-sizing:content] py-1 pl-3.5 pr-8 font-bold text-action transition hover:bg-action-soft">
          {opties.map((o) => <option key={o.waarde} value={o.waarde}>{o.tekst}</option>)}
        </select>
        <svg aria-hidden viewBox="0 0 16 16" className="pointer-events-none absolute right-3 h-3.5 w-3.5 text-action" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 6l4 4 4-4" /></svg>
      </span>
    </label>
  );
}

/* ---------- tekst en datum ---------- */

export function Code({ code }: { code: string }) {
  return <span className="text-klein tabular-nums text-ink-soft">{code}</span>;
}

// Een datum met het woord erbij. Oude datums krijgen een gele stip, nooit gele tekst.
export function Datum({ iso, woord, leeg = "Nog niet" }: { iso: string | null; woord?: string; leeg?: string }) {
  if (!iso) return <span className="text-klein text-ink-soft">{leeg}</span>;
  const oud = versheid(iso) === "verouderd";
  const tekst = watGeleden(iso);
  return (
    <span className={`inline-flex items-center gap-1.5 text-klein ${oud ? "text-ink" : "text-ink-soft"}`}>
      {oud && <span className="h-[9px] w-[9px] shrink-0 rounded-full bg-old" />}
      {woord ? `${woord} ${tekst}` : tekst.charAt(0).toUpperCase() + tekst.slice(1)}
    </span>
  );
}

// Van wie een record komt: bij een methode de bron, bij een docent naam en datum.
export const herkomst = (a: Activiteit) => {
  if (a.bron === "docent") return `${a.door}, ${watGeleden(a.op)}`;
  const bron = `Bron: ${a.bronNotitie ?? "onbekend"}`;
  if (!a.antwoord) return bron;
  return `${bron}. ${a.antwoord.waarde === "ja" ? "Bevestigd" : "Doen we niet"} door ${a.antwoord.door}`;
};

/* ---------- lijstregel en leerlijnkaart ---------- */

export function LijstRegel({ a, details, acties, children }: { a: Activiteit; details: string; acties?: ReactNode; children?: ReactNode }) {
  return (
    <div className="px-4 py-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <Merk methode={a.bron === "methode"} docent={a.bron === "docent"} />
        <div className="min-w-0 flex-1 basis-[240px]">
          <div className={a.antwoord?.waarde === "nee" ? "text-ink-soft line-through" : ""}>{a.titel}</div>
          <div className="text-klein text-ink-soft">{details}</div>
        </div>
        {acties && <div className="flex shrink-0 flex-wrap items-center gap-2">{acties}</div>}
      </div>
      {children}
    </div>
  );
}

export function LesKaart({ a, onKlik }: { a: Activiteit; onKlik?: () => void }) {
  const { kolomVan } = useSchool();
  const kolom = kolomVan(a.kolom);
  const Tag = onKlik ? "button" : "div";
  return (
    <Tag onClick={onKlik} className={`flex w-full overflow-hidden rounded-kaartje border border-line-strong bg-surface text-left ${onKlik ? "transition hover:border-action" : ""}`}>
      <span title={kolom.naam} className="flex w-[52px] shrink-0 items-center justify-center bg-shade text-klein font-semibold">{kolom.afk}</span>
      <span className="block min-w-0 flex-1 px-3 py-2.5">
        <span className="block">{a.titel}</span>
        <span className="mt-1.5 flex items-center gap-2">
          <Merk methode={a.bron === "methode"} docent={a.bron === "docent"} />
          {a.status && <span className="ml-auto"><StatusTeken status={a.status} /></span>}
        </span>
      </span>
    </Tag>
  );
}

/* ---------- voettekst van de leespagina's ---------- */

const CONTACT_EMAIL = "helder@irisvandekieft.com";

export function Voettekst() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-smal flex-wrap items-center justify-between gap-3 px-6 py-6 text-klein text-ink-soft">
        <div><span className="font-semibold text-ink">Helder</span>, een initiatief van Iris van de Kieft</div>
        <div className="flex flex-wrap items-center gap-4">
          <Link to="/dekkingskaart/voorbeeldcollege" className="text-action hover:text-action-deep">Dekkingskaart</Link>
          <Link to="/privacy" className="text-action hover:text-action-deep">Privacy</Link>
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-action hover:text-action-deep">{CONTACT_EMAIL}</a>
        </div>
      </div>
    </footer>
  );
}

// Eén laadscherm, zodat het overal even breed is als de pagina die eraan komt.
export function Laden({ breed = false }: { breed?: boolean }) {
  return <main className={`mx-auto ${breed ? "max-w-breed" : "max-w-smal"} px-6 py-8 text-ink-soft`}>Even laden…</main>;
}
