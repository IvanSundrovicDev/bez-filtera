import { LogOut, Share2 } from 'lucide-react'
import { Logo, LogoMark } from '../Logo'
import { PlayerAvatar } from '../Avatar'
import { useToast } from '../Toast'
import { copyText, shareRoom } from '../../lib/share'
import type { GameInfo } from '../../lib/types'

export function RoomHeader({
  code,
  game,
  name,
  onLeave,
}: {
  code: string
  game: GameInfo
  name: string
  onLeave: () => void
}) {
  const toast = useToast()
  const roundLabel =
    game.phase === 'lobby'
      ? 'LOBI'
      : game.phase === 'finished'
        ? 'KRAJ'
        : `RUNDA ${game.roundNumber}${game.roundLimit ? ` / ${game.roundLimit}` : ''}`

  const share = async () => {
    const result = await shareRoom(code)
    if (result === 'copied') toast('Poveznica sobe je kopirana.', 'success')
    if (result === 'failed') toast('Ne mogu kopirati poveznicu.', 'error')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-ink/80 backdrop-blur-xl">
      <div className="container-px flex h-16 items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="sm:hidden">
            <LogoMark className="size-8" />
          </span>
          <span className="hidden sm:inline-flex">
            <Logo />
          </span>
          <span className="hidden rounded-full border border-line px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-muted md:inline-flex">
            {roundLabel}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              void copyText(code).then((ok) =>
                toast(ok ? 'Kod sobe je kopiran.' : 'Ne mogu kopirati kod.', ok ? 'success' : 'error'),
              )
            }}
            className="rounded-full border border-line bg-ink-soft px-3 py-1.5 font-mono text-sm font-semibold tracking-[0.18em] text-paper transition hover:border-paper/25"
            title="Kopiraj kod sobe"
          >
            {code}
          </button>
          <button
            type="button"
            onClick={share}
            aria-label="Podijeli sobu"
            className="flex size-9 items-center justify-center rounded-full border border-line bg-ink-soft text-muted transition hover:border-paper/25 hover:text-paper"
          >
            <Share2 className="size-4" />
          </button>
          <span className="mx-1 hidden h-6 w-px bg-line sm:block" />
          <span className="hidden items-center gap-2 text-xs text-muted sm:flex">
            <PlayerAvatar name={name} size="xs" />
            <span className="max-w-24 truncate">{name}</span>
          </span>
          <button
            type="button"
            onClick={onLeave}
            aria-label="Napusti sobu"
            className="flex size-9 items-center justify-center rounded-full text-muted transition hover:bg-coral/10 hover:text-coral"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </div>
    </header>
  )
}
