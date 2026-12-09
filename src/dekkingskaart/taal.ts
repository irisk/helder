/* Kleine taalhulpjes, zodat labels uit de opzet komen en niet als losse woorden in schermen staan
   (design review, 9 dec). Het meervoud van de labels die een opzet kan hebben; een onbekend
   label krijgt "-en", wat voor de meeste Nederlandse woorden klopt. */

export const hoofdletter = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const MEERVOUD: Record<string, string> = { vak: "vakken", vakgebied: "vakgebieden", leerjaar: "leerjaren", groep: "groepen" };
export const meervoud = (woord: string) => MEERVOUD[woord] ?? `${woord}en`;
