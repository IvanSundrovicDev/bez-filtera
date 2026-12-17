import { PGlite } from '@electric-sql/pglite'
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const db = new PGlite({ extensions: { pgcrypto } })

await db.exec(`
  create role anon;
  create role authenticated;
  create schema realtime;
  create function realtime.send(payload jsonb, event text, topic text, private boolean default true)
  returns void language plpgsql as $$ begin return; end $$;
`)

for (const file of [
  'supabase/migrations/20261213000000_init.sql',
  'supabase/migrations/20261213000100_realtime.sql',
  'supabase/migrations/20261217000000_single_deck.sql',
  'supabase/seed.sql',
]) {
  await db.exec(readFileSync(resolve(root, file), 'utf8'))
}

// Migracija na jedinstveni špil mora biti sigurna i za ponovno pokretanje.
await db.exec(readFileSync(resolve(root, 'supabase/migrations/20261217000000_single_deck.sql'), 'utf8'))

const questionStats = (
  await db.query(
    "select count(*)::int as total, count(*) filter (where strpos(text, '______') > 0)::int as blanks from public.questions",
  )
).rows[0]
console.log('questions:', questionStats)
if (questionStats.total !== 1000) throw new Error('Expected 1000 questions')
if (questionStats.blanks !== 500) throw new Error('Expected 500 fill-in-the-blank cards')

const leftoverColumns = (
  await db.query(
    "select count(*)::int as n from information_schema.columns where table_schema = 'public' and ((table_name = 'questions' and column_name = 'pack') or (table_name = 'games' and column_name = 'packs'))",
  )
).rows[0].n
if (leftoverColumns !== 0) throw new Error('Pack columns should be removed')

const q = async (sql, params = []) => (await db.query(sql, params)).rows
const expectError = async (fn, label) => {
  try {
    await fn()
    throw new Error(`EXPECTED ERROR: ${label}`)
  } catch (err) {
    if (String(err.message).startsWith('EXPECTED ERROR')) throw err
    console.log(`✓ error (${label}): ${err.message}`)
  }
}

const created = (await q('select public.create_game($1,$2,$3) s', ['Ivan', 2, 60]))[0].s
console.log('create:', created)
const code = created.code
const hostToken = created.token

const join = async (name) =>
  (await q('select public.join_game($1,$2) s', [code, name]))[0].s
const p2 = await join('Ana')
const p3 = await join('Marko')
console.log('join:', p2.name, p3.name)

const peekInitial = (await q('select public.peek_game($1) s', [code]))[0].s
console.log('peek:', peekInitial)
if ('packs' in peekInitial) throw new Error('peek_game should not return packs')

await expectError(() => q('select public.start_game($1,$2)', [code, p2.token]), 'non-host start')

await q('select public.start_game($1,$2)', [code, hostToken])
let state = (await q('select public.get_game_state($1,$2) s', [code, hostToken]))[0].s
if ('packs' in state.game) throw new Error('get_game_state should not return packs')
console.log('round1:', state.game.phase, state.game.roundNumber, state.question.text, 'judge', state.you.isJudge)
const judge = state.players.find((p) => p.isJudge)
const judgeSession = [hostToken, p2.token, p3.token][
  ['Ivan', 'Ana', 'Marko'].indexOf(judge.name)
]
const tokens = { Ivan: hostToken, Ana: p2.token, Marko: p3.token }
const answerers = state.players.filter((p) => !p.isJudge)

await expectError(
  () => q('select public.submit_answer($1,$2,$3)', [code, judgeSession, 'sudac pokusava']),
  'judge answering',
)

for (const [i, player] of answerers.entries()) {
  await q('select public.submit_answer($1,$2,$3)', [
    code,
    tokens[player.name],
    `Odgovor igrača ${player.name} broj ${i}`,
  ])
  if (i === 0) {
    await expectError(
      () => q('select public.submit_answer($1,$2,$3)', [code, tokens[player.name], 'dupli']),
      'duplicate answer',
    )
  }
}

state = (await q('select public.get_game_state($1,$2) s', [code, judgeSession]))[0].s
console.log('after answers:', state.game.phase, 'answers visible:', state.answers.length, 'winner:', state.winner)
if (state.game.phase !== 'judging') throw new Error('Should be judging')

const nonJudgeState = (await q('select public.get_game_state($1,$2) s', [
  code,
  tokens[answerers[0].name],
]))[0].s
if (nonJudgeState.answers.length !== 0) throw new Error('Answers leaked to non-judge')

await expectError(
  () => q('select public.judge_vote($1,$2,$3)', [code, tokens[answerers[0].name], state.answers[0].id]),
  'non-judge vote',
)

await q('select public.judge_vote($1,$2,$3)', [code, judgeSession, state.answers[0].id])
state = (await q('select public.get_game_state($1,$2) s', [code, hostToken]))[0].s
console.log('results:', state.game.phase, state.winner, state.players.map((p) => `${p.name}:${p.score}`))

await expectError(() => q('select public.next_round($1,$2)', [code, p2.token]), 'non-host next')
await q('select public.next_round($1,$2)', [code, hostToken])
state = (await q('select public.get_game_state($1,$2) s', [code, hostToken]))[0].s
console.log('round2:', state.game.phase, state.game.roundNumber, 'judge changed:', state.players.find((p) => p.isJudge)?.name)

// expire answering and lock via sync
await q("update public.games set phase_ends_at = now() - interval '1 second' where id=$1", [code])
await q('select public.sync_phase($1,$2)', [code, hostToken])
state = (await q('select public.get_game_state($1,$2) s', [code, hostToken]))[0].s
console.log('locked:', state.game.phase)

// judge times out -> results with no winner
await q("update public.games set phase_ends_at = now() - interval '1 second' where id=$1", [code])
await q('select public.sync_phase($1,$2)', [code, hostToken])
state = (await q('select public.get_game_state($1,$2) s', [code, hostToken]))[0].s
console.log('timeout:', state.game.phase, 'winner?', state.winner)

// finish via round limit (limit = 2 and round 2 done)
await q('select public.next_round($1,$2)', [code, hostToken])
state = (await q('select public.get_game_state($1,$2) s', [code, hostToken]))[0].s
console.log('final:', state.game.status, state.game.phase, state.players.map((p) => `${p.name}:${p.score}`))

// rematch
await q('select public.rematch($1,$2)', [code, hostToken])
state = (await q('select public.get_game_state($1,$2) s', [code, hostToken]))[0].s
console.log('rematch:', state.game.status, state.game.phase, state.players.length, state.players.map((p) => p.score))

// settings + start requires 3
await q('select public.update_settings($1,$2,$3,$4)', [code, hostToken, null, 45])
state = (await q('select public.get_game_state($1,$2) s', [code, hostToken]))[0].s
console.log('settings:', state.game.roundLimit, state.game.roundDuration)

// leave lobby non-host
await q('select public.leave_game($1,$2)', [code, p3.token])
const peek = (await q('select public.peek_game($1) s', [code]))[0].s
console.log('after leave count:', peek.playerCount)
await expectError(() => q('select public.start_game($1,$2)', [code, hostToken]), 'start with 2')

// new player joins, start again, host leaves during game
await join('Luka')
await q('select public.start_game($1,$2)', [code, hostToken])
state = (await q('select public.get_game_state($1,$2) s', [code, hostToken]))[0].s
const judgeName = state.players.find((p) => p.isJudge).name
console.log('started again, judge:', judgeName)
await q('select public.leave_game($1,$2)', [code, hostToken])
state = (await q('select public.get_game_state($1,$2) s', [code, p2.token]))[0].s
console.log('host left, new host:', state.players.find((p) => p.isHost)?.name, 'phase:', state.game.phase)

// permissions: direktan pristup tablicama je zabranjen, RPC-ovi rade.
await db.exec('set role anon')
await expectError(() => q('select * from public.games'), 'anon direct select')
const anonCreated = (await q('select public.create_game($1,$2,$3) s', ['Anon', 5, 60]))[0].s
const anonState = (await q('select public.get_game_state($1,$2) s', [anonCreated.code, anonCreated.token]))[0].s
console.log('anon RPC:', anonCreated.code, anonState.you.name, anonState.game.phase)
if (anonState.you.name !== 'Anon') throw new Error('anon create/get failed')
await db.exec('reset role')

console.log('DB TESTS PASSED')
await db.close()
