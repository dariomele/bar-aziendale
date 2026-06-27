"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { personaSchema, personaUpdateSchema } from "@/lib/validations/persona";
import { ok, fail, type ActionResult } from "@/lib/utils";
import type { Persona, SaldoPersona } from "@/types/database";

/**
 * Recupera tutte le persone attive con il relativo saldo/debito (vista v_saldo_persone).
 */
export async function getPersoneConSaldo(): Promise<ActionResult<SaldoPersona[]>> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("v_saldo_persone")
      .select("*")
      .eq("attivo", true)
      .order("nome", { ascending: true });

    if (error) throw error;
    return ok(data ?? []);
  } catch (e) {
    console.error("getPersoneConSaldo:", e);
    return fail("Impossibile caricare l'elenco delle persone.");
  }
}

/**
 * Recupera tutte le persone attive (solo dati base, per select nei form).
 */
export async function getPersone(): Promise<ActionResult<Persona[]>> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("persone")
      .select("*")
      .eq("attivo", true)
      .order("nome", { ascending: true });

    if (error) throw error;
    return ok(data ?? []);
  } catch (e) {
    console.error("getPersone:", e);
    return fail("Impossibile caricare le persone.");
  }
}

/**
 * Recupera una singola persona con il suo saldo, dato l'id.
 */
export async function getPersonaById(id: string): Promise<ActionResult<SaldoPersona>> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("v_saldo_persone")
      .select("*")
      .eq("persona_id", id)
      .single();

    if (error) throw error;
    if (!data) return fail("Persona non trovata.");
    return ok(data);
  } catch (e) {
    console.error("getPersonaById:", e);
    return fail("Impossibile caricare la persona.");
  }
}

/**
 * Crea una nuova persona.
 */
export async function creaPersona(formData: FormData): Promise<ActionResult<Persona>> {
  try {
    const parsed = personaSchema.safeParse({
      nome: formData.get("nome"),
    });

    if (!parsed.success) {
      return fail(parsed.error.issues[0]?.message ?? "Dati non validi.");
    }

    const supabase = await createClient();

    // Evita nomi duplicati (case-insensitive) tra le persone attive
    const { data: esistente } = await supabase
      .from("persone")
      .select("id")
      .eq("attivo", true)
      .ilike("nome", parsed.data.nome)
      .maybeSingle();

    if (esistente) {
      return fail("Esiste già una persona con questo nome.");
    }

    const { data, error } = await supabase
      .from("persone")
      .insert({ nome: parsed.data.nome })
      .select()
      .single();

    if (error) throw error;

    revalidatePath("/");
    revalidatePath("/persone");
    return ok(data);
  } catch (e) {
    console.error("creaPersona:", e);
    return fail("Impossibile creare la persona. Riprova.");
  }
}

/**
 * Modifica il nome di una persona esistente.
 */
export async function modificaPersona(formData: FormData): Promise<ActionResult<Persona>> {
  try {
    const parsed = personaUpdateSchema.safeParse({
      id: formData.get("id"),
      nome: formData.get("nome"),
    });

    if (!parsed.success) {
      return fail(parsed.error.issues[0]?.message ?? "Dati non validi.");
    }

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("persone")
      .update({ nome: parsed.data.nome })
      .eq("id", parsed.data.id)
      .select()
      .single();

    if (error) throw error;

    revalidatePath("/");
    revalidatePath("/persone");
    revalidatePath(`/persone/${parsed.data.id}`);
    return ok(data);
  } catch (e) {
    console.error("modificaPersona:", e);
    return fail("Impossibile modificare la persona. Riprova.");
  }
}

/**
 * Elimina una persona (soft delete: attivo = false).
 * I consumi e i pagamenti collegati restano nello storico.
 */
export async function eliminaPersona(id: string): Promise<ActionResult<null>> {
  try {
    if (!id) return fail("ID persona mancante.");

    const supabase = await createClient();
    const { error } = await supabase
      .from("persone")
      .update({ attivo: false })
      .eq("id", id);

    if (error) throw error;

    revalidatePath("/");
    revalidatePath("/persone");
    return ok(null);
  } catch (e) {
    console.error("eliminaPersona:", e);
    return fail("Impossibile eliminare la persona. Riprova.");
  }
}
