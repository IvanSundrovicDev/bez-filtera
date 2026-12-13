import clsx from 'clsx'
import { Check, Eye, Loader2, SkipForward, Trophy, Vote } from 'lucide-react'
import { useState } from 'react'
import { PlayerAvatar } from '../Avatar'
import { Button } from '../Button'
import { QuestionCard } from './QuestionCard'
import { RoundStatusBar } from './RoundStatusBar'
import { Scoreboard } from './Scoreboard'
import type { GameSnapshot } from '../../lib/types'

export function JudgingView({
  snapshot,
  seconds,
  total,
  pending,
  onVote,
  onRequestSkip,
}: {
  snapshot: GameSnapshot
  seconds: number
  total: number
  pending: string | null
  onVote: (answerId: number) => Promise<void>
  onRequestSkip: () => void
}) {
  const game = snapshot.game
  const question = snapshot.question
  const isJudge = snapshot.you.isJudge
  const judge = snapshot.players.find((player) => player.id === game.judgeId)
  const [selected, setSelected] = useState<number | null>(null)

  if (!question) return null

  const vote = async () => {
    if (selected === null) return
    try {
      await onVote(selected)
    } catch {
      /* grešku prikazuje roditelj */
    }
  }

  return (
    <div className="container-px py-5 sm:py-7">
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-4">
          <RoundStatusBar
            game={game}
            judgeName={judge?.name ?? 'Sudac'}
            isJudge={isJudge}
            seconds={seconds}
            total={total}
          />
          <QuestionCard
            questionId={question.id}
            text={question.text}
            hint="Sudac bira najsmješniji"
          />

          {isJudge ? (
            <section className="rounded-[26px] border border-line bg-ink-soft p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="flex items-center gap-2 text-[13px] font-semibold">
                    <Eye className="size-4 text-coral" /> Izaberi najsmješniji odgovor
                  </p>
                  <p className="mt-1 text-[11px] text-muted">
                    Odgovori su anonimni dok ne proglasiš pobjednika.
                  </p>
                </div>
                <span className="rounded-full bg-coral/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-coral">
                  ti sudiš
                </span>
              </div>

              {snapshot.answers.length === 0 ? (
                <div className="mt-6 rounded-2xl border border-dashed border-line px-4 py-10 text-center">
                  <p className="text-sm font-medium">Nema odgovora za ovu rundu.</p>
                  <p className="mt-1 text-xs text-muted">
                    Vrijeme se istekom zaključava i runda ide dalje bez pobjednika.
                  </p>
                </div>
              ) : (
                <div
                  className={clsx(
                    'mt-4 grid gap-2.5',
                    snapshot.answers.length > 2 ? 'sm:grid-cols-2' : 'grid-cols-1',
                  )}
                >
                  {snapshot.answers.map((answer, index) => {
                    const active = selected === answer.id
                    return (
                      <button
                        key={answer.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelected(answer.id)}
                        className={clsx(
                          'group relative flex min-h-[124px] flex-col justify-between rounded-2xl border p-4 text-left transition duration-200',
                          active
                            ? 'border-lime bg-lime text-ink shadow-[0_0_0_2px_rgba(217,255,67,0.2)]'
                            : 'border-line bg-ink-card text-paper hover:border-paper/30',
                        )}
                      >
                        <span
                          className={clsx(
                            'text-[9px] font-bold uppercase tracking-[0.2em]',
                            active ? 'text-ink/45' : 'text-muted/50',
                          )}
                        >
                          Odgovor {String.fromCharCode(65 + index)}
                        </span>
                        <p className="mt-3 break-words font-display text-[17px] font-semibold leading-snug tracking-[-0.015em]">
                          {answer.text}
                        </p>
                        <span
                          className={clsx(
                            'absolute right-3 top-3 flex size-5 items-center justify-center rounded-full border transition',
                            active
                              ? 'border-ink/20 bg-ink text-lime'
                              : 'border-line text-transparent group-hover:border-paper/30',
                          )}
                        >
                          <Check className="size-3" strokeWidth={3} />
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}

              {snapshot.answers.length > 0 ? (
                <div className="mt-4 flex flex-col-reverse gap-3 border-t border-line/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-[10px] text-muted/60">
                    {selected
                      ? 'Još jedan klik i sudbina je odlučena.'
                      : 'Odaberi jedan odgovor da bi glasanje bilo moguće.'}
                  </p>
                  <Button
                    onClick={() => void vote()}
                    loading={pending === 'vote'}
                    disabled={selected === null}
                    iconLeft={pending !== 'vote' ? <Vote className="size-4" /> : undefined}
                  >
                    Proglasi pobjednika
                  </Button>
                </div>
              ) : null}
            </section>
          ) : (
            <>
              <section className="rounded-[26px] border border-line bg-ink-soft p-5 sm:p-6">
                <div className="flex items-start gap-4">
                  <div className="relative mt-1 flex size-11 shrink-0 items-center justify-center rounded-2xl bg-coral/10">
                    <Trophy className="size-5 text-coral" />
                    <span className="absolute -right-1 -top-1 flex size-3 items-center justify-center">
                      <span className="absolute size-3 animate-ping rounded-full bg-coral/40" />
                      <span className="relative size-1.5 rounded-full bg-coral" />
                    </span>
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-bold tracking-[-0.025em]">
                      Sudac čita odgovore.
                    </h2>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
                      {judge?.name ?? 'Sudac'} upravo bira najsmješniji odgovor. Drži se —
                      rezultat stiže za koji trenutak.
                    </p>
                    <div className="mt-4 flex items-center gap-1.5 text-[11px] text-muted">
                      <Loader2 className="size-3.5 animate-spin text-lime" />
                      {snapshot.submissionsCount} odgovora u igri
                    </div>
                  </div>
                </div>
              </section>

              {snapshot.you.answerText ? (
                <section className="rounded-[26px] border border-line bg-ink-card p-4">
                  <div className="flex items-center gap-2 text-[11px] text-muted">
                    <PlayerAvatar name={snapshot.you.name} size="xs" />
                    Tvoj poslani odgovor
                  </div>
                  <p className="mt-2 break-words font-display text-lg font-semibold leading-snug">
                    „{snapshot.you.answerText}“
                  </p>
                </section>
              ) : null}
            </>
          )}
        </div>

        <aside className="space-y-3 lg:sticky lg:top-24">
          <Scoreboard players={snapshot.players} youId={snapshot.you.id} />
          {snapshot.you.isHost ? (
            <button
              type="button"
              onClick={onRequestSkip}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-line px-4 py-3 text-[11px] font-medium text-muted transition hover:border-coral/30 hover:text-coral"
            >
              <SkipForward className="size-3.5" /> Preskoči rundu
            </button>
          ) : null}
        </aside>
      </div>
    </div>
  )
}
