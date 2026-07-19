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
  prodotto_id: string | null;
  data: string; // YYYY-MM-DD
  importo: number;
  quantita: number;
  prezzo_unitario: number | null;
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

export interface Prodotto {
  id: string;
  nome: string;
  prezzo: number;
  attivo: boolean;
  created_at: string;
  updated_at: string;
  created_by: string | null;
}

export type GestoreSpesa = "Dario" | "Loris" | "Nicolò";

export interface Spesa {
  id: string;
  pagato_da: GestoreSpesa;
  data: string;
  importo: number;
  descrizione: string | null;
  saldata: boolean;
  saldata_at: string | null;
  created_at: string;
  updated_at: string;
  created_by: string | null;
}

export interface MovimentoCassa {
  id: string;
  data: string;
  tipo: "entrata" | "uscita";
  importo: number;
  descrizione: string | null;
  persona: GestoreSpesa | null;
  spesa_id: string | null;
  created_at: string;
  created_by: string | null;
}

export interface AuditLog {
  id: string;
  entita: "persone" | "consumi" | "pagamenti" | "prodotti" | "spese" | "movimenti_cassa";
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
  prodotto?: { nome: string } | null;
}

export interface PagamentoConPersona extends Pagamento {
  persona: { nome: string } | null;
}

export interface SituazioneSpesa {
  pagato_da: GestoreSpesa;
  da_prendere: number;
  totale_anticipato: number;
  totale_saldato: number;
}

export interface SaldoCassa {
  saldo: number;
}

// ============================================================================
// Nota: non definiamo più un'interfaccia "Database" generica per i client
// Supabase (vedi lib/supabase/*.ts). I tipi qui sopra vengono applicati
// direttamente nelle Server Actions (tramite cast espliciti dove serve,
// es. dopo `.select("*, persona:persone(nome)")`) per avere comunque
// piena sicurezza dei tipi lato applicazione senza i vincoli strutturali
// richiesti dal generico `Database` di @supabase/postgrest-js.
// ============================================================================
