import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { knopKlas, Veld, Voettekst } from "../dekkingskaart/ui";
import { supabase } from "../login/supabase";
import { useSessie } from "../login/Sessie";

/* Inloggen zonder wachtwoord: je vraagt een mail aan met een code en een link.
   Iedereen krijgt hetzelfde antwoord, uitgenodigd of niet, zodat de pagina niet verraadt wie
   er bij Helder staat. Of iemand echt binnenkomt, beslist de database (de hook in Frankfurt). */

export function InlogKader({ titel, children }: { titel: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="mx-auto w-full max-w-smal px-6 py-5">
        <Link to="/" className="text-kop text-action">Helder</Link>
      </header>
      <main className="mx-auto w-full max-w-smal flex-1 px-6 pb-10">
        <h1 className="text-titel">{titel}</h1>
        <div className="mt-6 max-w-[420px] space-y-4">{children}</div>
      </main>
      <Voettekst />
    </div>
  );
}

export function Melding({ children }: { children: ReactNode }) {
  return <p role="status" className="rounded-veld border border-line-strong bg-surface px-3 py-2">{children}</p>;
}

// Vraagt de mail aan. Een 403 (niet uitgenodigd) telt als gelukt: zelfde tekst voor iedereen.
export function MailFormulier({ knop = "Stuur me een inlogmail", onVerstuurd }: { knop?: string; onVerstuurd: (email: string) => void }) {
  const [email, setEmail] = useState("");
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState<string | null>(null);

  const verstuur = async (e: FormEvent) => {
    e.preventDefault();
    const adres = email.trim().toLowerCase();
    if (!supabase || !adres.includes("@")) {
      setFout("Vul je e-mailadres in.");
      return;
    }
    setBezig(true);
    setFout(null);
    const { error } = await supabase.auth.signInWithOtp({ email: adres, options: { shouldCreateUser: true } });
    setBezig(false);
    if (!error || error.status === 403) return onVerstuurd(adres);
    if (error.status === 429) return setFout("Je hebt net al een mail aangevraagd. Wacht een minuut en probeer het dan opnieuw.");
    setFout("Dat lukte niet. Probeer het over een paar minuten opnieuw.");
  };

  return (
    <form onSubmit={verstuur} className="space-y-4" noValidate>
      <Veld label="Je e-mailadres" soort="email" autoComplete="email" inputMode="email" autoFocus value={email} onChange={setEmail} placeholder="Meestal je schoolmail" />
      {fout && <p role="alert">{fout}</p>}
      <button type="submit" disabled={bezig} className={`${knopKlas("hoofd")} disabled:opacity-60`}>{bezig ? "Bezig…" : knop}</button>
    </form>
  );
}

function CodeFormulier({ email, opnieuw }: { email: string; opnieuw: () => void }) {
  const [code, setCode] = useState("");
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState<string | null>(null);

  const controleer = async (e: FormEvent) => {
    e.preventDefault();
    const schoon = code.replace(/\D/g, "");
    if (!supabase || schoon.length !== 6) {
      setFout("De code heeft zes cijfers.");
      return;
    }
    setBezig(true);
    setFout(null);
    const { error } = await supabase.auth.verifyOtp({ email, token: schoon, type: "email" });
    setBezig(false);
    if (error) setFout("Deze code klopt niet of werkt niet meer. Codes zijn een uur geldig en werken één keer.");
    // gelukt: de sessie verandert, en deze pagina toont vanzelf de ingelogde stand
  };

  return (
    <>
      <Melding>Als je adres bij Helder bekend is, krijg je nu een mail op <span className="font-semibold">{email}</span>.</Melding>
      <p className="text-ink-soft">Klik op de link in de mail, of typ hier de code. Dat kan ook als de mail op je telefoon staat.</p>
      <form onSubmit={controleer} className="space-y-4" noValidate>
        <Veld label="Code uit de mail" autoComplete="one-time-code" inputMode="numeric" autoFocus value={code} onChange={setCode} placeholder="123456" />
        {fout && <p role="alert">{fout}</p>}
        <button type="submit" disabled={bezig} className={`${knopKlas("hoofd")} disabled:opacity-60`}>{bezig ? "Bezig…" : "Inloggen"}</button>
      </form>
      <p className="text-klein text-ink-soft">
        Geen mail? Kijk in je spam, of vraag je coördinator of je bent toegevoegd.{" "}
        <button onClick={opnieuw} className="text-action hover:text-action-deep">Ander adres of nieuwe mail</button>
      </p>
    </>
  );
}

function Ingelogd() {
  const { sessie, lidmaatschappen, uitloggen } = useSessie();
  const rolTekst = (rol: string) => (rol === "coordinator" ? "coördinator" : "docent");
  return (
    <>
      <p>Je bent ingelogd als <span className="font-semibold">{sessie?.user.email}</span>.</p>
      {lidmaatschappen.length > 0 ? (
        <ul className="divide-y divide-line-soft rounded-kaart border border-line bg-surface">
          {lidmaatschappen.map((l) => (
            <li key={l.schoolId} className="px-4 py-3">
              <div className="font-semibold">{l.school}</div>
              <div className="text-klein text-ink-soft">{l.naam}, {rolTekst(l.rol)}</div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-ink-soft">Je staat nog bij geen enkele school. Vraag je coördinator om je toe te voegen.</p>
      )}
      <button onClick={uitloggen} className={knopKlas("tweede")}>Uitloggen</button>
    </>
  );
}

export function Inloggen() {
  const { klaar, sessie } = useSessie();
  const [verstuurdAan, setVerstuurdAan] = useState<string | null>(null);
  // Na inloggen vergeten we de verstuurde mail, zodat je na uitloggen weer bij een leeg veld begint.
  useEffect(() => {
    if (sessie) setVerstuurdAan(null);
  }, [sessie]);

  if (!supabase) {
    return (
      <InlogKader titel="Inloggen">
        <p>Inloggen kan hier nog niet. Helder test dit eerst met een paar scholen.</p>
      </InlogKader>
    );
  }
  if (!klaar) return <InlogKader titel="Inloggen"><p className="text-ink-soft">Even kijken…</p></InlogKader>;
  if (sessie) return <InlogKader titel="Je bent ingelogd"><Ingelogd /></InlogKader>;

  return (
    <InlogKader titel="Inloggen">
      {verstuurdAan ? (
        <CodeFormulier email={verstuurdAan} opnieuw={() => setVerstuurdAan(null)} />
      ) : (
        <>
          <p className="text-ink-soft">Helder werkt zonder wachtwoord. Je krijgt een mail met een code en een link.</p>
          <MailFormulier onVerstuurd={setVerstuurdAan} />
        </>
      )}
    </InlogKader>
  );
}
