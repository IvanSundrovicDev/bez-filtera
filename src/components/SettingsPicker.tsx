import clsx from 'clsx'
import { Clock3, Layers3 } from 'lucide-react'
import { ROUND_DURATIONS, ROUND_LIMITS } from '../lib/types'
import { roundWord } from '../lib/text'
import type { CreateGameSettings } from '../lib/types'

export const DEFAULT_SETTINGS: CreateGameSettings = {
  roundLimit: 10,
  roundDuration: 90,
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
    </div>
  )
}

export function SettingsSummary({ settings }: { settings: CreateGameSettings }) {
  return (
    <p className="text-sm text-muted">
      <span className="text-paper">
        {settings.roundLimit
          ? `${settings.roundLimit} ${roundWord(settings.roundLimit)}`
          : 'Bez ograničenja'}
      </span>{' '}
      · <span className="text-paper">{settings.roundDuration} s</span> po rundi
    </p>
  )
}
