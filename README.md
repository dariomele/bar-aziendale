# Bar Aziendale — Gestione Consumi

App web per gestire i consumi e i debiti di un bar aziendale, condivisa tra più persone (tu e i tuoi colleghi) tramite un unico database online.

Stack: **Next.js 15 · React · TypeScript · Tailwind CSS · shadcn/ui · Supabase · Vercel**

---

## 🚀 Come installare ed eseguire il progetto (passo per passo)

Non serve esperienza precedente: segui questi passaggi nell'ordine.

### 1. Installa Node.js

Se non l'hai già, scarica e installa **Node.js 20 o superiore** da [nodejs.org](https://nodejs.org) (scegli la versione "LTS").

Verifica l'installazione apri il Terminale (Mac) o Prompt dei comandi (Windows) e digita:
```bash
node -v
```
Deve mostrare una versione (es. v20.x.x).

### 2. Crea il progetto Supabase (il database condiviso)

1. Vai su [supabase.com](https://supabase.com) e crea un account gratuito.
2. Crea un **nuovo progetto** (scegli una password per il database e tienila al sicuro).
3. Una volta creato, vai su **SQL Editor** (menu a sinistra).
4. Apri il file `supabase/schema.sql` di questo progetto, copia **tutto** il contenuto e incollalo nell'SQL Editor di Supabase.
5. Clicca **Run**. Questo crea tutte le tabelle, gli indici e le regole di sicurezza.
6. Vai su **Project Settings → API** (icona ingranaggio) e copia:
   - `Project URL`
   - `anon public key`

### 3. Crea gli account per te e i tuoi 2 colleghi

1. In Supabase vai su **Authentication → Users**.
2. Clicca **Add user → Create new user** per ciascuno dei 3 account (la tua email + le 2 dei colleghi), con una password a testa.
3. Userete queste credenziali per accedere all'app: i dati saranno gli stessi per tutti, perché il database è condiviso.

> 💡 In alternativa, se preferite registrarvi voi stessi dall'app, è disponibile una action `registraUtente` in `lib/actions/auth.ts` — ma il metodo sopra è più semplice e veloce per un piccolo team.

### 4. Configura le variabili d'ambiente

1. Nella cartella del progetto, trova il file `.env.local.example`.
2. Crea una copia e rinominala in `.env.local`.
3. Apri `.env.local` e inserisci i valori copiati al punto 2:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxxxxxxxxxxxxxxxxxxxx
```

### 5. Installa le dipendenze e avvia in locale (per provarla sul tuo computer)

Apri il terminale **nella cartella del progetto** e digita:
```bash
npm install
npm run dev
```
Apri il browser su **http://localhost:3000** — dovresti vedere la pagina di login.

### 6. Metti l'app online (così tu e i colleghi potete usarla dal telefono)

Il modo più semplice è **Vercel** (gratuito per questo tipo di utilizzo):

1. Crea un account su [vercel.com](https://vercel.com) (puoi accedere con GitHub).
2. Carica questo progetto su un repository **GitHub** (puoi usare GitHub Desktop se non conosci git da riga di comando, oppure caricare lo zip tramite "Import" di Vercel se supportato dal tuo piano).
3. Su Vercel, clicca **Add New → Project**, seleziona il repository.
4. Nella schermata di configurazione, apri **Environment Variables** e inserisci le stesse due variabili del file `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Clicca **Deploy**. Dopo 1-2 minuti otterrai un link tipo `https://bar-aziendale.vercel.app`.
6. Condividi questo link con i tuoi 2 colleghi: ognuno accede con le proprie credenziali Supabase create al punto 3, e vedrete tutti gli stessi dati.

### 7. Usalo da smartphone

L'interfaccia è già ottimizzata per mobile. Basta aprire il link Vercel dal browser del telefono e, se vuoi, "Aggiungi a Home" per avere un'icona come un'app.

---

## 📂 Struttura del progetto

```
src/
  app/              # Pagine (Dashboard, Consumi, Pagamenti, Statistiche, Login)
  components/
    ui/             # Componenti shadcn/ui di base
    dashboard/      # Lista persone, riepilogo, nuova persona
    consumi/        # Form e liste consumi
    pagamenti/      # Form pagamenti
    persone/        # Modifica/elimina persona
    statistiche/    # Grafico mensile
    shared/         # Nav, paginazione, login
  lib/
    actions/        # Server Actions (logica server, query Supabase)
    validations/    # Schemi Zod
    supabase/       # Client Supabase (browser/server/middleware)
    utils.ts
  types/
    database.ts     # Tipi TypeScript dello schema DB
supabase/
  schema.sql        # Schema completo del database (esegui in Supabase)
```

## ✅ Funzionalità incluse

- **Dashboard**: elenco persone con debito, ricerca, ordinamento (alfabetico/per importo)
- **Persone**: crea, modifica nome, elimina (soft-delete, dati mai persi) — direttamente dalla Dashboard
- **Consumi**: aggiungi/modifica/elimina, storico con filtri per persona e data, paginazione
- **Pagamenti**: registra un pagamento (parziale o azzeramento totale del debito), storico permanente
- **Statistiche**: grafico mensile dei consumi + tabella riepilogativa
- **Export CSV** dei consumi (con filtri attivi)
- **Conferme** prima di ogni eliminazione + **toast** di successo/errore
- **Audit log** automatico nel database per ogni operazione (chi, cosa, quando)
- **Autenticazione** Supabase (login condiviso tra i 3 utenti)
- **Design responsive**, ottimizzato per smartphone, con tab bar in basso su mobile

## 🔒 Note sulla sicurezza (RLS)

Tutte le tabelle hanno **Row Level Security** attiva: solo utenti autenticati possono leggere/scrivere. Non esiste accesso anonimo ai dati. Le eliminazioni di persone/consumi sono "soft" (un campo `attivo`/`eliminato`), così i dati restano sempre disponibili per resoconti e audit — i pagamenti non sono mai eliminabili dall'interfaccia.

## 🛠️ Possibili estensioni future

- Ruoli admin/staff differenziati (vedi commenti in fondo a `supabase/schema.sql`)
- Notifiche realtime quando un collega registra un consumo (Supabase Realtime)
- Export PDF dei resoconti mensili
