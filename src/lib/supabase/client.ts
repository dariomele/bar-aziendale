import { createBrowserClient } from "@supabase/ssr";

/**
 * Client Supabase da usare nei Client Component ("use client").
 * Va istanziato una volta per componente/hook che ne ha bisogno.
 * Nota: non usiamo il generico Database qui per evitare incompatibilità tra
 * la struttura dei nostri tipi e le versioni dei tipi generici di @supabase/postgrest-js;
 * la tipizzazione dei risultati è invece garantita dai tipi in `types/database.ts`,
 * applicati esplicitamente nelle Server Actions.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
