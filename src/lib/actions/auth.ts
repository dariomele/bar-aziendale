"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ok, fail, type ActionResult } from "@/lib/utils";

export async function login(formData: FormData): Promise<ActionResult<null>> {
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");

  if (!email || !password) {
    return fail("Inserisci email e password.");
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      return fail("Credenziali non valide. Controlla email e password.");
    }
  } catch (e) {
    console.error("login:", e);
    return fail("Errore durante l'accesso. Riprova.");
  }

  redirect("/");
}

export async function logout() {
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();
  } catch (e) {
    console.error("logout:", e);
  }
  redirect("/login");
}

export async function getUtenteCorrente() {
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    return data.user;
  } catch {
    return null;
  }
}

/** Crea un nuovo utente (da usare una volta per registrare i 2 colleghi). */
export async function registraUtente(formData: FormData): Promise<ActionResult<null>> {
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");

  if (!email || password.length < 6) {
    return fail("Email valida e password di almeno 6 caratteri richieste.");
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) return fail(error.message);
    return ok(null);
  } catch (e) {
    console.error("registraUtente:", e);
    return fail("Impossibile creare l'utente.");
  }
}
