import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { knopKlas } from "../dekkingskaart/ui";
import { supabase } from "../login/supabase";
import { useSessie } from "../login/Sessie";
import { InlogKader, MailFormulier, Melding } from "./Inloggen";

/* Hier komt de link uit de inlogmail uit. De link wordt pas gebruikt als iemand op de knop drukt.
   Mailscanners openen links automatisch; zonder deze knop zouden ze de link opmaken
   voordat de docent erop klikt. */

export function Bevestig() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { sessie } = useSessie();
  const tokenHash = params.get("token_hash");
  const [bezig, setBezig] = useState(false);
  const [mislukt, setMislukt] = useState(!tokenHash);
  const [verstuurdAan, setVerstuurdAan] = useState<string | null>(null);

  const inloggen = async () => {
    if (!supabase || !tokenHash) return;
    setBezig(true);
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: "email" });
    setBezig(false);
    if (error) setMislukt(true);
    else navigate("/inloggen", { replace: true });
  };

  if (sessie && !mislukt) {
    return (
      <InlogKader titel="Je bent al ingelogd">
        <button onClick={() => navigate("/inloggen", { replace: true })} className={knopKlas("hoofd")}>Verder</button>
      </InlogKader>
    );
  }

  if (mislukt) {
    return (
      <InlogKader titel="Deze link werkt niet meer">
        <p>Links zijn een uur geldig en werken één keer. Vraag hieronder een nieuwe mail aan.</p>
        {verstuurdAan ? (
          <Melding>Als je adres bij Helder bekend is, krijg je nu een mail op <span className="font-semibold">{verstuurdAan}</span>.</Melding>
        ) : (
          <MailFormulier knop="Stuur me een nieuwe mail" onVerstuurd={setVerstuurdAan} />
        )}
      </InlogKader>
    );
  }

  return (
    <InlogKader titel="Inloggen bij Helder">
      <p>Druk op de knop om in te loggen op dit apparaat.</p>
      <button onClick={inloggen} disabled={bezig} className={`${knopKlas("hoofd")} disabled:opacity-60`}>{bezig ? "Bezig…" : "Inloggen"}</button>
    </InlogKader>
  );
}
