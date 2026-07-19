-- Migrazione additiva per database gia in uso.
-- Non cancella dati esistenti: aggiunge listino prodotti, spese e cassa fisica.

create table if not exists public.prodotti (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  prezzo numeric(10,2) not null check (prezzo > 0),
  attivo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);

create unique index if not exists idx_prodotti_nome_unique on public.prodotti (lower(nome));
create index if not exists idx_prodotti_attivo on public.prodotti (attivo);

alter table public.consumi
  add column if not exists prodotto_id uuid references public.prodotti(id) on delete set null,
  add column if not exists quantita integer not null default 1 check (quantita > 0 and quantita <= 999),
  add column if not exists prezzo_unitario numeric(10,2) check (prezzo_unitario is null or prezzo_unitario > 0);

create index if not exists idx_consumi_prodotto_id on public.consumi (prodotto_id);

create table if not exists public.spese (
  id uuid primary key default gen_random_uuid(),
  pagato_da text not null check (pagato_da in ('Dario', 'Loris', 'Nicolò')),
  data date not null default current_date,
  importo numeric(10,2) not null check (importo > 0),
  descrizione text,
  saldata boolean not null default false,
  saldata_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);

create index if not exists idx_spese_pagato_da on public.spese (pagato_da);
create index if not exists idx_spese_data on public.spese (data desc);
create index if not exists idx_spese_saldata on public.spese (saldata);

create table if not exists public.movimenti_cassa (
  id uuid primary key default gen_random_uuid(),
  data date not null default current_date,
  tipo text not null check (tipo in ('entrata', 'uscita')),
  importo numeric(10,2) not null check (importo > 0),
  descrizione text,
  persona text check (persona is null or persona in ('Dario', 'Loris', 'Nicolò')),
  spesa_id uuid references public.spese(id) on delete set null,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);

create index if not exists idx_movimenti_cassa_data on public.movimenti_cassa (data desc);
create index if not exists idx_movimenti_cassa_tipo on public.movimenti_cassa (tipo);

drop trigger if exists trg_prodotti_updated_at on public.prodotti;
create trigger trg_prodotti_updated_at
  before update on public.prodotti
  for each row execute function public.set_updated_at();

drop trigger if exists trg_spese_updated_at on public.spese;
create trigger trg_spese_updated_at
  before update on public.spese
  for each row execute function public.set_updated_at();

drop trigger if exists trg_audit_prodotti on public.prodotti;
create trigger trg_audit_prodotti
  after insert or update or delete on public.prodotti
  for each row execute function public.fn_audit_trigger();

drop trigger if exists trg_audit_spese on public.spese;
create trigger trg_audit_spese
  after insert or update or delete on public.spese
  for each row execute function public.fn_audit_trigger();

drop trigger if exists trg_audit_movimenti_cassa on public.movimenti_cassa;
create trigger trg_audit_movimenti_cassa
  after insert or update or delete on public.movimenti_cassa
  for each row execute function public.fn_audit_trigger();

create or replace view public.v_situazione_spese as
select
  nominativo.pagato_da,
  coalesce(sum(s.importo) filter (where s.saldata = false), 0) as da_prendere,
  coalesce(sum(s.importo), 0) as totale_anticipato,
  coalesce(sum(s.importo) filter (where s.saldata = true), 0) as totale_saldato
from (values ('Dario'), ('Loris'), ('Nicolò')) as nominativo(pagato_da)
left join public.spese s on s.pagato_da = nominativo.pagato_da
group by nominativo.pagato_da
order by nominativo.pagato_da;

create or replace view public.v_saldo_cassa as
select
  coalesce(sum(case when tipo = 'entrata' then importo else -importo end), 0) as saldo
from public.movimenti_cassa;

alter table public.prodotti enable row level security;
alter table public.spese enable row level security;
alter table public.movimenti_cassa enable row level security;

drop policy if exists "prodotti_select_auth" on public.prodotti;
create policy "prodotti_select_auth" on public.prodotti for select to authenticated using (true);
drop policy if exists "prodotti_insert_auth" on public.prodotti;
create policy "prodotti_insert_auth" on public.prodotti for insert to authenticated with check (true);
drop policy if exists "prodotti_update_auth" on public.prodotti;
create policy "prodotti_update_auth" on public.prodotti for update to authenticated using (true) with check (true);

drop policy if exists "spese_select_auth" on public.spese;
create policy "spese_select_auth" on public.spese for select to authenticated using (true);
drop policy if exists "spese_insert_auth" on public.spese;
create policy "spese_insert_auth" on public.spese for insert to authenticated with check (true);
drop policy if exists "spese_update_auth" on public.spese;
create policy "spese_update_auth" on public.spese for update to authenticated using (true) with check (true);

drop policy if exists "movimenti_cassa_select_auth" on public.movimenti_cassa;
create policy "movimenti_cassa_select_auth" on public.movimenti_cassa for select to authenticated using (true);
drop policy if exists "movimenti_cassa_insert_auth" on public.movimenti_cassa;
create policy "movimenti_cassa_insert_auth" on public.movimenti_cassa for insert to authenticated with check (true);
