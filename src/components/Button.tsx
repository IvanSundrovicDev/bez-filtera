import clsx from 'clsx'
import { Loader2 } from 'lucide-react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger' | 'ink' | 'onlight'
type Size = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
  fullWidth?: boolean
  iconRight?: ReactNode
  iconLeft?: ReactNode
}

const base =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:border-line disabled:bg-white/[0.045] disabled:text-muted/65 disabled:shadow-none disabled:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime active:scale-[0.98]'

const variants: Record<Variant, string> = {
  primary: 'bg-lime text-ink hover:bg-lime-dark shadow-[0_0_0_0_rgba(217,255,67,0)] hover:shadow-[0_8px_40px_-8px_rgba(217,255,67,0.45)]',
  secondary: 'bg-paper text-ink hover:bg-white',
  outline: 'border border-line bg-transparent text-paper hover:border-paper/35 hover:bg-white/[0.04]',
  ghost: 'bg-transparent text-paper hover:bg-white/[0.06]',
  danger: 'border border-coral/30 bg-coral/10 text-coral hover:bg-coral/20',
  ink: 'bg-ink text-paper hover:bg-ink-soft',
  onlight: 'border border-ink/20 bg-transparent text-ink hover:bg-ink/[0.06]',
}

const sizes: Record<Size, string> = {
  sm: 'h-9 px-4 text-[13px]',
  md: 'h-11 px-5 text-sm',
  lg: 'h-14 px-7 text-[15px]',
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  iconLeft,
  iconRight,
  className,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={clsx(base, variants[variant], sizes[size], fullWidth && 'w-full', className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : iconLeft}
      {children}
      {!loading && iconRight}
    </button>
  )
}

export function IconButton({
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  return (
    <button
      className={clsx(
        'inline-flex size-10 items-center justify-center rounded-full border border-line bg-ink-soft text-paper transition hover:border-paper/30 hover:bg-white/[0.06] disabled:opacity-50',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
