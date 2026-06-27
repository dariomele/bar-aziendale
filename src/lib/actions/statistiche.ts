"use server";

import { createClient } from "@/lib/supabase/server";
import { ok, fail, type ActionResult } from "@/lib/utils";
import type { StatisticaMensile, SaldoPersona } from "@/types/database";

/**
 * Recupera le statistiche mensili dei consumi (vista v_statistiche_mensili).
 * @param mesi numero di mesi più recenti da restituire (default 12)
 */
export async function getStatisticheMensili(
  mesi: number = 12
): Promise<ActionResult<StatisticaMensile[]>> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("v_statistiche_mensili")
      .select("*")
      .order("mese", { ascending: false })
      .limit(mesi);

    if (error) throw error;

    // Riordina cronologicamente (più vecchio -> più recente) per il grafico
    return ok((data ?? []).slice().reverse());
  } catch (e) {
    console.error("getStatisticheMensili:", e);
    return fail("Impossibile caricare le statistiche mensili.");
  }
}

/**
 * Riepilogo generale: totale consumi, totale pagamenti, debito totale, numero persone.
 */
export interface RiepilogoGenerale {
  totaleConsumi: number;
  totalePagamenti: number;
  debitoTotale: number;
  numeroPersone: number;
  personaConDebitoMaggiore: SaldoPersona | null;
}

export async function getRiepilogoGenerale(): Promise<ActionResult<RiepilogoGenerale>> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("v_saldo_persone")
      .select("*")
      .eq("attivo", true);

    if (error) throw error;

    const saldi = data ?? [];
    const totaleConsumi = saldi.reduce((sum, s) => sum + Number(s.totale_consumi), 0);
    const totalePagamenti = saldi.reduce((sum, s) => sum + Number(s.totale_pagamenti), 0);
    const debitoTotale = saldi.reduce((sum, s) => sum + Number(s.debito), 0);

    const personaConDebitoMaggiore =
      saldi.length > 0
        ? saldi.reduce((max, s) => (Number(s.debito) > Number(max.debito) ? s : max))
        : null;

    return ok({
      totaleConsumi,
      totalePagamenti,
      debitoTotale,
      numeroPersone: saldi.length,
      personaConDebitoMaggiore,
    });
  } catch (e) {
    console.error("getRiepilogoGenerale:", e);
    return fail("Impossibile caricare il riepilogo generale.");
  }
}
