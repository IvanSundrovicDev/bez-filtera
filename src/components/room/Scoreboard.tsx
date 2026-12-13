import clsx from 'clsx'
import { Crown, Trophy } from 'lucide-react'
import { PlayerAvatar } from '../Avatar'
import type { Player } from '../../lib/types'

export function Scoreboard({
  players,
  youId,
  className,
  compact = false,
}: {
  players: Player[]
  youId: string
  className?: string
  compact?: boolean
}) {
  const sorted = [...players].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
  const leaderScore = sorted[0]?.score ?? 0

  return (
    <section className={clsx('rounded-3xl border border-line bg-ink-soft p-4', className)}>
      <div className="flex items-center justify-between gap-3 px-1">
        <h2 className="flex items-center gap-2 text-[13px] font-semibold">
          <Trophy className="size-4 text-lime" />
          Bodovi
        </h2>
        <span className="text-[10px] uppercase tracking-wider text-muted">
          {players.length} {players.length === 1 ? 'igrač' : 'igrača'}
        </span>
      </div>

      <ol className={clsx('mt-3 space-y-1', compact ? '' : 'max-h-[420px] overflow-y-auto')}>
        {sorted.map((player, index) => (
          <li
            key={player.id}
            className={clsx(
              'flex items-center gap-2.5 rounded-2xl px-2 py-1.5',
              player.id === youId ? 'bg-white/[0.055]' : 'bg-transparent',
            )}
          >
            <span className="w-4 text-center font-display text-[11px] font-semibold tabular-nums text-muted/60">
              {index + 1}
            </span>
            <span className="relative">
              <PlayerAvatar name={player.name} size="xs" muted={!player.isOnline} />
              <span
                className={clsx(
                  'absolute -bottom-0.5 -right-0.5 size-2 rounded-full border-2 border-ink-soft',
                  player.isOnline ? 'bg-lime' : 'bg-muted/40',
                )}
              />
            </span>
            <span className="flex min-w-0 flex-1 items-center gap-1.5">
              <span className="truncate text-[12.5px] font-medium">{player.name}</span>
              {player.isHost ? <Crown className="size-3 shrink-0 text-lime/70" /> : null}
              {player.id === youId ? (
                <span className="shrink-0 rounded-full bg-white/10 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide text-muted">
                  ti
                </span>
              ) : null}
            </span>
            <span
              className={clsx(
                'font-display text-sm font-bold tabular-nums',
                player.score === leaderScore && leaderScore > 0 ? 'text-lime' : 'text-paper/80',
              )}
            >
              {player.score}
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}
