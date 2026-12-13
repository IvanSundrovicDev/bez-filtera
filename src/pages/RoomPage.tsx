import { DoorClosed, Home, Loader2, RefreshCw, SkipForward, WifiOff } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  judgeVote,
  leaveGame,
  nextRound,
  rematch,
  skipRound,
  startGame,
  submitAnswer,
  syncPhase,
  updateSettings,
} from '../lib/api'
import { JUDGE_SECONDS, type CreateGameSettings } from '../lib/types'
import { getName, setName as saveName } from '../lib/storage'
import { useGameRoom } from '../hooks/useGameRoom'
import { useCountdown } from '../hooks/useCountdown'
import { Button } from '../components/Button'
import { Logo } from '../components/Logo'
import { Modal } from '../components/Modal'
import { useToast } from '../components/Toast'
import { AnswerView } from '../components/room/AnswerView'
import { FinishedView } from '../components/room/FinishedView'
import { JoinRoom } from '../components/room/JoinRoom'
import { JudgingView } from '../components/room/JudgingView'
import { LobbyView } from '../components/room/LobbyView'
import { ResultsView } from '../components/room/ResultsView'
import { RoomHeader } from '../components/room/RoomHeader'

function messageOf(error: unknown) {
  return error instanceof Error ? error.message : 'Nešto je pošlo po zlu.'
}

export function RoomPage() {
  const { code = '' } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const room = useGameRoom(code)
  const session = room.session
  const snapshot = room.snapshot
  const [pending, setPending] = useState<string | null>(null)
  const [confirmAction, setConfirmAction] = useState<'leave' | 'skip' | null>(null)

  const phase = snapshot?.game.phase
  const roundNumber = snapshot?.game.roundNumber
  const deadline = snapshot?.game.phaseEndsAt ?? null
  const timerTotal =
    snapshot === null ? JUDGE_SECONDS : phase === 'answering' ? snapshot.game.roundDuration : JUDGE_SECONDS
  const { seconds } = useCountdown(deadline, snapshot?.serverNow, timerTotal)
  const atZero = seconds <= 0
  const refreshRoom = room.refresh

  useEffect(() => {
    if (!phase) return
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [phase, roundNumber])

  useEffect(() => {
    if (!phase || !session || !deadline) return
    if (!atZero) return
    if (phase !== 'answering' && phase !== 'judging') return

    let cancelled = false
    let attempts = 0
    let timer: number | undefined

    const progress = async () => {
      if (cancelled) return
      attempts += 1
      try {
        await syncPhase(code, session.token)
      } catch {
        /* mreža može zapeti; pokušavamo ponovno */
      }
      if (cancelled) return
      await refreshRoom()
      if (!cancelled && attempts < 3) {
        timer = window.setTimeout(() => void progress(), 1600)
      }
    }

    timer = window.setTimeout(() => void progress(), 300)
    return () => {
      cancelled = true
      if (timer) window.clearTimeout(timer)
    }
  }, [atZero, deadline, phase, code, session, refreshRoom])

  const action = async (key: string, task: () => Promise<unknown>) => {
    if (pending) return false
    setPending(key)
    try {
      await task()
      await room.refresh()
      return true
    } catch (error) {
      toast(messageOf(error), 'error')
      return false
    } finally {
      setPending(null)
    }
  }

  const handleJoin = async (name: string) => {
    const joined = await room.join(name)
    saveName(name)
    toast(`Ušao si u sobu, ${name}.`, 'success')
    return joined
  }

  const handleStart = async (settings: CreateGameSettings) => {
    if (!session) return
    await action('start', async () => {
      await updateSettings(code, session.token, settings)
      await startGame(code, session.token)
    })
  }

  const handleSaveSettings = async (settings: CreateGameSettings) => {
    if (!session) return
    const ok = await action('settings', () => updateSettings(code, session.token, settings))
    if (ok) toast('Postavke sobe su spremljene.', 'success')
  }

  const handleAnswer = async (text: string) => {
    if (!session) return false
    return action('answer', () => submitAnswer(code, session.token, text))
  }

  const handleVote = async (answerId: number) => {
    if (!session) return
    await action('vote', () => judgeVote(code, session.token, answerId))
  }

  const handleNextRound = async () => {
    if (!session) return
    await action('next', () => nextRound(code, session.token))
  }

  const handleRematch = async () => {
    if (!session) return
    await action('rematch', () => rematch(code, session.token))
  }

  const handleSkip = async () => {
    setConfirmAction(null)
    if (!session) return
    const ok = await action('skip', () => skipRound(code, session.token))
    if (ok) toast('Runda je preskočena.', 'info')
  }

  const handleLeave = async () => {
    setConfirmAction(null)
    if (pending) return
    setPending('leave')
    if (session) {
      try {
        await leaveGame(code, session.token)
      } catch {
        /* i ako mreža zapne, lokalno izlazimo */
      }
    }
    room.forgetSession()
    navigate('/')
  }

  if (room.status === 'loading') {
    return <RoomFallback loading />
  }

  if (room.status === 'missing') {
    return (
      <RoomFallback
        title="Soba ne postoji."
        description={`Kod ${code || '—'} ne vodi nikamo. Provjeri poveznicu ili pitaj domaćina za novi kod.`}
        icon={<DoorClosed className="size-6 text-coral" />}
        actionHref="/"
        actionLabel="Natrag na početnu"
      />
    )
  }

  if (room.status === 'error') {
    return (
      <RoomFallback
        title="Veza je zapela."
        description={room.bootError ?? 'Ne mogu dohvatiti sobu. Provjeri internet i pokušaj ponovno.'}
        icon={<WifiOff className="size-6 text-coral" />}
        onRetry={room.retry}
      />
    )
  }

  if (room.status === 'join') {
    return (
      <JoinRoom
        code={code}
        peek={room.peek}
        initialError={room.bootError}
        onJoin={handleJoin}
      />
    )
  }

  if (!snapshot || !session) {
    return <RoomFallback loading />
  }

  const sharedProps = { snapshot, seconds, total: timerTotal, pending }

  return (
    <div className="min-h-dvh">
      <RoomHeader
        code={snapshot.game.code}
        game={snapshot.game}
        name={snapshot.you.name || getName()}
        onLeave={() => setConfirmAction('leave')}
      />

      {room.connectionIssue ? (
        <div className="border-b border-coral/20 bg-coral/10 px-4 py-2 text-center text-[11px] text-coral">
          Veza je nestabilna. Pokušavamo se sinkronizirati u pozadini…
        </div>
      ) : null}

      {snapshot.game.phase === 'lobby' ? (
        <LobbyView
          snapshot={snapshot}
          pending={pending}
          onStart={handleStart}
          onSaveSettings={handleSaveSettings}
        />
      ) : snapshot.game.phase === 'answering' ? (
        <AnswerView
          {...sharedProps}
          onSubmit={handleAnswer}
          onRequestSkip={() => setConfirmAction('skip')}
        />
      ) : snapshot.game.phase === 'judging' ? (
        <JudgingView
          {...sharedProps}
          onVote={handleVote}
          onRequestSkip={() => setConfirmAction('skip')}
        />
      ) : snapshot.game.phase === 'results' ? (
        <ResultsView snapshot={snapshot} pending={pending} onNextRound={handleNextRound} />
      ) : (
        <FinishedView snapshot={snapshot} pending={pending} onRematch={handleRematch} />
      )}

      <Modal
        open={confirmAction === 'leave'}
        onClose={() => setConfirmAction(null)}
        title="Napustiti sobu?"
        description={
          snapshot.game.status === 'playing'
            ? 'Tvoj lik ispada iz trenutne igre. Možeš se vratiti samo novim pridruživanjem u lobiju.'
            : 'Sesija na ovom uređaju bit će izbrisana. Za povratak ćeš trebati kod sobe.'
        }
        maxWidth="sm"
        dismissible={pending !== 'leave'}
      >
        <div className="flex flex-col gap-2">
          <Button
            variant="danger"
            size="lg"
            fullWidth
            loading={pending === 'leave'}
            onClick={() => void handleLeave()}
          >
            Da, izlazim
          </Button>
          <Button
            variant="ghost"
            fullWidth
            onClick={() => setConfirmAction(null)}
            disabled={pending === 'leave'}
          >
            Ostajem
          </Button>
        </div>
      </Modal>

      <Modal
        open={confirmAction === 'skip'}
        onClose={() => setConfirmAction(null)}
        title="Preskočiti rundu?"
        description="Nijedan odgovor neće dobiti bod. Runda se zatvara i domaćin može pokrenuti sljedeću. Sudac se i dalje mijenja."
        maxWidth="sm"
        dismissible={pending !== 'skip'}
      >
        <div className="flex flex-col gap-2">
          <Button
            variant="danger"
            size="lg"
            fullWidth
            loading={pending === 'skip'}
            onClick={() => void handleSkip()}
            iconLeft={pending !== 'skip' ? <SkipForward className="size-4" /> : undefined}
          >
            Preskoči rundu
          </Button>
          <Button
            variant="ghost"
            fullWidth
            onClick={() => setConfirmAction(null)}
            disabled={pending === 'skip'}
          >
            Odustani
          </Button>
        </div>
      </Modal>
    </div>
  )
}

function RoomFallback({
  loading = false,
  title,
  description,
  icon,
  actionHref,
  actionLabel,
  onRetry,
}: {
  loading?: boolean
  title?: string
  description?: string
  icon?: ReactNode
  actionHref?: string
  actionLabel?: string
  onRetry?: () => void
}) {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 size-[520px] -translate-x-1/2 -translate-y-1/3 rounded-full bg-lime/[0.05] blur-3xl"
      />
      <header className="container-px relative flex h-20 items-center">
        <Link to="/" aria-label="Početna">
          <Logo />
        </Link>
      </header>
      <main className="container-px relative flex flex-1 items-center justify-center pb-20">
        {loading ? (
          <div className="flex flex-col items-center text-center">
            <div className="relative flex size-16 items-center justify-center">
              <span className="absolute inset-0 animate-ping rounded-full bg-lime/15" />
              <Loader2 className="size-6 animate-spin text-lime" />
            </div>
            <p className="mt-5 text-sm font-medium">Pripremamo sobu…</p>
            <p className="mt-1 text-xs text-muted">Samo trenutak, dižemo stol.</p>
          </div>
        ) : (
          <div className="card-elevated w-full max-w-md p-6 text-center sm:p-8">
            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl border border-line bg-ink-card">
              {icon}
            </div>
            <h1 className="display-lg mt-5 text-3xl">{title}</h1>
            <p className="mt-3 text-sm leading-relaxed text-muted">{description}</p>
            <div className="mt-6 flex flex-col gap-2">
              {onRetry ? (
                <Button onClick={onRetry} iconLeft={<RefreshCw className="size-4" />} fullWidth>
                  Pokušaj ponovno
                </Button>
              ) : null}
              <Link
                to={actionHref ?? '/'}
                className={
                  onRetry
                    ? 'inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-line px-5 text-sm font-semibold transition hover:border-paper/35 hover:bg-white/[0.04]'
                    : 'inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-lime px-5 text-sm font-semibold text-ink transition hover:bg-lime-dark'
                }
              >
                <Home className="size-4" />
                {actionLabel ?? 'Početna'}
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
