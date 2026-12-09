import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Voettekst } from "../dekkingskaart/ui";

/* In gewone taal, en alleen wat echt zo is. Verandert er iets aan wat de site doet of
   waar die staat, pas dit dan mee aan. Bewaartermijnen: besloten door Iris op 7 dec.
   Inlogmail: Supabase verstuurt via Cirrux (SMTP, sinds 8 dec). Andere provider? Pas deze zin aan.
   Mail aan Iris: Cirrux, met Greenhost als reserve-MX. Verandert de DNS, pas dit dan mee aan. */

function Blok({ titel, children }: { titel: string; children: ReactNode }) {
  return (
    <section className="border-t border-line py-6">
      <h2 className="text-kop">{titel}</h2>
      <div className="mt-2 space-y-2">{children}</div>
    </section>
  );
}

export function Privacy() {
  return (
    <div className="min-h-screen">
      <header className="mx-auto max-w-smal px-6 py-5">
        <Link to="/" className="text-kop text-action">Helder</Link>
      </header>
      <main className="mx-auto max-w-smal px-6 pb-10">
        <h1 className="text-titel">Privacy</h1>
        <p className="mt-2 pb-6">
          Helder geeft een school overzicht van wat ze doet met de kerndoelen. De voorbeelden, een <Link to="/dekkingskaart/voorbeeldcollege" className="text-action hover:text-action-deep">middelbare school</Link> en een <Link to="/dekkingskaart/voorbeeldbasisschool" className="text-action hover:text-action-deep">basisschool</Link>, slaan niets op. Wie door een school is uitgenodigd, logt in. Dan bewaart Helder wel gegevens. Hieronder staat welke.
        </p>

        <Blok titel="Geen leerlinggegevens">
          <p>Helder gaat over lessen, niet over leerlingen. Vul geen namen of gegevens van leerlingen in.</p>
        </Blok>

        <Blok titel="Wat Helder bewaart als je inlogt">
          <ul className="list-disc space-y-2 pl-5">
            <li>Je naam, je mailadres, je school, of je coördinator bent, en bij welk vak of welke groep je staat. Dat vult je coördinator in als die je uitnodigt.</li>
            <li>Wat je invult: lessen, antwoorden bij een methode, en dat je iets hebt bevestigd. Steeds met je naam en de datum erbij. Dat is het idee van Helder: zien wie wat heeft opgegeven.</li>
            <li>Een logboek van wat er verandert: wie iets toevoegde, aanpaste of weghaalde, en wanneer. Zo kan een les terug als die per ongeluk is weggehaald.</li>
            <li>Bij het inloggen: je IP-adres en welke browser je gebruikt. Die bekijk ik alleen als er iets mis lijkt met de beveiliging.</li>
          </ul>
        </Blok>

        <Blok titel="Wie het ziet">
          <p>Je collega's van dezelfde school, en ik. Andere scholen zien niets.</p>
        </Blok>

        <Blok titel="Waar het staat">
          <p>In een database van Supabase, in Frankfurt. Supabase is een Amerikaans bedrijf. De site zelf draait bij Vercel, ook een Amerikaans bedrijf. Vercel krijgt de schoolgegevens niet: die gaan van je browser rechtstreeks naar Frankfurt. De inlogmail gaat via Cirrux, ook Nederlands, met servers in Frankfurt.</p>
        </Blok>

        <Blok titel="Hoe lang">
          <p>Zolang je school meedoet. Stopt je school, dan haal ik alles van die school binnen een maand weg. De inloggegevens (IP-adres, browser) haal ik na drie maanden weg.</p>
          <p>Haalt je coördinator je weg, dan kun je niet meer inloggen. Wat je hebt ingevuld blijft staan, met je naam erbij, omdat het bij de school hoort. Wil je dat je naam eraf gaat, mail me.</p>
        </Blok>

        <Blok titel="Geen cookies">
          <p>Geen cookies, geen analytics en geen advertenties. Je browser bewaart wel dat je bent ingelogd, zodat je niet steeds opnieuw hoeft in te loggen. Uitloggen haalt dat weg.</p>
        </Blok>

        <Blok titel="Wat er gebeurt als je de site bezoekt">
          <p><span className="font-semibold">Hosting.</span> De site draait bij Vercel, een Amerikaans bedrijf. Om een pagina te kunnen tonen, krijgt Vercel technische gegevens zoals je IP-adres. Ik gebruik die zelf niet.</p>
          <p><span className="font-semibold">Mail.</span> Als je me mailt, heb ik je naam, adres en wat je schrijft. Mijn mail loopt via Cirrux, een Nederlands bedrijf met servers in Frankfurt. Is Cirrux even niet bereikbaar, dan komt mail binnen bij Greenhost, ook een Nederlands bedrijf. Ik gebruik dit alleen om met je in gesprek te gaan.</p>
          <p>De lettertypes staan op deze site zelf, dus je browser maakt daarvoor geen verbinding met Google.</p>
        </Blok>

        <Blok titel="Wie dit doet">
          <p>Helder is een initiatief van Iris van de Kieft. Wil je weten wat ik van je heb, of wil je dat ik het verwijder? Mail naar <a href="mailto:helder@irisvandekieft.com" className="text-action hover:text-action-deep">helder@irisvandekieft.com</a>. Je kunt ook een klacht indienen bij de Autoriteit Persoonsgegevens.</p>
        </Blok>

        <Blok titel="Beveiligingsprobleem gevonden?">
          <p>Mail het naar hetzelfde adres. De code is openbaar op <a href="https://github.com/irisk/helder" className="text-action hover:text-action-deep">GitHub</a>.</p>
        </Blok>
      </main>
      <Voettekst />
    </div>
  );
}
