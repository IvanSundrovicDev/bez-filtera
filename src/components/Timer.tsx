import clsx from 'clsx'

export function formatSeconds(seconds: number) {
  const safe = Math.max(0, seconds)
  const minutes = Math.floor(safe / 60)
  const rest = safe % 60
  return `${minutes}:${String(rest).padStart(2, '0')}`
}

export function CountdownRing({
  seconds,
  total,
  size = 58,
  className,
}: {
  seconds: number
  total: number
  size?: number
  className?: string
}) {
  const safeTotal = Math.max(1, total)
  const ratio = Math.max(0, Math.min(1, seconds / safeTotal))
  const radius = (size - 8) / 2
  const circumference = 2 * Math.PI * radius
  const urgent = seconds <= 10

  return (
    <span
      className={clsx('relative inline-flex shrink-0 items-center justify-center', className)}
      style={{ width: size, height: size }}
      aria-label={`Preostalo ${formatSeconds(seconds)}`}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(246,241,231,0.1)"
          strokeWidth="5"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={urgent ? '#ff6a4d' : '#d9ff43'}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - ratio)}
          className="transition-[stroke-dashoffset] duration-500 ease-linear"
        />
      </svg>
      <span
        className={clsx(
          'absolute inset-0 flex items-center justify-center font-display text-[13px] font-bold tabular-nums',
          urgent ? 'text-coral' : 'text-paper',
        )}
      >
        {formatSeconds(seconds)}
      </span>
    </span>
  )
}

export function TimerBar({
  seconds,
  total,
  className,
}: {
  seconds: number
  total: number
  className?: string
}) {
  const ratio = Math.max(0, Math.min(1, seconds / Math.max(1, total)))
  const urgent = seconds <= 10
  return (
    <div
      className={clsx('h-1.5 w-full overflow-hidden rounded-full bg-white/10', className)}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={seconds}
    >
      <div
        className={clsx(
          'h-full rounded-full transition-[width] duration-500 ease-linear',
          urgent ? 'bg-coral' : 'bg-lime',
        )}
        style={{ width: `${ratio * 100}%` }}
      />
    </div>
  )
}
