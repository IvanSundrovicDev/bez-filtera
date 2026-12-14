# Bez Filtera

Društvena igra bez cenzure za **3–12 igrača**. Ekipa otvori privatnu sobu, podijeli pet znamenki i piše odgovore na apsurdna pitanja. Svake runde jedan igrač je sudac, ne piše odgovor i bira najsmješniji odgovor. Najsmješniji nosi bod.

> 18+ · vulgaran humor · bez filtera

## Značajke

- **1000 pitanja** u hrvatskom jeziku, podijeljenih u **10 tematskih paketa**
- privatne sobe s **5-znamenkastim kodom**
- **3–12 igrača**, ime se pamti u lokalnoj pohrani preglednika
- domaćin bira **broj rundi** (uključujući neograničeno) i **vrijeme po rundi**
- odabir **paketa pitanja** pri otvaranju sobe
- sudac se mijenja svake runde; odgovori su anonimni dok se ne proglasi pobjednik
- rezultati runde, konačni poredak i ponovna igra u istoj sobi
- optimizirano za **Supabase Free** i **Netlify Free**

## Kako igra radi

1. Otvoriš sobu i odabereš runde, vrijeme i pakete pitanja.
2. Podijeliš kod od pet znamenki ekipi.
3. Svi osim suca u zadanom vremenu pišu odgovor.
4. Sudac bira najsmješniji odgovor i autor dobiva bod.
5. Nakon zadnje runde pobjednik je igrač s najviše bodova.

## Tehnologije

- **React 19 + TypeScript + Vite**
- **Tailwind CSS 4**
- **Supabase** (PostgreSQL, RPC funkcije, Realtime Broadcast)
- **Netlify** (hosting i SPA redirects)

Igra je serverski autoritativna: klijent ne može mijenjati bodove, sudca, fazu igre ni tuđe odgovore. Sve promjene idu preko `SECURITY DEFINER` RPC funkcija, tablice imaju uključen RLS i nemaju direktan pristup za `anon` korisnike.

---

## Pokretanje lokalno

### 1. Preduvjeti

- Node.js **22.12+**
- besplatni Supabase projekt

### 2. Instalacija

```bash
npm install
cp .env.example .env.local
```

U `.env.local` upiši vrijednosti iz **Connect → Framework: Vite**:

```dotenv
VITE_SUPABASE_URL=https://tvoj-projekt.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_tvoj-kljuc
```

> Bitno je da varijable imaju prefiks `VITE_` (ne `NEXT_PUBLIC_`). Ako tvoj projekt još koristi stariji anon public ključ, stavi ga u `VITE_SUPABASE_ANON_KEY` — aplikacija prihvaća oba naziva.

### 3. Postavi bazu

U Supabase Dashboardu otvori **SQL Editor** i pokreni datoteke ovim redom:

1. [`supabase/migrations/20261213000000_init.sql`](supabase/migrations/20261213000000_init.sql) — tablice, RLS, igra i sve RPC funkcije
2. [`supabase/migrations/20261213000100_realtime.sql`](supabase/migrations/20261213000100_realtime.sql) — Realtime Broadcast trigger
3. [`supabase/seed.sql`](supabase/seed.sql) — 1000 pitanja

Alternativa preko Supabase CLI-ja (ako ga koristiš, prvo pokreni `supabase init` u korijenu projekta):

```bash
supabase link --project-ref TVOJ_PROJECT_REF
supabase db push
psql "$SUPABASE_DB_URL" -f supabase/seed.sql
```

`SUPABASE_DB_URL` je connection string iz **Dashboard → Connect**. Nakon toga u SQL Editoru možeš provjeriti:

```sql
select count(*) from public.questions; -- 1000
```

### 4. Pokreni

```bash
npm run dev
```

Otvori `http://localhost:5173`. Za test s više igrača otvori više incognito prozora ili koristi različite preglednike.

---

## Deploy na Netlify

1. Pushaj repozitorij na GitHub.
2. U Netlifyju odaberi **Add new site → Import an existing project**.
3. Poveži `IvanSundrovicDev/bez-filtera`.
4. Netlify će pročitati [`netlify.toml`](netlify.toml):
   - build: `npm run build`
   - publish: `dist`
5. U **Site configuration → Environment variables** dodaj:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY` (ili `VITE_SUPABASE_ANON_KEY` ako koristiš stariji ključ)
6. Pokreni deploy.

SPA rute (`/soba/12345`) rade zahvaljujući `_redirects` i Netlify redirectu na `index.html`.

### Važno za Supabase Free

- Free projekt se može **pauzirati nakon razdoblja neaktivnosti**. Ako se to dogodi, odradi "Restore" u Supabase Dashboardu.
- Igra koristi javni Realtime kanal `game:KOD` za sićušni signal da se stanje promijenilo; klijent zatim povlači stanje preko RPC-a. Tako se štede poruke i promet.
- Ako Realtime ne radi, klijent ima fallback polling svakih 30 sekundi. Za produkciju preporučujemo da Realtime bude uključen (standardno jest).
- Ne treba posebna RLS politika za Realtime jer se koristi javni kanal s porukama koje ne sadrže tajne podatke.

---

## Struktura projekta

```text
src/
  components/            UI komponente (lobi, runda, suđenje, rezultati…)
  data/
    packs.ts             definicije 10 paketa pitanja
    questions/           izvor pitanja po paketima (.ts)
  hooks/
    useGameRoom.ts       dohvat sobe, Realtime i fallback polling
    useCountdown.ts      sinkronizirano odbrojavanje
  lib/
    api.ts               Supabase RPC pozivi
    storage.ts           ime i sesije u localStorage
    types.ts             tipovi i konstante igre
  pages/
    HomePage.tsx         početna, stvaranje i pridruživanje sobi
    RoomPage.tsx         cijela soba i faze igre

supabase/
  migrations/            SQL shema, igra i Realtime
  seed.sql               generiranih 1000 pitanja

scripts/
  generate-seed.mjs      generira supabase/seed.sql iz src/data/questions
  test-db.mjs            test igre na PGlite bazi
```

## Uređivanje pitanja

Pitanja se nalaze u `src/data/questions/*.ts`, po jedan paket u svakoj datoteci:

- `mix.ts` — 120 (Sve po malo)
- `slavni.ts` — 110 (Slavni i blesavi)
- `sport.ts` — 100 (Sport i znoj)
- `film.ts` — 100 (Film i serije)
- `muzika.ts` — 90 (Glazba i spotovi)
- `internet.ts` — 85 (Internet i tehnologija)
- `veze.ts` — 115 (Veze i seks)
- `balkan.ts` — 110 (Balkan i domaće)
- `hrana.ts` — 80 (Hrana i piće)
- `zivot.ts` — 90 (Odrasli život)

Nakon izmjena generiraj novi seed i pokreni ga u Supabase SQL Editoru:

```bash
npm run seed
```

> Pitanja koriste hrvatski jezik i ijekavicu. Pazi da nove rečenice zvuče prirodno na hrvatskom.

## Testiranje baze

```bash
npm run test:db
```

Test pokreće stvarnu SQL shemu i sve RPC funkcije na PGlite bazi (WASM PostgreSQL) te provjerava:

- stvaranje i pridruživanje sobi
- rotaciju sudca i tijek runde
- skrivanje tuđih odgovora od igrača
- glasanje suca, bodove i sljedeću rundu
- neograničene runde, napuštanje sobe i prijenos uloge domaćina
- zabranu direktnog pristupa tablicama i rad RPC-a pod `anon` rolom

## Sigurnost i privatnost

- Nema registracije ni prikupljanja e-mail adresa.
- Ime i sesija (token) spremaju se u `localStorage` preglednika.
- Tokeni se u bazi čuvaju kao SHA-256 hash.
- Klijent ne čita tablice direktno; RLS je uključen, a pristup ide isključivo kroz RPC funkcije.
- Odgovori se prikazuju sucu bez imena autora, a svima tek nakon glasanja.
- Stare sobe i odgovori čiste se automatski; sobe starije od 7 dana brišu se pri stvaranju nove.

## Napomene

- Sadržaj je namjerno vulgaran i predviđen za odrasle (18+).
- Igra je rađena za privatne sobe i ekipe do 12 ljudi.
- Ako mijenjaš broj rundi ili trajanje suđenja, uskladi `JUDGE_SECONDS` u `src/lib/types.ts` sa `interval '90 seconds'` u SQL funkcijama.
