import clsx from 'clsx'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={clsx('shrink-0', className)}
      role="img"
      aria-label="Bez Filtera"
    >
      <rect width="64" height="64" rx="16" fill="#0c0c0e" />
      <path
        d="M15 16h34a7 7 0 0 1 7 7v19a7 7 0 0 1-7 7H34l-9 8v-8H15a7 7 0 0 1-7-7V23a7 7 0 0 1 7-7Z"
        fill="#d9ff43"
      />
      <path
        d="M31.9 24.5 35 33l8.5.2-6.8 5 2.4 8.2-7.2-4.6-7.2 4.6 2.4-8.2-6.8-5L29 33l2.9-8.5Z"
        fill="#0c0c0e"
      />
      <path d="M10 55 54 9" stroke="#ff6a4d" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

export function Logo({
  size = 'md',
  className,
  markClassName,
}: {
  size?: 'sm' | 'md' | 'lg'
  className?: string
  markClassName?: string
}) {
  const markSize = size === 'lg' ? 'size-11' : size === 'sm' ? 'size-7' : 'size-9'
  const textSize = size === 'lg' ? 'text-[26px]' : size === 'sm' ? 'text-lg' : 'text-[22px]'

  return (
    <span className={clsx('inline-flex items-center gap-2.5', className)}>
      <LogoMark className={clsx(markSize, markClassName)} />
      <span
        className={clsx(
          'font-display font-extrabold leading-none tracking-[-0.055em] text-paper',
          textSize,
        )}
      >
        bez filtera<span className="text-coral">.</span>
      </span>
    </span>
  )
}
