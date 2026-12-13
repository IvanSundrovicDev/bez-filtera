export type PackId =
  | 'mix'
  | 'slavni'
  | 'sport'
  | 'film'
  | 'muzika'
  | 'internet'
  | 'veze'
  | 'balkan'
  | 'hrana'
  | 'zivot'

export interface Pack {
  id: PackId
  name: string
  emoji: string
  description: string
  accent: string
}

export interface Question {
  id: string
  pack: PackId
  text: string
}

export type GameStatus = 'lobby' | 'playing' | 'finished'
export type Phase = 'lobby' | 'answering' | 'judging' | 'results' | 'finished'

export interface Player {
  id: string
  name: string
  score: number
  isHost: boolean
  isJudge: boolean
  isOnline: boolean
}

export interface GameInfo {
  code: string
  status: GameStatus
  phase: Phase
  roundNumber: number
  roundLimit: number | null
  roundDuration: number
  packs: PackId[]
  judgeId: string | null
  phaseEndsAt: string | null
  createdAt: string
}

export interface Answer {
  id: number
  text: string
  playerId?: string
  playerName?: string
  isWinner?: boolean
}

export interface Winner {
  playerId: string
  playerName: string
  answerId: number
  answerText: string
}

export interface GameSnapshot {
  game: GameInfo
  you: {
    id: string
    name: string
    isHost: boolean
    isJudge: boolean
    hasAnswered: boolean
    answerText: string | null
  }
  question: { id: string; text: string } | null
  players: Player[]
  answers: Answer[]
  winner: Winner | null
  submissionsCount: number
  serverNow: string
}

export interface PeekInfo {
  code: string
  status: GameStatus
  playerCount: number
  roundLimit: number | null
  roundDuration: number
  packs: PackId[]
  hostName: string
}

export interface PlayerSession {
  code: string
  playerId: string
  token: string
  name: string
}

export interface CreateGameSettings {
  roundLimit: number | null
  roundDuration: number
  packs: PackId[]
}

export interface RpcSession {
  code: string
  playerId: string
  token: string
  name: string
}

export const MIN_PLAYERS = 3
export const MAX_PLAYERS = 12
export const MAX_ANSWER_LENGTH = 240
export const NAME_MAX_LENGTH = 20
export const JUDGE_SECONDS = 90

export const ROUND_LIMITS: { value: number | null; label: string }[] = [
  { value: null, label: 'Bez ograničenja' },
  { value: 5, label: '5 rundi' },
  { value: 10, label: '10 rundi' },
  { value: 15, label: '15 rundi' },
  { value: 20, label: '20 rundi' },
  { value: 30, label: '30 rundi' },
]

export const ROUND_DURATIONS: { value: number; label: string; short: string }[] = [
  { value: 45, label: '45 sekundi', short: '45 s' },
  { value: 60, label: '1 minuta', short: '1 min' },
  { value: 90, label: '1,5 minuta', short: '1,5 min' },
  { value: 120, label: '2 minute', short: '2 min' },
  { value: 180, label: '3 minute', short: '3 min' },
]
