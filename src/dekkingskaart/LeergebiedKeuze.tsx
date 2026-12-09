import { useSchool } from "./SchoolContext";
import { StilleKeuze } from "./ui";

/* Het leergebied bepaalt wat de hele pagina laat zien. Rechtsboven in de kop van elk scherm
   (Kaart, Leerlijn, Mijn vak, Mijn groep), boven de filter of knop die daar staat (Iris, 9 dec).
   Standaard digitale geletterdheid. Alleen als de school meer dan één leergebied heeft. */
export function LeergebiedKeuze() {
  const { school, leergebied, setLeergebied } = useSchool();
  if (school.leergebieden.length < 2) return null;
  return <StilleKeuze label="Leergebied" value={leergebied.id} onChange={setLeergebied}
    opties={school.leergebieden.map((l) => ({ waarde: l.id, tekst: l.naam }))} />;
}
