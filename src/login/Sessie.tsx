import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";

/* Wie er is ingelogd, en bij welke scholen die persoon hoort.
   De lidmaatschappen komen uit `leden`; RLS laat alleen je eigen scholen zien. */

export type Lidmaatschap = {
  schoolId: string;
  school: string;
  naam: string;
  rol: "coordinator" | "docent";
  kolommen: string[];
  jaren: number[];
};

type SessieStaat = {
  klaar: boolean; // false zolang we nog niet weten wie er is ingelogd en bij welke scholen
  sessie: Session | null;
  lidmaatschappen: Lidmaatschap[];
  uitloggen: () => Promise<void>;
  herlaad: () => Promise<void>; // na een wijziging in je eigen lidmaatschap
};

const Ctx = createContext<SessieStaat | null>(null);

type LedenRij = { school_id: string; naam: string; rol: Lidmaatschap["rol"]; kolommen: string[]; jaren: number[]; scholen: { naam: string } | null };

async function haalLidmaatschappen(userId: string): Promise<Lidmaatschap[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("leden")
    .select("school_id, naam, rol, kolommen, jaren, scholen(naam)")
    .eq("user_id", userId)
    .returns<LedenRij[]>();
  if (error || !data) return [];
  return data.map((r) => ({ schoolId: r.school_id, school: r.scholen?.naam ?? "Onbekende school", naam: r.naam, rol: r.rol, kolommen: r.kolommen, jaren: r.jaren }));
}

export function SessieProvider({ children }: { children: ReactNode }) {
  const [klaar, setKlaar] = useState(!supabase);
  const [sessie, setSessie] = useState<Session | null>(null);
  const [lidmaatschappen, setLidmaatschappen] = useState<Lidmaatschap[]>([]);
  const [geladenVoor, setGeladenVoor] = useState<string | null>(null); // voor welke gebruiker de lidmaatschappen er zijn

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setSessie(data.session);
      setKlaar(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_gebeurtenis, nieuw) => setSessie(nieuw));
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = sessie?.user.id;
  useEffect(() => {
    if (!userId) {
      setLidmaatschappen([]);
      return;
    }
    let actief = true;
    haalLidmaatschappen(userId).then((l) => {
      if (!actief) return;
      setLidmaatschappen(l);
      setGeladenVoor(userId);
    });
    return () => {
      actief = false;
    };
  }, [userId]);

  const uitloggen = async () => {
    await supabase?.auth.signOut();
  };
  const herlaad = async () => {
    if (userId) setLidmaatschappen(await haalLidmaatschappen(userId));
  };

  const helemaalKlaar = klaar && (!userId || geladenVoor === userId);
  return <Ctx.Provider value={{ klaar: helemaalKlaar, sessie, lidmaatschappen, uitloggen, herlaad }}>{children}</Ctx.Provider>;
}

export function useSessie() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useSessie buiten SessieProvider");
  return s;
}
