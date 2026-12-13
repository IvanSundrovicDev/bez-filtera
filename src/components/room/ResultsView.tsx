import clsx from 'clsx'
import { ArrowRight, Crown, Flag, Sparkles, Trophy } from 'lucide-react'
import { Button } from '../Button'
import { PlayerAvatar } from '../Avatar'
import { Scoreboard } from './Scoreboard'
import type { GameSnapshot } from '../../lib/types'

export function ResultsView({
  snapshot,
  pending,
  onNextRound,
}: {
  snapshot: GameSnapshot
  pending: string | null
  onNextRound: () => Promise<void>
}) {
  const game = snapshot.game
  const judge = snapshot.players.find((player) => player.id === game.judgeId)
  const winner = snapshot.winner
  const isLastRound = game.roundLimit !== null && game.roundNumber >= game.roundLimit

  return (
    <div className="container-px py-5 sm:py-7">
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="eyebrow">
                Runda {game.roundNumber}
                {game.roundLimit ? ` / ${game.roundLimit}` : ''} · gotovo
              </p>
              <h1 className="display-lg mt-2 text-3xl sm:text-4xl">
                {winner ? 'Imamo pobjednika.' : 'Bez pobjednika ove runde.'}
              </h1>
            </div>
            <span className="rounded-full border border-line px-3 py-1.5 text-[10px] font-medium uppercase tracking-wider text-muted">
              sudac: {judge?.name ?? '—'}
            </span>
          </div>

          {winner ? (
            <section className="relative animate-pop-in overflow-hidden rounded-[30px] bg-lime p-6 text-ink shadow-[0_30px_80px_-36px_rgba(217,255,67,0.25)] sm:p-8">
              <span
                aria-hidden
                className="absolute -right-4 -top-6 select-none font-display text-[150px] font-extrabold leading-none text-ink/[0.06]"
              >
                “
              </span>
              <div className="relative flex items-start justify-between gap-4">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-ink/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-ink/55">
                  <Trophy className="size-3" /> pobjednički odgovor
                </span>
                <span className="flex size-9 items-center justify-center rounded-full bg-ink text-lime">
                  <Sparkles className="size-4" />
                </span>
              </div>
              <p className="relative mt-6 break-words font-display text-[26px] font-bold leading-[1.15] tracking-[-0.04em] text-balance sm:text-[34px]">
                „{winner.answerText}“
              </p>
              <div className="relative mt-6 flex items-center justify-between gap-3 border-t border-ink/10 pt-4">
                <div className="flex items-center gap-2.5">
                  <PlayerAvatar name={winner.playerName} size="sm" className="ring-2 ring-lime" />
                  <div>
                    <p className="text-sm font-bold">{winner.playerName}</p>
                    <p className="text-[10px] uppercase tracking-wider text-ink/45">
                      autor odgovora
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-ink px-3 py-1.5 font-display text-xs font-bold text-lime">
                  +1 bod
                </span>
              </div>
            </section>
          ) : (
            <section className="rounded-[30px] border border-line bg-ink-soft p-6 sm:p-8">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-coral/10">
                <Flag className="size-5 text-coral" />
              </div>
              <h2 className="mt-5 font-display text-2xl font-bold tracking-[-0.03em]">
                Nitko ne nosi bod.
              </h2>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">
                {snapshot.answers.length === 0
                  ? 'Runda je preskočena ili nitko nije stigao poslati odgovor. Idemo dalje.'
                  : 'Sudac nije stigao izabrati pobjednika prije isteka vremena. Dogodi se i najboljima.'}
              </p>
            </section>
          )}

          <section className="rounded-[26px] border border-line bg-ink-soft p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[13px] font-semibold">Svi odgovori runde</h2>
              <span className="text-[10px] uppercase tracking-wider text-muted">
                {snapshot.answers.length}{' '}
                {snapshot.answers.length === 1 ? 'odgovor' : 'odgovora'}
              </span>
            </div>

            {snapshot.answers.length === 0 ? (
              <p className="mt-4 rounded-2xl border border-dashed border-line px-4 py-8 text-center text-xs text-muted">
                Nema poslanih odgovora.
              </p>
            ) : (
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {snapshot.answers.map((answer) => (
                  <li
                    key={answer.id}
                    className={clsx(
                      'flex flex-col justify-between gap-3 rounded-2xl border p-3.5',
                      answer.isWinner
                        ? 'border-lime/35 bg-lime/[0.07]'
                        : 'border-line bg-ink-card',
                    )}
                  >
                    <p className="break-words text-[13px] leading-snug text-paper/90">„{answer.text}“</p>
                    <div className="flex items-center gap-2">
                      <PlayerAvatar name={answer.playerName ?? '?'} size="xs" />
                      <span className="min-w-0 flex-1 truncate text-[11px] text-muted">
                        {answer.playerName}
                      </span>
                      {answer.isWinner ? <Crown className="size-3.5 text-lime" /> : null}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {snapshot.you.isHost ? (
            <div className="flex flex-col items-stretch justify-between gap-3 rounded-[26px] border border-line bg-ink-soft p-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-semibold">
                  {isLastRound ? 'Zadnja runda je gotova.' : 'Spreman za sljedeću rundu?'}
                </p>
                <p className="mt-1 text-[11px] text-muted">
                  {isLastRound
                    ? 'Pogledaj konačni poredak i proglasi pobjednika večeri.'
                    : 'Sudac se mijenja, bodovi ostaju.'}
                </p>
              </div>
              <Button
                onClick={() => void onNextRound()}
                loading={pending === 'next'}
                iconRight={pending !== 'next' ? <ArrowRight className="size-4" /> : undefined}
              >
                {isLastRound ? 'Konačni poredak' : 'Sljedeća runda'}
              </Button>
            </div>
          ) : (
            <p className="rounded-2xl border border-line bg-ink-soft px-4 py-3 text-center text-[11px] text-muted">
              Čekamo da domaćin pokrene sljedeću rundu…
            </p>
          )}
        </div>

        <aside className="lg:sticky lg:top-24">
          <Scoreboard players={snapshot.players} youId={snapshot.you.id} />
        </aside>
      </div>
    </div>
  )
}
