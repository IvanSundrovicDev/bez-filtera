import clsx from 'clsx'

const PALETTE = [
  'bg-lime text-ink',
  'bg-coral text-ink',
  'bg-grape text-ink',
  'bg-sky text-ink',
  'bg-paper text-ink',
]

function hashName(name: string) {
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) % 997
  return hash
}

const sizes = {
  xs: 'size-7 text-[11px]',
  sm: 'size-9 text-sm',
  md: 'size-11 text-base',
  lg: 'size-14 text-lg',
  xl: 'size-20 text-2xl',
}

export function PlayerAvatar({
  name,
  size = 'md',
  className,
  ring = false,
  muted = false,
}: {
  name: string
  size?: keyof typeof sizes
  className?: string
  ring?: boolean
  muted?: boolean
}) {
  const initial = Array.from(name.trim())[0]?.toUpperCase() ?? '?'
  const palette = PALETTE[hashName(name) % PALETTE.length]

  return (
    <span
      aria-hidden
      className={clsx(
        'inline-flex shrink-0 select-none items-center justify-center rounded-full font-display font-bold leading-none',
        sizes[size],
        muted ? 'bg-line text-muted' : palette,
        ring && 'ring-2 ring-paper ring-offset-2 ring-offset-ink-soft',
        className,
      )}
    >
      {initial}
    </span>
  )
}
