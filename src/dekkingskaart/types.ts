/* De vorm van de data. Alles wat per school verschilt zit in SchoolConfig,
   zodat een nieuwe school alleen een config nodig heeft en geen codewijziging. */

// De SLO nummert of benoemt deze regels niet ("Het gaat hierbij om"). `titel` is een eigen korte naam, `volledig` de SLO-tekst.
export type Subdoel = { code: string; titel: string; volledig: string };
// volledig: de zin van de SLO ("De leerling zet digitale systemen functioneel in."), voor de hover op de kaart
export type Onderdeel = { code: string; titel: string; volledig?: string; subdoelen?: Subdoel[] };
export type Kerndoel = { nummer: number; naam: string; volledig?: string; lens?: string; onderdelen: Onderdeel[] };

// De laag boven de kerndoelen: digitale geletterdheid, burgerschap, ... Een school kan er
// meer dan één hebben. De vakken blijven hetzelfde; alleen de doelen-as wisselt.
// Codes moeten over alle leergebieden van een school uniek zijn.
export type Leergebied = { id: string; naam: string; bron: string; kerndoelen: Kerndoel[] };

// Een kolom op de kaart. Meestal een vak, maar een breekweek werkt net zo.
export type Kolom = { id: string; naam: string; afk: string; methodes: string[] };

// PO: `jaren` zijn de groepen van een leerkracht. Daarop toont Collega's wie bij welke groep staat.
export type Docent = { naam: string; kolom: string; jaren?: number[] };

// Wat een methode volgens een bron raakt. `jaar: null` betekent: niet bekend.
export type MethodeKoppeling = {
  code: string;
  jaar: number | null;
  bron: string; // van wie deze bewering komt, altijd zichtbaar
  titel?: string;
  toelichting?: string;
  inLeerlijn?: boolean;
  status?: Status;
};

export type Nagelopen = { door: string; op: string };

export type SchoolConfig = {
  id: string;
  naam: string;
  sector: "po" | "vo"; // de enige schakelaar tussen basisschool en middelbare school (9 dec)
  jaarLabel: "leerjaar" | "groep"; // volgt uit sector: po = groep, vo = leerjaar
  jaren: number[];
  kolomLabel: string; // "vak", "vakgebied"
  leergebieden: Leergebied[];
  kolommen: Kolom[];
  methodeDekking: Record<string, MethodeKoppeling[]>;
  docenten: Docent[];
  activiteiten: Activiteit[];
  nagelopen?: Record<string, Nagelopen>; // VO: per kolom wie dit nagekeken heeft en wanneer
  nagelopenJaar?: Record<number, Nagelopen>; // PO: per groep, want daar bevestigt een leerkracht
  voorbeeldLeerkracht?: { naam: string; jaar: number }; // demo PO: wie je bent in "Mijn groep"
  suggesties?: Record<string, string>;
  opzetNotitie?: string;
};

/* ---------- het atoom ---------- */

export type Bron = "methode" | "docent";
export type Status = "gepland" | "gegeven";

export type Activiteit = {
  id: string;
  titel: string;
  kolom: string;
  jaar: number | null;
  codes: string[];
  bron: Bron;
  door: string; // wie het invoerde of als laatste wijzigde
  op: string; // ISO-datum; leeg bij methode-records, die hebben een bron in plaats van een datum
  toelichting?: string;
  duur?: string;
  docent?: string; // wie het geeft; een kolom kan meerdere docenten hebben
  schooljaar?: string; // wordt bewaard, nog nergens op gefilterd
  status?: Status;
  inLeerlijn?: boolean; // apart van `bron`: herkomst zegt niet of het is afgesproken
  subdoelen?: string[];
  bronNotitie?: string;
  antwoord?: MethodeAntwoord; // alleen bij methode-records: wat de school zelf zegt
};

export type MethodeAntwoord = { waarde: "ja" | "nee"; door: string; op: string };

export type ActiviteitVelden = Pick<Activiteit, "titel" | "jaar" | "codes" | "door" | "toelichting" | "subdoelen" | "inLeerlijn" | "status">;
