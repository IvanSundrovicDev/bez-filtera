import { isSupabaseConfigured, supabase } from './supabase'
import type {
  CreateGameSettings,
  GameSnapshot,
  PeekInfo,
  PlayerSession,
  RpcSession,
} from './types'

export class ApiError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ApiError'
  }
}

function normalize(message: string): string {
  const m = message.toLowerCase()
  if (m.includes('failed to fetch') || m.includes('networkerror') || m.includes('load failed')) {
    return 'Veza je pukla. Provjeri internet i pokušaj ponovno.'
  }
  if (m.includes('supabase') && m.includes('not configured')) {
    return 'Supabase nije povezan s aplikacijom.'
  }
  return message
}

async function rpc<T>(fn: string, params: Record<string, unknown>): Promise<T> {
  if (!isSupabaseConfigured) {
    throw new ApiError('Igra još nije povezana s bazom. Dodaj Supabase ključeve u okruženje.')
  }

  const { data, error } = await supabase.rpc(fn, params)
  if (error) throw new ApiError(normalize(error.message))
  return data as T
}

export function createGame(name: string, settings: CreateGameSettings): Promise<RpcSession> {
  return rpc<RpcSession>('create_game', {
    p_name: name,
    p_round_limit: settings.roundLimit,
    p_round_duration: settings.roundDuration,
    p_packs: settings.packs,
  })
}

export function joinGame(code: string, name: string, token?: string): Promise<RpcSession> {
  return rpc<RpcSession>('join_game', {
    p_code: code,
    p_name: name,
    p_token: token ?? null,
  })
}

export function peekGame(code: string): Promise<PeekInfo | null> {
  return rpc<PeekInfo | null>('peek_game', { p_code: code })
}

export function getGameState(code: string, token: string): Promise<GameSnapshot> {
  return rpc<GameSnapshot>('get_game_state', { p_code: code, p_token: token })
}

export function updateSettings(
  code: string,
  token: string,
  settings: CreateGameSettings,
): Promise<void> {
  return rpc<void>('update_settings', {
    p_code: code,
    p_token: token,
    p_round_limit: settings.roundLimit,
    p_round_duration: settings.roundDuration,
    p_packs: settings.packs,
  })
}

export function startGame(code: string, token: string): Promise<void> {
  return rpc<void>('start_game', { p_code: code, p_token: token })
}

export function submitAnswer(code: string, token: string, text: string): Promise<void> {
  return rpc<void>('submit_answer', { p_code: code, p_token: token, p_text: text })
}

export function syncPhase(code: string, token: string): Promise<void> {
  return rpc<void>('sync_phase', { p_code: code, p_token: token })
}

export function judgeVote(code: string, token: string, answerId: number): Promise<void> {
  return rpc<void>('judge_vote', {
    p_code: code,
    p_token: token,
    p_answer_id: answerId,
  })
}

export function nextRound(code: string, token: string): Promise<void> {
  return rpc<void>('next_round', { p_code: code, p_token: token })
}

export function skipRound(code: string, token: string): Promise<void> {
  return rpc<void>('skip_round', { p_code: code, p_token: token })
}

export function rematch(code: string, token: string): Promise<void> {
  return rpc<void>('rematch', { p_code: code, p_token: token })
}

export function leaveGame(code: string, token: string): Promise<void> {
  return rpc<void>('leave_game', { p_code: code, p_token: token })
}

export function sessionFromRpc(result: RpcSession): PlayerSession {
  return {
    code: result.code,
    playerId: result.playerId,
    token: result.token,
    name: result.name,
  }
}
