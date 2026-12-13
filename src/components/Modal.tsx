import clsx from 'clsx'
import { X } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

interface ModalProps {
  open: boolean
  onClose: () => void
  title?: string
  eyebrow?: string
  description?: string
  children: ReactNode
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl'
  dismissible?: boolean
}

const widths = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
}

export function Modal({
  open,
  onClose,
  title,
  eyebrow,
  description,
  children,
  maxWidth = 'md',
  dismissible = true,
}: ModalProps) {
  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && dismissible) onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      document.removeEventListener('keydown', onKey)
    }
  }, [open, dismissible, onClose])

  if (!open) return null

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-black/70 p-0 backdrop-blur-md sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (dismissible && event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? 'modal-title' : undefined}
        className={clsx(
          'relative my-0 w-full animate-pop-in rounded-t-[32px] border border-line bg-ink-soft shadow-2xl sm:my-auto sm:rounded-[32px]',
          widths[maxWidth],
        )}
      >
        <div className="flex items-start justify-between gap-6 border-b border-line/70 px-6 py-5 sm:px-8 sm:py-6">
          <div>
            {eyebrow ? <p className="eyebrow mb-2">{eyebrow}</p> : null}
            {title ? (
              <h2
                id="modal-title"
                className="font-display text-2xl font-bold tracking-[-0.035em] text-balance sm:text-3xl"
              >
                {title}
              </h2>
            ) : null}
            {description ? (
              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">{description}</p>
            ) : null}
          </div>
          {dismissible ? (
            <button
              type="button"
              onClick={onClose}
              aria-label="Zatvori"
              className="-mr-1 -mt-1 flex size-9 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-white/[0.06] hover:text-paper"
            >
              <X className="size-5" />
            </button>
          ) : null}
        </div>
        <div className="max-h-[calc(100dvh-11rem)] overflow-y-auto px-6 py-5 sm:max-h-[calc(100dvh-14rem)] sm:px-8 sm:py-6">
          {children}
        </div>
      </div>
    </div>,
    document.body,
  )
}
