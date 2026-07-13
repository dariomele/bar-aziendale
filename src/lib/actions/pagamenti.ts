"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { pagamentoSchema } from "@/lib/validations/pagamento";
import { ok, fail, type ActionResult } from "@/lib/utils";
import type { Pagamento, PagamentoConPersona } from "@/types/database";

export interface FiltriPagamenti {
  personaId?: string;
  dataDa?: string;
  dataA?: string;
}

/**
 * Recupera lo storico dei pagamenti registrati.
 */
export async function getPagamenti(
  filtri: FiltriPagamenti = {}
): Promise<ActionResult<PagamentoConPersona[]>> {
  try {
    const { personaId, dataDa, dataA } = filtri;
    const supabase = await createClient();

    let query = supabase
      .from("pagamenti")
      .select("*, persona:persone(nome)")
      .order("data", { ascending: false })
      .order("created_at", { ascending: false });

    if (personaId) query = query.eq("persona_id", personaId);
    if (dataDa) query = query.gte("data", dataDa);
    if (dataA) query = query.lte("data", dataA);

    const { data, error } = await query;
    if (error) throw error;

    return ok((data ?? []) as unknown as PagamentoConPersona[]);
  } catch (e) {
    console.error("getPagamenti:", e);
    return fail("Impossibile caricare lo storico dei pagamenti.");
  }
}

/**
 * Registra un pagamento che riduce (o azzera) il debito di una persona.
 */
export async function creaPagamento(formData: FormData): Promise<ActionResult<Pagamento>> {
  try {
    const parsed = pagamentoSchema.safeParse({
      persona_id: formData.get("persona_id"),
      data: formData.get("data"),
      importo: formData.get("importo"),
      nota: formData.get("nota") || undefined,
    });

    if (!parsed.success) {
      return fail(parsed.error.issues[0]?.message ?? "Dati non validi.");
    }

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("pagamenti")
      .insert({
        persona_id: parsed.data.persona_id,
        data: parsed.data.data,
        importo: parsed.data.importo,
        nota: parsed.data.nota || null,
      })
      .select()
      .single();

    if (error) throw error;

    revalidatePath("/");
    revalidatePath("/pagamenti");
    revalidatePath(`/persone/${parsed.data.persona_id}`);
    return ok(data);
  } catch (e) {
    console.error("creaPagamento:", e);
    return fail("Impossibile registrare il pagamento. Riprova.");
  }
}

/**
 * Elimina un pagamento registrato e aggiorna i saldi collegati.
 */
export async function eliminaPagamento(id: string): Promise<ActionResult<null>> {
  try {
    if (!id) return fail("ID pagamento mancante.");

    const supabase = await createClient();
    const { data: pagamento, error: getError } = await supabase
      .from("pagamenti")
      .select("persona_id")
      .eq("id", id)
      .single();

    if (getError) throw getError;

    const { data: eliminato, error } = await supabase
      .from("pagamenti")
      .delete()
      .eq("id", id)
      .select("id")
      .single();

    if (error) throw error;
    if (!eliminato) return fail("Pagamento non trovato o non eliminabile.");

    revalidatePath("/");
    revalidatePath("/pagamenti");
    if (pagamento?.persona_id) {
      revalidatePath(`/persone/${pagamento.persona_id}`);
    }

    return ok(null);
  } catch (e) {
    console.error("eliminaPagamento:", e);
    return fail("Impossibile eliminare il pagamento. Riprova.");
  }
}

/**
 * Registra un pagamento che azzera completamente il debito corrente di una persona.
 * Recupera prima il saldo attuale e lo usa come importo del pagamento.
 */
export async function azzeraDebito(personaId: string, nota?: string): Promise<ActionResult<Pagamento>> {
  try {
    if (!personaId) return fail("ID persona mancante.");

    const supabase = await createClient();
    const { data: saldo, error: saldoError } = await supabase
      .from("v_saldo_persone")
      .select("debito")
      .eq("persona_id", personaId)
      .single();

    if (saldoError) throw saldoError;
    if (!saldo || saldo.debito <= 0) {
      return fail("Non c'è alcun debito da azzerare per questa persona.");
    }

    const { data, error } = await supabase
      .from("pagamenti")
      .insert({
        persona_id: personaId,
        data: new Date().toISOString().slice(0, 10),
        importo: saldo.debito,
        nota: nota || "Azzeramento debito",
      })
      .select()
      .single();

    if (error) throw error;

    revalidatePath("/");
    revalidatePath("/pagamenti");
    revalidatePath(`/persone/${personaId}`);
    return ok(data);
  } catch (e) {
    console.error("azzeraDebito:", e);
    return fail("Impossibile azzerare il debito. Riprova.");
  }
}
