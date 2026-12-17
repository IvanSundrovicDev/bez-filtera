import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { BLANK_COUNT, QUESTIONS } from '../src/data/questions/index.ts'

if (QUESTIONS.length !== 1000) {
  throw new Error(`Očekivano je 1000 karata, generirano je ${QUESTIONS.length}.`)
}
if (BLANK_COUNT !== 500) {
  throw new Error(`Očekivano je 500 karata s nadopunom, pronađeno je ${BLANK_COUNT}.`)
}
if (new Set(QUESTIONS.map((q) => q.text.trim().toLowerCase())).size !== QUESTIONS.length) {
  throw new Error('U špilu postoje duplikati pitanja.')
}

const escape = (value) => value.replaceAll("'", "''")

const rows = QUESTIONS.map((q) => `('${q.id}', '${escape(q.text)}')`).join(',\n')

const sql = `-- ============================================================
--  BEZ FILTERA — ${QUESTIONS.length} crnih karata
--  ${BLANK_COUNT} s nadopunom (______) + ${QUESTIONS.length - BLANK_COUNT} pitanja
--  Generirano iz src/data/questions/deck.ts. Ne uređuj ručno.
--  Pokreni ovu datoteku NAKON svih migracija.
-- ============================================================

-- Uklanja stare kategorizirane karte ako su ostale u bazi.
delete from public.questions where id not like 'q-%';

insert into public.questions (id, text) values
${rows}
on conflict (id) do update
set text = excluded.text;

do $$
begin
  raise notice 'Bez Filtera: % karata spremno u bazi.', (select count(*) from public.questions);
end $$;
`

const out = resolve(import.meta.dirname, '../supabase/seed.sql')
writeFileSync(out, sql)
console.log(`Wrote ${QUESTIONS.length} cards (${BLANK_COUNT} with blanks) to ${out}`)
