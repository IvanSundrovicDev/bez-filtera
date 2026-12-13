import clsx from 'clsx'
import { useRef, type ClipboardEvent, type KeyboardEvent } from 'react'

export function CodeDisplay({
  code,
  className,
  size = 'md',
}: {
  code: string
  className?: string
  size?: 'sm' | 'md' | 'lg'
}) {
  const digitClass =
    size === 'lg'
      ? 'h-14 w-9 text-2xl sm:h-20 sm:w-16 sm:text-4xl'
      : size === 'sm'
        ? 'h-9 w-7 text-base'
        : 'h-12 w-9 text-2xl'

  return (
    <span className={clsx('inline-flex gap-1.5 sm:gap-2', className)} aria-label={`Kod sobe ${code}`}>
      {code.split('').map((digit, index) => (
        <span
          key={`${digit}-${index}`}
          className={clsx(
            'inline-flex items-center justify-center rounded-xl border border-line bg-ink-card font-display font-bold tabular-nums tracking-tight text-paper',
            digitClass,
          )}
        >
          {digit}
        </span>
      ))}
    </span>
  )
}

export function CodeInput({
  value,
  onChange,
  disabled = false,
  invalid = false,
  autoFocus = false,
}: {
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  invalid?: boolean
  autoFocus?: boolean
}) {
  const inputs = useRef<(HTMLInputElement | null)[]>([])
  const digits = Array.from({ length: 5 }, (_, index) => value[index] ?? '')

  const focusAt = (index: number) => {
    const bounded = Math.max(0, Math.min(4, index))
    inputs.current[bounded]?.focus()
    inputs.current[bounded]?.select()
  }

  const applyString = (raw: string, startIndex = 0) => {
    const clean = raw.replace(/\D/g, '').slice(0, 5)
    if (!clean) {
      onChange('')
      focusAt(0)
      return
    }
    const next = clean.length >= 5 ? clean : (value.slice(0, startIndex) + clean).slice(0, 5)
    onChange(next)
    focusAt(Math.min(next.length, 4))
  }

  const handleChange = (index: number, raw: string) => {
    const clean = raw.replace(/\D/g, '')
    if (!clean) {
      onChange(value.slice(0, index) + value.slice(index + 1))
      return
    }
    applyString(clean, index)
  }

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace') {
      event.preventDefault()
      if (digits[index]) {
        onChange(value.slice(0, index) + value.slice(index + 1))
      } else if (index > 0) {
        onChange(value.slice(0, index - 1) + value.slice(index + 1))
        focusAt(index - 1)
      }
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      focusAt(index - 1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      focusAt(index + 1)
    }
  }

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault()
    applyString(event.clipboardData.getData('text'), 0)
  }

  return (
    <div className="flex justify-center gap-2 sm:gap-3" role="group" aria-label="Kod sobe">
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(element) => {
            inputs.current[index] = element
          }}
          value={digit}
          onChange={(event) => handleChange(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={handlePaste}
          onFocus={(event) => event.currentTarget.select()}
          autoFocus={autoFocus && index === 0}
          disabled={disabled}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={5}
          aria-label={`Znamenka ${index + 1}`}
          className={clsx(
            'h-16 w-12 rounded-2xl border bg-ink-card text-center font-display text-3xl font-bold tabular-nums text-paper transition sm:h-[72px] sm:w-14',
            invalid ? 'animate-shake border-coral' : 'border-line focus:border-lime',
            disabled && 'opacity-50',
          )}
        />
      ))}
    </div>
  )
}
