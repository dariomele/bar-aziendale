-- ============================================================================
-- BAR AZIENDALE - Schema Database Supabase (PostgreSQL)
-- ============================================================================
-- Esegui questo script nell'SQL Editor di Supabase
-- ============================================================================

-- Estensioni necessarie
create extension if not exists "pgcrypto";

-- ============================================================================
-- TABELLA: persone
-- ============================================================================
create table if not exists public.persone (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  attivo boolean not null default true,           -- soft delete: non eliminiamo mai davvero
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);

comment on table public.persone is 'Persone aziendali che consumano al bar';
comment on column public.persone.attivo is 'false = persona "eliminata" (soft delete), dati mantenuti per storico';

create index if not exists idx_persone_nome on public.persone using btree (lower(nome));
create index if not exists idx_persone_attivo on public.persone (attivo);

-- ============================================================================
-- TABELLA: consumi
-- ============================================================================
create table if not exists public.consumi (
  id uuid primary key default gen_random_uuid(),
  persona_id uuid not null references public.persone(id) on delete cascade,
  data date not null default current_date,
  importo numeric(10,2) not null check (importo > 0),
  descrizione text,
  eliminato boolean not null default false,        -- soft delete
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);

comment on table public.consumi is 'Registro dei consumi al bar per ogni persona';
comment on column public.consumi.eliminato is 'true = consumo "eliminato" (soft delete), mantenuto per storico/audit';

create index if not exists idx_consumi_persona_id on public.consumi (persona_id);
create index if not exists idx_consumi_data on public.consumi (data desc);
create index if not exists idx_consumi_persona_data on public.consumi (persona_id, data desc);
create index if not exists idx_consumi_eliminato on public.consumi (eliminato);

-- ============================================================================
-- TABELLA: pagamenti
-- ============================================================================
create table if not exists public.pagamenti (
  id uuid primary key default gen_random_uuid(),
  persona_id uuid not null references public.persone(id) on delete cascade,
  data date not null default current_date,
  importo numeric(10,2) not null check (importo > 0),
  nota text,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);

comment on table public.pagamenti is 'Pagamenti registrati che riducono il debito di una persona';

create index if not exists idx_pagamenti_persona_id on public.pagamenti (persona_id);
create index if not exists idx_pagamenti_data on public.pagamenti (data desc);

-- ============================================================================
-- TABELLA: audit_log (storico generale di tutte le operazioni)
-- ============================================================================
create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  entita text not null,              -- 'persona' | 'consumo' | 'pagamento'
  entita_id uuid not null,
  azione text not null,              -- 'create' | 'update' | 'delete'
  dati_precedenti jsonb,
  dati_nuovi jsonb,
  eseguito_da uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

comment on table public.audit_log is 'Log immutabile di tutte le operazioni CRUD eseguite, per audit/storico';

create index if not exists idx_audit_entita on public.audit_log (entita, entita_id);
create index if not exists idx_audit_created_at on public.audit_log (created_at desc);

-- ============================================================================
-- TRIGGER: aggiorna updated_at automaticamente
-- ============================================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_persone_updated_at on public.persone;
create trigger trg_persone_updated_at
  before update on public.persone
  for each row execute function public.set_updated_at();

drop trigger if exists trg_consumi_updated_at on public.consumi;
create trigger trg_consumi_updated_at
  before update on public.consumi
  for each row execute function public.set_updated_at();

-- ============================================================================
-- TRIGGER: scrittura automatica su audit_log
-- ============================================================================
create or replace function public.fn_audit_trigger()
returns trigger
language plpgsql
as $$
declare
  v_entita text := tg_table_name;
  v_azione text;
  v_id uuid;
begin
  if tg_op = 'INSERT' then
    v_azione := 'create';
    v_id := new.id;
    insert into public.audit_log(entita, entita_id, azione, dati_nuovi, eseguito_da)
    values (v_entita, v_id, v_azione, to_jsonb(new), auth.uid());
    return new;
  elsif tg_op = 'UPDATE' then
    v_azione := 'update';
    v_id := new.id;
    insert into public.audit_log(entita, entita_id, azione, dati_precedenti, dati_nuovi, eseguito_da)
    values (v_entita, v_id, v_azione, to_jsonb(old), to_jsonb(new), auth.uid());
    return new;
  elsif tg_op = 'DELETE' then
    v_azione := 'delete';
    v_id := old.id;
    insert into public.audit_log(entita, entita_id, azione, dati_precedenti, eseguito_da)
    values (v_entita, v_id, v_azione, to_jsonb(old), auth.uid());
    return old;
  end if;
  return null;
end;
$$;

drop trigger if exists trg_audit_persone on public.persone;
create trigger trg_audit_persone
  after insert or update or delete on public.persone
  for each row execute function public.fn_audit_trigger();

drop trigger if exists trg_audit_consumi on public.consumi;
create trigger trg_audit_consumi
  after insert or update or delete on public.consumi
  for each row execute function public.fn_audit_trigger();

drop trigger if exists trg_audit_pagamenti on public.pagamenti;
create trigger trg_audit_pagamenti
  after insert or update or delete on public.pagamenti
  for each row execute function public.fn_audit_trigger();

-- ============================================================================
-- VISTA: saldo per persona (totale consumi - totale pagamenti)
-- ============================================================================
create or replace view public.v_saldo_persone as
select
  p.id as persona_id,
  p.nome,
  p.attivo,
  coalesce(c.totale_consumi, 0) as totale_consumi,
  coalesce(pa.totale_pagamenti, 0) as totale_pagamenti,
  coalesce(c.totale_consumi, 0) - coalesce(pa.totale_pagamenti, 0) as debito
from public.persone p
left join (
  select persona_id, sum(importo) as totale_consumi
  from public.consumi
  where eliminato = false
  group by persona_id
) c on c.persona_id = p.id
left join (
  select persona_id, sum(importo) as totale_pagamenti
  from public.pagamenti
  group by persona_id
) pa on pa.persona_id = p.id;

comment on view public.v_saldo_persone is 'Vista che calcola il saldo/debito corrente di ogni persona';

-- ============================================================================
-- VISTA: statistiche mensili
-- ============================================================================
create or replace view public.v_statistiche_mensili as
select
  date_trunc('month', data)::date as mese,
  count(*) as numero_consumi,
  sum(importo) as totale_importo,
  avg(importo) as importo_medio
from public.consumi
where eliminato = false
group by date_trunc('month', data)
order by mese desc;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================
-- Modello: tutti gli utenti autenticati (dipendenti aziendali con account)
-- possono leggere/scrivere. Si presume un'app interna con accesso autenticato.
-- Se serve un ruolo "admin" più restrittivo, vedi i commenti in fondo.
-- ============================================================================

alter table public.persone enable row level security;
alter table public.consumi enable row level security;
alter table public.pagamenti enable row level security;
alter table public.audit_log enable row level security;

-- PERSONE: lettura e scrittura per utenti autenticati
drop policy if exists "persone_select_auth" on public.persone;
create policy "persone_select_auth"
  on public.persone for select
  to authenticated
  using (true);

drop policy if exists "persone_insert_auth" on public.persone;
create policy "persone_insert_auth"
  on public.persone for insert
  to authenticated
  with check (true);

drop policy if exists "persone_update_auth" on public.persone;
create policy "persone_update_auth"
  on public.persone for update
  to authenticated
  using (true)
  with check (true);

-- Nessuna policy DELETE: l'eliminazione è sempre soft-delete tramite UPDATE (attivo = false)

-- CONSUMI: lettura e scrittura per utenti autenticati
drop policy if exists "consumi_select_auth" on public.consumi;
create policy "consumi_select_auth"
  on public.consumi for select
  to authenticated
  using (true);

drop policy if exists "consumi_insert_auth" on public.consumi;
create policy "consumi_insert_auth"
  on public.consumi for insert
  to authenticated
  with check (true);

drop policy if exists "consumi_update_auth" on public.consumi;
create policy "consumi_update_auth"
  on public.consumi for update
  to authenticated
  using (true)
  with check (true);

-- PAGAMENTI: lettura, inserimento ed eliminazione per utenti autenticati
drop policy if exists "pagamenti_select_auth" on public.pagamenti;
create policy "pagamenti_select_auth"
  on public.pagamenti for select
  to authenticated
  using (true);

drop policy if exists "pagamenti_insert_auth" on public.pagamenti;
create policy "pagamenti_insert_auth"
  on public.pagamenti for insert
  to authenticated
  with check (true);

drop policy if exists "pagamenti_delete_auth" on public.pagamenti;
create policy "pagamenti_delete_auth"
  on public.pagamenti for delete
  to authenticated
  using (true);

-- AUDIT_LOG: solo lettura per utenti autenticati, scrittura solo da trigger (security definer non serve, lo fa il trigger come owner)
drop policy if exists "audit_select_auth" on public.audit_log;
create policy "audit_select_auth"
  on public.audit_log for select
  to authenticated
  using (true);

-- ============================================================================
-- NOTE PER RUOLO ADMIN (opzionale, da attivare se serve distinzione admin/utente)
-- ============================================================================
-- 1. Aggiungere colonna ruolo a una tabella public.profili (id uuid references auth.users, ruolo text)
-- 2. Sostituire "using (true)" con:
--    using (exists (select 1 from public.profili where id = auth.uid() and ruolo in ('admin','staff')))
-- 3. Per limitare DELETE/eliminazione persone solo agli admin, applicare lo stesso pattern
--    sulla policy di update con check su attivo.
-- ============================================================================
