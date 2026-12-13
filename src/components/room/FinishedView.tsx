import clsx from 'clsx'
import { Copy, Crown, RotateCcw, Share2, Sparkles, Trophy } from 'lucide-react'
import { Button } from '../Button'
import { Confetti } from '../Confetti'
import { PlayerAvatar } from '../Avatar'
import { CodeDisplay } from '../Code'
import { useToast } from '../Toast'
import { copyText, shareRoom } from '../../lib/share'
import { roundWord, scoreWord } from '../../lib/text'
import type { GameSnapshot } from '../../lib/types'

export function FinishedView({
  snapshot,
  pending,
  onRematch,
}: {
  snapshot: GameSnapshot
  pending: string | null
  onRematch: () => Promise<void>
}) {
  const toast = useToast()
  const sorted = [...snapshot.players].sort(
    (a, b) => b.score - a.score || a.name.localeCompare(b.name),
  )
  const topScore = sorted[0]?.score ?? 0
  const champions = topScore > 0 ? sorted.filter((player) => player.score === topScore) : []
  const rounds = snapshot.game.roundNumber

  const share = async () => {
    const result = await shareRoom(snapshot.game.code)
    if (result === 'copied') toast('Poveznica sobe je kopirana.', 'success')
    if (result === 'failed') toast('Ne mogu podijeliti poveznicu.', 'error')
  }

  return (
    <div className="relative">
      <Confetti />

      <div className="container-px relative z-40 py-8 sm:py-12">
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-ink-soft px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
              <Sparkles className="size-3.5 text-lime" />
              Kraj igre · {rounds} {roundWord(rounds)}
            </span>
            <h1 className="display-xl mt-5 text-5xl sm:text-6xl">
              {champions.length > 1 ? (
                <>
                  Podijelili ste
                  <br />
                  <span className="text-lime">prvo mjesto.</span>
                </>
              ) : topScore > 0 ? (
                <>
                  Pobjednik
                  <br />
                  <span className="text-lime">večeri.</span>
                </>
              ) : (
                <>
                  Nitko nije
                  <br />
                  <span className="text-coral">skupio bod.</span>
                </>
              )}
            </h1>
          </div>

          <section className="relative mt-8 overflow-hidden rounded-[32px] border border-line bg-ink-soft p-6 sm:p-8">
            <div
              aria-hidden
              className="absolute left-1/2 top-0 size-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime/[0.09] blur-3xl"
            />
            <div className="relative flex flex-col items-center text-center">
              <span className="flex size-16 items-center justify-center rounded-full bg-lime text-ink shadow-[0_0_60px_-10px_rgba(217,255,67,0.5)]">
                <Trophy className="size-7" />
              </span>

              {champions.length > 0 ? (
                <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
                  {champions.map((champion) => (
                    <div key={champion.id} className="flex items-center gap-3">
                      <PlayerAvatar name={champion.name} size="lg" ring />
                      <div className="text-left">
                        <p className="font-display text-2xl font-bold tracking-[-0.03em]">
                          {champion.name}
                        </p>
                        <p className="text-[11px] uppercase tracking-wider text-lime">
                          {champion.score} {scoreWord(champion.score)}
                        </p>
                      </div>
                      <Crown className="size-5 text-lime" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-5 max-w-md">
                  <p className="font-display text-2xl font-bold tracking-[-0.03em]">
                    Ali svi ste pobijedili u srcu.
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    Ili nitko nije znao pogoditi ukus suca. Idemo opet.
                  </p>
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-[11px] text-muted">
                <span>Kod sobe:</span>
                <span className="font-mono text-sm font-semibold tracking-[0.18em] text-paper">
                  {snapshot.game.code}
                </span>
                <button
                  type="button"
                  onClick={() => void copyText(snapshot.game.code)}
                  className="flex size-6 items-center justify-center rounded-full border border-line transition hover:text-paper"
                  aria-label="Kopiraj kod"
                >
                  <Copy className="size-3" />
                </button>
                <button
                  type="button"
                  onClick={share}
                  className="flex size-6 items-center justify-center rounded-full border border-line transition hover:text-paper"
                  aria-label="Podijeli sobu"
                >
                  <Share2 className="size-3" />
                </button>
              </div>
            </div>
          </section>

          <section className="mt-4 rounded-[30px] border border-line bg-ink-soft p-4 sm:p-6">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <Crown className="size-4 text-lime" /> Konačni poredak
            </h2>

            <ol className="mt-4 space-y-1.5">
              {sorted.map((player, index) => (
                <li
                  key={player.id}
                  className={clsx(
                    'flex items-center gap-3 rounded-2xl px-3 py-2.5',
                    index === 0 && topScore > 0 ? 'bg-lime/[0.08]' : 'bg-ink-card/60',
                  )}
                >
                  <span
                    className={clsx(
                      'w-6 text-center font-display text-sm font-bold tabular-nums',
                      index === 0 && topScore > 0 ? 'text-lime' : 'text-muted/60',
                    )}
                  >
                    {index + 1}.
                  </span>
                  <PlayerAvatar name={player.name} size="sm" muted={!player.isOnline} />
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 truncate text-sm font-medium">
                      {player.name}
                      {player.id === snapshot.you.id ? (
                        <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide text-muted">
                          ti
                        </span>
                      ) : null}
                    </p>
                    {player.isHost ? (
                      <p className="text-[9px] uppercase tracking-wider text-muted/60">domaćin</p>
                    ) : null}
                  </div>
                  <span className="font-display text-lg font-bold tabular-nums">
                    {player.score}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <div className="mt-4 rounded-[30px] border border-line bg-ink-soft p-5 text-center">
            {snapshot.you.isHost ? (
              <>
                <p className="text-sm font-semibold">Ista ekipa, nova priča?</p>
                <p className="mx-auto mt-1 max-w-sm text-[11px] leading-relaxed text-muted">
                  Pokreni novu igru u istoj sobi. Svi ostaju unutra, bodovi se resetiraju, a
                  novi igrači mogu uletjeti dok si u lobiju.
                </p>
                <Button
                  className="mt-4"
                  size="lg"
                  loading={pending === 'rematch'}
                  onClick={() => void onRematch()}
                  iconLeft={pending !== 'rematch' ? <RotateCcw className="size-4" /> : undefined}
                >
                  Igraj opet
                </Button>
              </>
            ) : (
              <>
                <p className="flex items-center justify-center gap-2 text-sm font-semibold">
                  <span className="relative flex size-2">
                    <span className="absolute inset-0 animate-ping rounded-full bg-lime/50" />
                    <span className="relative inline-flex size-2 rounded-full bg-lime" />
                  </span>
                  Čeka se domaćin za novu igru
                </p>
                <p className="mt-1 text-[11px] text-muted">
                  Kod sobe ostaje isti. Možeš pozvati još ekipe dok se ne krene.
                </p>
              </>
            )}
          </div>

          <div className="mt-5 flex justify-center opacity-40">
            <CodeDisplay code={snapshot.game.code} size="sm" />
          </div>
        </div>
      </div>
    </div>
  )
}
