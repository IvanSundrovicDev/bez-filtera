import { Gavel } from 'lucide-react'
import { CountdownRing, TimerBar } from '../Timer'
import type { GameInfo } from '../../lib/types'

export function RoundStatusBar({
  game,
  judgeName,
  isJudge,
  seconds,
  total,
}: {
  game: GameInfo
  judgeName: string
  isJudge: boolean
  seconds: number
  total: number
}) {
  const title = isJudge
    ? game.phase === 'answering'
      ? 'Ti si sudac — ne pišeš odgovor.'
      : 'Ti biraš najsmješniji odgovor.'
    : game.phase === 'answering'
      ? `Sudac ove runde je ${judgeName}.`
      : `${judgeName} bira najsmješniji odgovor.`

  return (
    <div className="rounded-3xl border border-line bg-ink-soft px-4 py-4">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-lime px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.16em] text-ink">
              Runda {game.roundNumber}
              {game.roundLimit ? ` / ${game.roundLimit}` : ''}
            </span>
            <span className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-muted">
              <Gavel className="size-3" />
              {isJudge ? 'sudac' : 'igraš'}
            </span>
          </div>
          <p className="mt-2 truncate text-[13px] font-medium text-paper/85">{title}</p>
        </div>
        <CountdownRing seconds={seconds} total={total} />
      </div>
      <TimerBar seconds={seconds} total={total} className="mt-3" />
    </div>
  )
}
