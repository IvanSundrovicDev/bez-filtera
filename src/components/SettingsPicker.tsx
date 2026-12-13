import clsx from 'clsx'
import { Check, Clock3, Layers3 } from 'lucide-react'
import { PACKS } from '../data/packs'
import { ROUND_DURATIONS, ROUND_LIMITS } from '../lib/types'
import { roundWord } from '../lib/text'
import type { CreateGameSettings, PackId } from '../lib/types'

export const DEFAULT_SETTINGS: CreateGameSettings = {
  roundLimit: 10,
  roundDuration: 90,
  packs: ['mix', 'veze', 'balkan'],
}

export function SettingsPicker({
  value,
  onChange,
  disabled = false,
}: {
  value: CreateGameSettings
  onChange: (next: CreateGameSettings) => void
  disabled?: boolean
}) {
  const togglePack = (id: PackId) => {
    if (disabled) return
    const selected = value.packs.includes(id)
    if (selected && value.packs.length === 1) return
    onChange({
      ...value,
      packs: selected ? value.packs.filter((pack) => pack !== id) : [...value.packs, id],
    })
  }

  return (
    <div className="space-y-6">
      <section>
        <div className="mb-2.5 flex items-center gap-2">
          <Layers3 className="size-4 text-lime" />
          <h3 className="text-sm font-semibold">Runde</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {ROUND_LIMITS.map((option) => {
            const active = value.roundLimit === option.value
            return (
              <button
                key={String(option.value)}
                type="button"
                disabled={disabled}
                onClick={() => onChange({ ...value, roundLimit: option.value })}
                className={clsx(
                  'h-9 rounded-full border px-3.5 text-[13px] font-medium transition',
                  active
                    ? 'border-lime bg-lime text-ink'
                    : 'border-line bg-ink-card text-muted hover:border-paper/30 hover:text-paper',
                  disabled && 'cursor-default',
                )}
              >
                {option.label}
              </button>
            )
          })}
        </div>
      </section>

      <section>
        <div className="mb-2.5 flex items-center gap-2">
          <Clock3 className="size-4 text-sky" />
          <h3 className="text-sm font-semibold">Vrijeme po rundi</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {ROUND_DURATIONS.map((option) => {
            const active = value.roundDuration === option.value
            return (
              <button
                key={option.value}
                type="button"
                disabled={disabled}
                onClick={() => onChange({ ...value, roundDuration: option.value })}
                className={clsx(
                  'h-9 rounded-full border px-3.5 text-[13px] font-medium transition',
                  active
                    ? 'border-sky bg-sky text-ink'
                    : 'border-line bg-ink-card text-muted hover:border-paper/30 hover:text-paper',
                  disabled && 'cursor-default',
                )}
              >
                {option.short}
              </button>
            )
          })}
        </div>
      </section>

      <section>
        <div className="mb-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-sm" aria-hidden>
              🎭
            </span>
            <h3 className="text-sm font-semibold">Paketi pitanja</h3>
          </div>
          <span className="text-[11px] text-muted">
            {value.packs.length} {value.packs.length === 1 ? 'paket' : 'paketa'}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {PACKS.map((pack) => {
            const active = value.packs.includes(pack.id)
            return (
              <button
                key={pack.id}
                type="button"
                disabled={disabled}
                onClick={() => togglePack(pack.id)}
                title={pack.description}
                className={clsx(
                  'group relative flex min-h-[44px] items-center gap-2 rounded-2xl border py-2 pl-2.5 pr-7 text-left transition',
                  active
                    ? 'border-lime/60 bg-lime/[0.08]'
                    : 'border-line bg-ink-card hover:border-paper/25',
                  disabled && 'cursor-default',
                )}
              >
                <span className="shrink-0 text-base" aria-hidden>
                  {pack.emoji}
                </span>
                <span
                  className={clsx(
                    'min-w-0 flex-1 text-[11.5px] font-medium leading-tight sm:text-[12.5px]',
                    active ? 'text-paper' : 'text-muted',
                  )}
                >
                  {pack.name}
                </span>
                <span
                  className={clsx(
                    'absolute right-2 top-1/2 flex size-4 -translate-y-1/2 items-center justify-center rounded-full border transition',
                    active ? 'border-lime bg-lime text-ink' : 'border-line text-transparent',
                  )}
                >
                  <Check className="size-3" strokeWidth={3} />
                </span>
              </button>
            )
          })}
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-muted/70">
          Pitanja se miješaju iz svih odabranih paketa. Barem jedan mora ostati uključen.
        </p>
      </section>
    </div>
  )
}

export function SettingsSummary({ settings }: { settings: CreateGameSettings }) {
  const packNames = PACKS.filter((pack) => settings.packs.includes(pack.id))
    .map((pack) => pack.name)
    .join(' · ')

  return (
    <div className="space-y-1.5 text-sm text-muted">
      <p>
        <span className="text-paper">
          {settings.roundLimit ? `${settings.roundLimit} ${roundWord(settings.roundLimit)}` : 'Bez ograničenja'}
        </span>{' '}
        · <span className="text-paper">{settings.roundDuration} s</span> po rundi
      </p>
      <p className="text-xs leading-relaxed text-muted/80">{packNames}</p>
    </div>
  )
}
