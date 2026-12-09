import { BURGERSCHAP_PO_LG, BURGERSCHAP_VO_LG, DG_PO, DG_VO } from "../dekkingskaart/kerndoelen";
import type { Docent, Kolom, Leergebied, MethodeKoppeling, SchoolConfig } from "../dekkingskaart/types";

/* De opzet van een echte school, zoals die in `scholen.config` staat (in Supabase, niet in deze repo).
   Alleen wat per school verschilt. De kerndoelen zelf zijn landelijk en openbaar: die staan in de
   code, en de opzet verwijst ernaar met een sector en de ids van de leergebieden.

   Voorbeeld:
   { "sector": "vo", "jaarLabel": "leerjaar", "jaren": [1,2,3], "kolomLabel": "vak",
     "leergebieden": ["dg"],
     "kolommen": [{ "id": "ned", "naam": "Nederlands", "afk": "NED", "methodes": ["..."] }] } */

export type SchoolOpzet = {
  sector: "po" | "vo";
  jaarLabel: "leerjaar" | "groep";
  jaren: number[];
  kolomLabel: string;
  leergebieden: Leergebied[];
  kolommen: Kolom[];
  // Optioneel: wat een methode volgens een bron raakt. Alleen als de school of Iris die lijst heeft;
  // geen uitgever publiceert dit. Zonder lijst toont "Mijn vak" alleen eigen lessen.
  methodeDekking: Record<string, MethodeKoppeling[]>;
};

function leesDekking(x: unknown): Record<string, MethodeKoppeling[]> {
  if (!x || typeof x !== "object") return {};
  const uit: Record<string, MethodeKoppeling[]> = {};
  for (const [methode, lijst] of Object.entries(x as Record<string, unknown>)) {
    if (!Array.isArray(lijst)) continue;
    uit[methode] = lijst
      .filter((d): d is Record<string, unknown> => !!d && typeof d === "object" && isTekst(d.code) && isTekst(d.bron))
      .map((d) => ({ code: d.code as string, bron: d.bron as string, jaar: Number.isInteger(d.jaar) ? (d.jaar as number) : null, titel: isTekst(d.titel) ? d.titel : undefined }));
  }
  return uit;
}

export const LEERGEBIEDEN: Record<SchoolOpzet["sector"], Leergebied[]> = {
  po: [DG_PO, BURGERSCHAP_PO_LG],
  vo: [DG_VO, BURGERSCHAP_VO_LG],
};

const isTekst = (x: unknown): x is string => typeof x === "string" && x.length > 0;

// Leest de config uit de database. Klopt de vorm niet, dan null: het scherm zegt dan dat de opzet nog niet klaar is.
export function leesOpzet(config: unknown): SchoolOpzet | null {
  if (!config || typeof config !== "object") return null;
  const c = config as Record<string, unknown>;
  if (c.sector !== "po" && c.sector !== "vo") return null;
  if (!Array.isArray(c.jaren) || !c.jaren.every((j) => Number.isInteger(j))) return null;
  if (!Array.isArray(c.kolommen) || c.kolommen.length === 0) return null;
  const kolommen: Kolom[] = [];
  for (const k of c.kolommen as Record<string, unknown>[]) {
    if (!isTekst(k?.id) || !isTekst(k?.naam)) return null;
    const methodes = Array.isArray(k.methodes) ? k.methodes.filter(isTekst) : [];
    kolommen.push({ id: k.id, naam: k.naam, afk: isTekst(k.afk) ? k.afk : k.naam.slice(0, 4).toUpperCase(), methodes });
  }
  const ids = Array.isArray(c.leergebieden) ? c.leergebieden : ["dg"];
  const leergebieden = LEERGEBIEDEN[c.sector].filter((l) => ids.includes(l.id));
  if (leergebieden.length === 0) return null;
  return {
    sector: c.sector,
    jaarLabel: c.sector === "po" ? "groep" : "leerjaar", // volgt uit sector; wat er opgeslagen staat telt niet (9 dec)
    jaren: c.jaren as number[],
    kolomLabel: isTekst(c.kolomLabel) ? c.kolomLabel : c.sector === "po" ? "vakgebied" : "vak",
    leergebieden,
    kolommen,
    methodeDekking: leesDekking(c.methodeDekking),
  };
}

// De opzet uit de database als SchoolConfig, zodat de schermen van de dekkingskaart er gewoon op draaien.
// Geen seed-lessen: die komen uit de database.
export function naarSchoolConfig(id: string, naam: string, opzet: SchoolOpzet, docenten: Docent[]): SchoolConfig {
  return {
    id, naam,
    sector: opzet.sector, jaarLabel: opzet.jaarLabel, jaren: opzet.jaren, kolomLabel: opzet.kolomLabel,
    leergebieden: opzet.leergebieden, kolommen: opzet.kolommen,
    methodeDekking: opzet.methodeDekking, docenten, activiteiten: [],
  };
}

// "Nederlands en Engels", "groep 5", "leerjaar 1 en 2"
export const opsomming = (delen: string[]) =>
  delen.length <= 1 ? (delen[0] ?? "") : `${delen.slice(0, -1).join(", ")} en ${delen[delen.length - 1]}`;

export function plekTekst(opzet: SchoolOpzet, kolommen: string[], jaren: number[]) {
  // In de volgorde van de opzet, niet in de volgorde waarin iemand ze aanklikte.
  const bekend = opzet.kolommen.filter((k) => kolommen.includes(k.id)).map((k) => k.naam);
  const onbekend = kolommen.filter((id) => !opzet.kolommen.some((k) => k.id === id));
  const vakken = opsomming([...bekend, ...onbekend]);
  const jaarDeel = jaren.length ? `${opzet.jaarLabel} ${opsomming([...jaren].sort((a, b) => a - b).map(String))}` : "";
  return [vakken, jaarDeel].filter(Boolean).join(", ");
}

// Terug naar de vorm in de database, voor het opslaan. methodeDekking laat de database staan.
export function naarRuw(o: SchoolOpzet) {
  return { sector: o.sector, jaarLabel: o.jaarLabel, jaren: o.jaren, kolomLabel: o.kolomLabel,
    leergebieden: o.leergebieden.map((l) => l.id), kolommen: o.kolommen };
}
