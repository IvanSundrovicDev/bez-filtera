import { useCallback, useEffect, useRef, useState } from 'react'
import {
  getGameState,
  joinGame,
  peekGame,
  sessionFromRpc,
  ApiError,
} from '../lib/api'
import { clearSession, getSession, saveSession } from '../lib/storage'
import { supabase } from '../lib/supabase'
import type { GameSnapshot, PeekInfo, PlayerSession } from '../lib/types'

export type RoomStatus = 'loading' | 'join' | 'ready' | 'missing' | 'error'

function messageOf(error: unknown) {
  if (error instanceof ApiError) return error.message
  if (error instanceof Error) return error.message
  return 'Nešto je pošlo po zlu.'
}

function isSessionError(message: string) {
  const m = message.toLowerCase()
  return (
    m.includes('ne prepoznaje') ||
    m.includes('nisi aktivan') ||
    m.includes('nedostaje sesija')
  )
}

export function useGameRoom(code: string) {
  const [status, setStatus] = useState<RoomStatus>('loading')
  const [session, setSession] = useState<PlayerSession | null>(null)
  const [snapshot, setSnapshot] = useState<GameSnapshot | null>(null)
  const [peek, setPeek] = useState<PeekInfo | null>(null)
  const [bootError, setBootError] = useState<string | null>(null)
  const [connectionIssue, setConnectionIssue] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const sessionRef = useRef<PlayerSession | null>(null)

  useEffect(() => {
    sessionRef.current = session
  }, [session])

  useEffect(() => {
    let cancelled = false

    async function boot() {
      setBootError(null)
      if (!/^\d{5}$/.test(code)) {
        setStatus('missing')
        return
      }

      const stored = getSession(code)
      if (stored) {
        setSession(stored)
        try {
          const state = await getGameState(code, stored.token)
          if (cancelled) return
          setSnapshot(state)
          setStatus('ready')
          return
        } catch (error) {
          const message = messageOf(error)
          if (isSessionError(message)) {
            try {
              const result = await joinGame(code, stored.name, stored.token)
              const nextSession = sessionFromRpc(result)
              saveSession(nextSession)
              if (cancelled) return
              setSession(nextSession)
              const state = await getGameState(code, nextSession.token)
              if (cancelled) return
              setSnapshot(state)
              setStatus('ready')
              return
            } catch (rejoinError) {
              const rejoinMessage = messageOf(rejoinError)
              let info: PeekInfo | null = null
              try {
                info = await peekGame(code)
              } catch {
                /* ignore */
              }
              if (cancelled) return
              setPeek(info)
              setBootError(rejoinMessage)
              if (!info) {
                clearSession(code)
                setStatus('missing')
              } else {
                setStatus('join')
              }
              return
            }
          }

          if (message.toLowerCase().includes('ne postoji')) {
            clearSession(code)
            if (!cancelled) setStatus('missing')
            return
          }

          if (!cancelled) {
            setBootError(message)
            setStatus('error')
          }
          return
        }
      }

      try {
        const info = await peekGame(code)
        if (cancelled) return
        setPeek(info)
        setStatus(info ? 'join' : 'missing')
      } catch (error) {
        if (cancelled) return
        setBootError(messageOf(error))
        setStatus('error')
      }
    }

    void boot()
    return () => {
      cancelled = true
    }
  }, [code, reloadKey])

  const refresh = useCallback(async () => {
    const current = sessionRef.current
    if (!current) return
    try {
      const state = await getGameState(code, current.token)
      setSnapshot(state)
      setConnectionIssue(false)
    } catch {
      setConnectionIssue(true)
    }
  }, [code])

  useEffect(() => {
    if (!session) return
    let disposed = false
    let refreshTimer: number | undefined

    const schedule = () => {
      window.clearTimeout(refreshTimer)
      refreshTimer = window.setTimeout(() => {
        if (!disposed) void refresh()
      }, 90)
    }

    const channel = supabase
      .channel(`game:${code}`, { config: { broadcast: { self: false } } })
      .on('broadcast', { event: 'update' }, schedule)
      .subscribe((channelStatus) => {
        if (channelStatus === 'SUBSCRIBED' && !disposed) void refresh()
      })

    const poll = window.setInterval(() => {
      if (document.visibilityState === 'visible') void refresh()
    }, 30_000)

    const onVisibility = () => {
      if (document.visibilityState === 'visible') void refresh()
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      disposed = true
      window.clearTimeout(refreshTimer)
      window.clearInterval(poll)
      document.removeEventListener('visibilitychange', onVisibility)
      void supabase.removeChannel(channel)
    }
  }, [code, session, refresh])

  const join = useCallback(
    async (name: string) => {
      const stored = getSession(code)
      const result = await joinGame(code, name, stored?.token)
      const nextSession = sessionFromRpc(result)
      saveSession(nextSession)
      setSession(nextSession)
      const state = await getGameState(code, nextSession.token)
      setSnapshot(state)
      setStatus('ready')
      setBootError(null)
      return nextSession
    },
    [code],
  )

  const forgetSession = useCallback(() => {
    clearSession(code)
    setSession(null)
    setSnapshot(null)
  }, [code])

  const retry = useCallback(() => {
    setStatus('loading')
    setReloadKey((key) => key + 1)
  }, [])

  return {
    status,
    session,
    snapshot,
    peek,
    bootError,
    connectionIssue,
    refresh,
    join,
    retry,
    forgetSession,
  }
}
