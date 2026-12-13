import { AlertTriangle, CheckCircle2, Info } from 'lucide-react'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'

type ToastKind = 'success' | 'error' | 'info'
type Notify = (message: string, kind?: ToastKind) => void

interface ToastItem {
  id: number
  message: string
  kind: ToastKind
}

const ToastContext = createContext<Notify>(() => {})

export function useToast() {
  return useContext(ToastContext)
}

const icons = {
  success: CheckCircle2,
  error: AlertTriangle,
  info: Info,
}

const colors = {
  success: 'text-lime',
  error: 'text-coral',
  info: 'text-sky',
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const counter = useRef(0)
  const timers = useRef<number[]>([])

  const dismiss = useCallback((id: number) => {
    setItems((current) => current.filter((item) => item.id !== id))
  }, [])

  const notify = useCallback<Notify>(
    (message, kind = 'info') => {
      const id = ++counter.current
      setItems((current) => [...current.slice(-3), { id, message, kind }])
      const timer = window.setTimeout(() => dismiss(id), 4500)
      timers.current.push(timer)
    },
    [dismiss],
  )

  const value = useMemo(() => notify, [notify])

  useEffect(() => {
    return () => {
      for (const timer of timers.current) window.clearTimeout(timer)
    }
  }, [])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-[200] flex flex-col items-center gap-2 sm:bottom-6 sm:right-6 sm:left-auto sm:items-end"
      >
        {items.map((item) => {
          const Icon = icons[item.kind]
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => dismiss(item.id)}
              className="pointer-events-auto flex w-full max-w-sm animate-pop-in items-start gap-3 rounded-2xl border border-line bg-ink-card/95 px-4 py-3 text-left shadow-2xl backdrop-blur-xl"
            >
              <Icon className={`mt-0.5 size-5 shrink-0 ${colors[item.kind]}`} />
              <span className="text-sm leading-snug text-paper">{item.message}</span>
            </button>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}
