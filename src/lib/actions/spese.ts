"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { movimentoCassaSchema, spesaSchema } from "@/lib/validations/spesa";
import { fail, ok, type ActionResult } from "@/lib/utils";
import type { MovimentoCassa, SaldoCassa, SituazioneSpesa, Spesa } from "@/types/database";

export async function getSpese(): Promise<ActionResult<Spesa[]>> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("spese")
      .select("*")
      .order("saldata", { ascending: true })
      .order("data", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) throw error;
    return ok((data ?? []) as unknown as Spesa[]);
  } catch (e) {
    console.error("getSpese:", e);
    return fail("Impossibile caricare le spese.");
  }
}

export async function getMovimentiCassa(): Promise<ActionResult<MovimentoCassa[]>> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("movimenti_cassa")
      .select("*")
      .order("data", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) throw error;
    return ok((data ?? []) as unknown as MovimentoCassa[]);
  } catch (e) {
    console.error("getMovimentiCassa:", e);
    return fail("Impossibile caricare i movimenti di cassa.");
  }
}

export async function getSituazioneSpese(): Promise<ActionResult<SituazioneSpesa[]>> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("v_situazione_spese").select("*");

    if (error) throw error;
    return ok((data ?? []) as unknown as SituazioneSpesa[]);
  } catch (e) {
    console.error("getSituazioneSpese:", e);
    return fail("Impossibile caricare la situazione spese.");
  }
}

export async function getSaldoCassa(): Promise<ActionResult<SaldoCassa>> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("v_saldo_cassa").select("*").single();

    if (error) throw error;
    return ok((data ?? { saldo: 0 }) as unknown as SaldoCassa);
  } catch (e) {
    console.error("getSaldoCassa:", e);
    return fail("Impossibile caricare il saldo cassa.");
  }
}

export async function creaSpesa(formData: FormData): Promise<ActionResult<Spesa>> {
  try {
    const parsed = spesaSchema.safeParse({
      pagato_da: formData.get("pagato_da"),
      data: formData.get("data"),
      importo: formData.get("importo"),
      descrizione: formData.get("descrizione") || undefined,
    });
    if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Dati non validi.");

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("spese")
      .insert({
        pagato_da: parsed.data.pagato_da,
        data: parsed.data.data,
        importo: parsed.data.importo,
        descrizione: parsed.data.descrizione || null,
      })
      .select()
      .single();

    if (error) throw error;
    revalidatePath("/spese");
    return ok(data);
  } catch (e) {
    console.error("creaSpesa:", e);
    return fail("Impossibile registrare la spesa.");
  }
}

export async function registraMovimentoCassa(formData: FormData): Promise<ActionResult<MovimentoCassa>> {
  try {
    const parsed = movimentoCassaSchema.safeParse({
      tipo: formData.get("tipo"),
      data: formData.get("data"),
      importo: formData.get("importo"),
      persona: formData.get("persona") || undefined,
      descrizione: formData.get("descrizione") || undefined,
    });
    if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Dati non validi.");

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("movimenti_cassa")
      .insert({
        tipo: parsed.data.tipo,
        data: parsed.data.data,
        importo: parsed.data.importo,
        persona: parsed.data.persona || null,
        descrizione: parsed.data.descrizione || null,
      })
      .select()
      .single();

    if (error) throw error;
    revalidatePath("/spese");
    return ok(data);
  } catch (e) {
    console.error("registraMovimentoCassa:", e);
    return fail("Impossibile registrare il movimento di cassa.");
  }
}

export async function saldaSpesa(id: string): Promise<ActionResult<Spesa>> {
  try {
    if (!id) return fail("ID spesa mancante.");

    const supabase = await createClient();
    const { data: spesa, error: getError } = await supabase
      .from("spese")
      .select("*")
      .eq("id", id)
      .single();

    if (getError) throw getError;
    if (!spesa) return fail("Spesa non trovata.");
    if (spesa.saldata) return fail("Questa spesa è già saldata.");

    const { data: aggiornata, error: updateError } = await supabase
      .from("spese")
      .update({ saldata: true, saldata_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();

    if (updateError) throw updateError;

    const { error: movimentoError } = await supabase.from("movimenti_cassa").insert({
      tipo: "uscita",
      data: new Date().toISOString().slice(0, 10),
      importo: spesa.importo,
      persona: spesa.pagato_da,
      spesa_id: spesa.id,
      descrizione: `Rimborso spesa: ${spesa.descrizione || spesa.pagato_da}`,
    });

    if (movimentoError) throw movimentoError;
    revalidatePath("/spese");
    return ok(aggiornata);
  } catch (e) {
    console.error("saldaSpesa:", e);
    return fail("Impossibile saldare la spesa.");
  }
}
