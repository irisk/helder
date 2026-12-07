import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { Kolom, SchoolConfig } from "./types";

/* De huidige school en het gekozen leergebied, beschikbaar voor elk scherm zonder ze door
   elke laag door te geven. `onderdelen` is alleen het gekozen leergebied: kaart, leerlijn
   en "Mijn vak" wisselen daarmee mee. `titelVan` kent alle leergebieden, zodat een les die
   ook burgerschap raakt overal zijn titels houdt. */

function maakHulpjes(school: SchoolConfig, leergebiedId: string, setLeergebied: (id: string) => void) {
  const leergebied = school.leergebieden.find((l) => l.id === leergebiedId) ?? school.leergebieden[0];
  const alleOnderdelen = school.leergebieden.flatMap((l) => l.kerndoelen.flatMap((k) => k.onderdelen));
  const onderdelen = leergebied.kerndoelen.flatMap((k) => k.onderdelen);
  const kort = school.jaarLabel === "groep" ? "gr" : "lj";
  return {
    school,
    leergebied,
    setLeergebied,
    onderdelen,
    alleOnderdelen,
    titelVan: (code: string) => alleOnderdelen.find((o) => o.code === code)?.titel ?? code,
    kolomVan: (id: string): Kolom => school.kolommen.find((k) => k.id === id) ?? { id, naam: id, afk: id, methodes: [] },
    jaarTekst: (jaar: number) => `${school.jaarLabel} ${jaar}`,
    // Nederlands: "het leerjaar", maar "de groep"
    welkJaar: school.jaarLabel === "groep" ? "welke groep" : "welk leerjaar",
    elkJaar: school.jaarLabel === "groep" ? "elke groep" : "elk leerjaar",
    jaarKort: (jaar: number | null) => (jaar === null ? `${kort}?` : `${kort}${jaar}`),
  };
}

const Ctx = createContext<ReturnType<typeof maakHulpjes> | null>(null);

export function SchoolProvider({ school, children }: { school: SchoolConfig; children: ReactNode }) {
  const [leergebiedId, setLeergebied] = useState(school.leergebieden[0].id);
  const waarde = useMemo(() => maakHulpjes(school, leergebiedId, setLeergebied), [school, leergebiedId]);
  return <Ctx.Provider value={waarde}>{children}</Ctx.Provider>;
}

export function useSchool() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useSchool buiten SchoolProvider");
  return c;
}
