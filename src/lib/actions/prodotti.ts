"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { prodottoSchema, prodottoToggleSchema, prodottoUpdateSchema } from "@/lib/validations/prodotto";
import { fail, ok, type ActionResult } from "@/lib/utils";
import type { Prodotto } from "@/types/database";

export async function getProdotti(soloAttivi = false): Promise<ActionResult<Prodotto[]>> {
  try {
    const supabase = await createClient();
    let query = supabase.from("prodotti").select("*").order("nome", { ascending: true });
    if (soloAttivi) query = query.eq("attivo", true);

    const { data, error } = await query;
    if (error) throw error;

    return ok((data ?? []) as unknown as Prodotto[]);
  } catch (e) {
    console.error("getProdotti:", e);
    return fail("Impossibile caricare il listino.");
  }
}

export async function creaProdotto(formData: FormData): Promise<ActionResult<Prodotto>> {
  try {
    const parsed = prodottoSchema.safeParse({
      nome: formData.get("nome"),
      prezzo: formData.get("prezzo"),
    });
    if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Dati non validi.");

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("prodotti")
      .insert({ nome: parsed.data.nome, prezzo: parsed.data.prezzo })
      .select()
      .single();

    if (error) throw error;
    revalidatePath("/listino");
    revalidatePath("/");
    revalidatePath("/consumi");
    return ok(data);
  } catch (e) {
    console.error("creaProdotto:", e);
    return fail("Impossibile salvare il prodotto. Controlla che il nome non esista già.");
  }
}

export async function modificaProdotto(formData: FormData): Promise<ActionResult<Prodotto>> {
  try {
    const parsed = prodottoUpdateSchema.safeParse({
      id: formData.get("id"),
      nome: formData.get("nome"),
      prezzo: formData.get("prezzo"),
    });
    if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Dati non validi.");

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("prodotti")
      .update({ nome: parsed.data.nome, prezzo: parsed.data.prezzo })
      .eq("id", parsed.data.id)
      .select()
      .single();

    if (error) throw error;
    revalidatePath("/listino");
    revalidatePath("/");
    revalidatePath("/consumi");
    return ok(data);
  } catch (e) {
    console.error("modificaProdotto:", e);
    return fail("Impossibile modificare il prodotto.");
  }
}

export async function cambiaStatoProdotto(formData: FormData): Promise<ActionResult<Prodotto>> {
  try {
    const parsed = prodottoToggleSchema.safeParse({
      id: formData.get("id"),
      attivo: formData.get("attivo"),
    });
    if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Dati non validi.");

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("prodotti")
      .update({ attivo: parsed.data.attivo })
      .eq("id", parsed.data.id)
      .select()
      .single();

    if (error) throw error;
    revalidatePath("/listino");
    revalidatePath("/");
    revalidatePath("/consumi");
    return ok(data);
  } catch (e) {
    console.error("cambiaStatoProdotto:", e);
    return fail("Impossibile aggiornare il prodotto.");
  }
}
