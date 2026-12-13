import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { QUESTIONS } from '../src/data/questions/index.ts'

const escape = (value) => value.replaceAll("'", "''")

const rows = QUESTIONS.map(
  (q) => `('${q.id}', '${escape(q.text)}', '${q.pack}')`,
).join(',\n')

const sql = `-- ============================================================
--  BEZ FILTERA — ${QUESTIONS.length} pitanja
--  Generirano iz src/data/questions/*.ts. Ne uređuj ručno.
--  Pokreni ovu datoteku NAKON migracije.
-- ============================================================

insert into public.questions (id, text, pack) values
${rows}
on conflict (id) do update
set text = excluded.text, pack = excluded.pack;

do $$
begin
  raise notice 'Bez Filtera: % pitanja spremno u bazi.', (select count(*) from public.questions);
end $$;
`

const out = resolve(import.meta.dirname, '../supabase/seed.sql')
writeFileSync(out, sql)
console.log(`Wrote ${QUESTIONS.length} questions to ${out}`)
