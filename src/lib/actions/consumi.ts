"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { consumoSchema, consumoUpdateSchema } from "@/lib/validations/consumo";
import { ok, fail, type ActionResult } from "@/lib/utils";
import type { Consumo, ConsumoConPersona } from "@/types/database";

export interface FiltriConsumi {
  personaId?: string;
  dataDa?: string;
  dataA?: string;
  pagina?: number;
  perPagina?: number;
}

export interface ConsumiPaginati {
  consumi: ConsumoConPersona[];
  totale: number;
}

/**
 * Recupera lo storico dei consumi (non eliminati) con filtri opzionali e paginazione.
 */
export async function getConsumi(
  filtri: FiltriConsumi = {}
): Promise<ActionResult<ConsumiPaginati>> {
  try {
    const { personaId, dataDa, dataA, pagina = 1, perPagina = 25 } = filtri;
    const supabase = await createClient();

    let query = supabase
      .from("consumi")
      .select("*, persona:persone(nome)", { count: "exact" })
      .eq("eliminato", false)
      .order("data", { ascending: false })
      .order("created_at", { ascending: false });

    if (personaId) query = query.eq("persona_id", personaId);
    if (dataDa) query = query.gte("data", dataDa);
    if (dataA) query = query.lte("data", dataA);

    const from = (pagina - 1) * perPagina;
    const to = from + perPagina - 1;
    query = query.range(from, to);

    const { data, error, count } = await query;
    if (error) throw error;

    return ok({
      consumi: (data ?? []) as unknown as ConsumoConPersona[],
      totale: count ?? 0,
    });
  } catch (e) {
    console.error("getConsumi:", e);
    return fail("Impossibile caricare lo storico dei consumi.");
  }
}

/**
 * Recupera tutti i consumi (non eliminati) per export CSV, con filtri ma senza paginazione.
 */
export async function getConsumiPerExport(
  filtri: Omit<FiltriConsumi, "pagina" | "perPagina"> = {}
): Promise<ActionResult<ConsumoConPersona[]>> {
  try {
    const { personaId, dataDa, dataA } = filtri;
    const supabase = await createClient();

    let query = supabase
      .from("consumi")
      .select("*, persona:persone(nome)")
      .eq("eliminato", false)
      .order("data", { ascending: false });

    if (personaId) query = query.eq("persona_id", personaId);
    if (dataDa) query = query.gte("data", dataDa);
    if (dataA) query = query.lte("data", dataA);

    const { data, error } = await query;
    if (error) throw error;

    return ok((data ?? []) as unknown as ConsumoConPersona[]);
  } catch (e) {
    console.error("getConsumiPerExport:", e);
    return fail("Impossibile esportare i consumi.");
  }
}

/**
 * Aggiunge un nuovo consumo per una persona.
 */
export async function creaConsumo(formData: FormData): Promise<ActionResult<Consumo>> {
  try {
    const parsed = consumoSchema.safeParse({
      persona_id: formData.get("persona_id"),
      modalita: formData.get("modalita") || "libero",
      prodotto_id: formData.get("prodotto_id") || undefined,
      quantita: formData.get("quantita") || undefined,
      data: formData.get("data"),
      importo: formData.get("importo"),
      descrizione: formData.get("descrizione") || undefined,
    });

    if (!parsed.success) {
      return fail(parsed.error.issues[0]?.message ?? "Dati non validi.");
    }

    const supabase = await createClient();
    let importo = parsed.data.importo ?? 0;
    let prodottoId: string | null = null;
    let quantita = 1;
    let prezzoUnitario: number | null = null;
    let descrizione = parsed.data.descrizione || null;

    if (parsed.data.modalita === "prodotto") {
      if (!parsed.data.prodotto_id) return fail("Seleziona un prodotto.");
      quantita = parsed.data.quantita ?? 1;

      const { data: prodotto, error: prodottoError } = await supabase
        .from("prodotti")
        .select("id, nome, prezzo, attivo")
        .eq("id", parsed.data.prodotto_id)
        .single();

      if (prodottoError) throw prodottoError;
      if (!prodotto?.attivo) return fail("Il prodotto selezionato non è attivo.");

      prodottoId = prodotto.id;
      prezzoUnitario = Number(prodotto.prezzo);
      importo = Number((prezzoUnitario * quantita).toFixed(2));
      descrizione = parsed.data.descrizione || `${prodotto.nome} x${quantita}`;
    }

    const { data, error } = await supabase
      .from("consumi")
      .insert({
        persona_id: parsed.data.persona_id,
        data: parsed.data.data,
        importo,
        prodotto_id: prodottoId,
        quantita,
        prezzo_unitario: prezzoUnitario,
        descrizione,
      })
      .select()
      .single();

    if (error) throw error;

    revalidatePath("/");
    revalidatePath("/consumi");
    revalidatePath(`/persone/${parsed.data.persona_id}`);
    return ok(data);
  } catch (e) {
    console.error("creaConsumo:", e);
    return fail("Impossibile registrare il consumo. Riprova.");
  }
}

/**
 * Modifica un consumo esistente.
 */
export async function modificaConsumo(formData: FormData): Promise<ActionResult<Consumo>> {
  try {
    const parsed = consumoUpdateSchema.safeParse({
      id: formData.get("id"),
      persona_id: formData.get("persona_id"),
      modalita: formData.get("modalita") || "libero",
      prodotto_id: formData.get("prodotto_id") || undefined,
      quantita: formData.get("quantita") || undefined,
      data: formData.get("data"),
      importo: formData.get("importo"),
      descrizione: formData.get("descrizione") || undefined,
    });

    if (!parsed.success) {
      return fail(parsed.error.issues[0]?.message ?? "Dati non validi.");
    }

    const supabase = await createClient();
    let importo = parsed.data.importo ?? 0;
    let prodottoId: string | null = null;
    let quantita = 1;
    let prezzoUnitario: number | null = null;
    let descrizione = parsed.data.descrizione || null;

    if (parsed.data.modalita === "prodotto") {
      if (!parsed.data.prodotto_id) return fail("Seleziona un prodotto.");
      quantita = parsed.data.quantita ?? 1;

      const { data: prodotto, error: prodottoError } = await supabase
        .from("prodotti")
        .select("id, nome, prezzo, attivo")
        .eq("id", parsed.data.prodotto_id)
        .single();

      if (prodottoError) throw prodottoError;
      if (!prodotto?.attivo) return fail("Il prodotto selezionato non è attivo.");

      prodottoId = prodotto.id;
      prezzoUnitario = Number(prodotto.prezzo);
      importo = Number((prezzoUnitario * quantita).toFixed(2));
      descrizione = parsed.data.descrizione || `${prodotto.nome} x${quantita}`;
    }

    const { data, error } = await supabase
      .from("consumi")
      .update({
        persona_id: parsed.data.persona_id,
        data: parsed.data.data,
        importo,
        prodotto_id: prodottoId,
        quantita,
        prezzo_unitario: prezzoUnitario,
        descrizione,
      })
      .eq("id", parsed.data.id)
      .select()
      .single();

    if (error) throw error;

    revalidatePath("/");
    revalidatePath("/consumi");
    revalidatePath(`/persone/${parsed.data.persona_id}`);
    return ok(data);
  } catch (e) {
    console.error("modificaConsumo:", e);
    return fail("Impossibile modificare il consumo. Riprova.");
  }
}

/**
 * Elimina un consumo (soft delete: eliminato = true). Resta nello storico/audit.
 */
export async function eliminaConsumo(id: string): Promise<ActionResult<null>> {
  try {
    if (!id) return fail("ID consumo mancante.");

    const supabase = await createClient();
    const { error } = await supabase
      .from("consumi")
      .update({ eliminato: true })
      .eq("id", id);

    if (error) throw error;

    revalidatePath("/");
    revalidatePath("/consumi");
    return ok(null);
  } catch (e) {
    console.error("eliminaConsumo:", e);
    return fail("Impossibile eliminare il consumo. Riprova.");
  }
}
