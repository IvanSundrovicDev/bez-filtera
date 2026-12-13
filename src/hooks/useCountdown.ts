import { useEffect, useRef, useState } from 'react'

/**
 * Countdown prema serverskom vremenu. `serverNow` dolazi uz svaki snapshot,
 * pa klijentski sat ne mora biti točan.
 */
export function useCountdown(
  endsAt: string | null,
  serverNow: string | undefined,
  maxSeconds: number,
) {
  const [now, setNow] = useState(() => Date.now())
  const offset = useRef(0)

  useEffect(() => {
    if (!serverNow) return
    const server = Date.parse(serverNow)
    if (!Number.isNaN(server)) offset.current = server - Date.now()
  }, [serverNow])

  useEffect(() => {
    setNow(Date.now())
    if (!endsAt) return
    const interval = window.setInterval(() => setNow(Date.now()), 500)
    return () => window.clearInterval(interval)
  }, [endsAt])

  if (!endsAt) return { seconds: 0, remainingMs: 0 }

  const ends = Date.parse(endsAt)
  if (Number.isNaN(ends)) return { seconds: 0, remainingMs: 0 }

  const remainingMs = Math.max(0, ends - (now + offset.current))
  const seconds = Math.min(maxSeconds, Math.ceil(remainingMs / 1000))
  return { seconds, remainingMs }
}
