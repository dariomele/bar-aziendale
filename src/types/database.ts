// ============================================================================
// Tipi generati a mano corrispondenti allo schema Supabase (supabase/schema.sql)
// In produzione puoi rigenerarli con: npx supabase gen types typescript
// ============================================================================

export interface Persona {
  id: string;
  nome: string;
  attivo: boolean;
  created_at: string;
  updated_at: string;
  created_by: string | null;
}

export interface Consumo {
  id: string;
  persona_id: string;
  data: string; // YYYY-MM-DD
  importo: number;
  descrizione: string | null;
  eliminato: boolean;
  created_at: string;
  updated_at: string;
  created_by: string | null;
}

export interface Pagamento {
  id: string;
  persona_id: string;
  data: string;
  importo: number;
  nota: string | null;
  created_at: string;
  created_by: string | null;
}

export interface AuditLog {
  id: string;
  entita: "persone" | "consumi" | "pagamenti";
  entita_id: string;
  azione: "create" | "update" | "delete";
  dati_precedenti: Record<string, unknown> | null;
  dati_nuovi: Record<string, unknown> | null;
  eseguito_da: string | null;
  created_at: string;
}

// Vista v_saldo_persone
export interface SaldoPersona {
  persona_id: string;
  nome: string;
  attivo: boolean;
  totale_consumi: number;
  totale_pagamenti: number;
  debito: number;
}

// Vista v_statistiche_mensili
export interface StatisticaMensile {
  mese: string; // YYYY-MM-DD (primo giorno del mese)
  numero_consumi: number;
  totale_importo: number;
  importo_medio: number;
}

// Consumo "arricchito" con il nome della persona (per liste/storico)
export interface ConsumoConPersona extends Consumo {
  persona: { nome: string } | null;
}

export interface PagamentoConPersona extends Pagamento {
  persona: { nome: string } | null;
}

// ============================================================================
// Nota: non definiamo più un'interfaccia "Database" generica per i client
// Supabase (vedi lib/supabase/*.ts). I tipi qui sopra vengono applicati
// direttamente nelle Server Actions (tramite cast espliciti dove serve,
// es. dopo `.select("*, persona:persone(nome)")`) per avere comunque
// piena sicurezza dei tipi lato applicazione senza i vincoli strutturali
// richiesti dal generico `Database` di @supabase/postgrest-js.
// ============================================================================
