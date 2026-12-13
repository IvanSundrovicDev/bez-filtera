import type { PlayerSession } from './types'

const NAME_KEY = 'bf_name_v1'
const SESSION_KEY = 'bf_sessions_v1'
const LAST_ROOM_KEY = 'bf_last_room_v1'

type SessionMap = Record<string, PlayerSession>

function readSessions(): SessionMap {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object') return {}
    return parsed as SessionMap
  } catch {
    return {}
  }
}

export function getName(): string {
  try {
    return localStorage.getItem(NAME_KEY) ?? ''
  } catch {
    return ''
  }
}

export function setName(name: string) {
  try {
    localStorage.setItem(NAME_KEY, name.trim())
  } catch {
    /* storage can be unavailable */
  }
}

export function getSession(code: string): PlayerSession | null {
  const sessions = readSessions()
  return sessions[code] ?? null
}

export function saveSession(session: PlayerSession) {
  try {
    const sessions = readSessions()
    sessions[session.code] = session
    const entries = Object.entries(sessions)
    if (entries.length > 4) {
      const trimmed = Object.fromEntries(entries.slice(-4))
      localStorage.setItem(SESSION_KEY, JSON.stringify(trimmed))
    } else {
      localStorage.setItem(SESSION_KEY, JSON.stringify(sessions))
    }
    localStorage.setItem(LAST_ROOM_KEY, session.code)
    localStorage.setItem(NAME_KEY, session.name)
  } catch {
    /* ignore */
  }
}

export function clearSession(code: string) {
  try {
    const sessions = readSessions()
    delete sessions[code]
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessions))
    if (localStorage.getItem(LAST_ROOM_KEY) === code) localStorage.removeItem(LAST_ROOM_KEY)
  } catch {
    /* ignore */
  }
}

export function getLastRoom(): string | null {
  try {
    const code = localStorage.getItem(LAST_ROOM_KEY)
    return code && /^\d{5}$/.test(code) ? code : null
  } catch {
    return null
  }
}
