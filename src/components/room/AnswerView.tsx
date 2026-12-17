import { CheckCircle2, Loader2, Send, SkipForward, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '../Button'
import { QuestionCard } from './QuestionCard'
import { RoundStatusBar } from './RoundStatusBar'
import { Scoreboard } from './Scoreboard'
import type { GameSnapshot } from '../../lib/types'

export function AnswerView({
  snapshot,
  seconds,
  total,
  pending,
  onSubmit,
  onRequestSkip,
}: {
  snapshot: GameSnapshot
  seconds: number
  total: number
  pending: string | null
  onSubmit: (text: string) => Promise<boolean>
  onRequestSkip: () => void
}) {
  const game = snapshot.game
  const question = snapshot.question
  const isJudge = snapshot.you.isJudge
  const judge = snapshot.players.find((player) => player.id === game.judgeId)
  const answerers = Math.max(0, snapshot.players.length - 1)
  const expired = seconds <= 0

  if (!question) return null

  return (
    <div className="container-px py-5 sm:py-7">
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-4">
          <RoundStatusBar
            game={game}
            judgeName={judge?.name ?? 'Sudac'}
            isJudge={isJudge}
            seconds={seconds}
            total={total}
          />
          <QuestionCard
            questionId={question.id}
            text={question.text}
            hint={isJudge ? 'Sudac ne piše odgovor' : 'Napiši najgori odgovor'}
          />

          {isJudge ? (
            <WaitingPanel
              title="Odgovori stižu."
              description="Kad se svi jave, otvorit će ti se kartice. Ti samo čekaš i smiješ se."
              count={snapshot.submissionsCount}
              total={answerers}
              accent="coral"
            />
          ) : snapshot.you.hasAnswered ? (
            <SubmittedPanel
              answer={snapshot.you.answerText ?? ''}
              count={snapshot.submissionsCount}
              total={answerers}
            />
          ) : (
            <AnswerForm
              draftKey={`bf_draft_${game.code}_${game.roundNumber}`}
              seconds={seconds}
              pending={pending === 'answer'}
              onSubmit={onSubmit}
              placeholder={
                question.text.includes('______')
                  ? 'Upiši što ide u prazninu…'
                  : 'Upiši odgovor koji ne bi rekao naglas…'
              }
            />
          )}

          {expired && !snapshot.you.hasAnswered && !isJudge ? (
            <p className="rounded-2xl border border-coral/25 bg-coral/10 px-4 py-3 text-xs text-coral">
              Vrijeme je isteklo. Odgovori se zaključavaju.
            </p>
          ) : null}
        </div>

        <aside className="space-y-3 lg:sticky lg:top-24">
          <Scoreboard players={snapshot.players} youId={snapshot.you.id} />
          {snapshot.you.isHost ? (
            <button
              type="button"
              onClick={onRequestSkip}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-line px-4 py-3 text-[11px] font-medium text-muted transition hover:border-coral/30 hover:text-coral"
            >
              <SkipForward className="size-3.5" /> Preskoči rundu
            </button>
          ) : null}
        </aside>
      </div>
    </div>
  )
}

function AnswerForm({
  draftKey,
  seconds,
  pending,
  onSubmit,
  placeholder,
}: {
  draftKey: string
  seconds: number
  pending: boolean
  onSubmit: (text: string) => Promise<boolean>
  placeholder: string
}) {
  const [text, setText] = useState(() => {
    try {
      return sessionStorage.getItem(draftKey) ?? ''
    } catch {
      return ''
    }
  })

  useEffect(() => {
    try {
      if (text) sessionStorage.setItem(draftKey, text)
      else sessionStorage.removeItem(draftKey)
    } catch {
      /* ignore */
    }
  }, [draftKey, text])

  const canSend = text.trim().length > 0 && seconds > 0 && !pending

  const submit = async () => {
    if (!canSend) return
    const ok = await onSubmit(text.trim())
    if (ok) {
      try {
        sessionStorage.removeItem(draftKey)
      } catch {
        /* ignore */
      }
    }
  }

  return (
    <section className="rounded-[26px] border border-line bg-ink-soft p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor="answer" className="text-[13px] font-semibold">
          Tvoj odgovor
        </label>
        <span className="text-[10px] uppercase tracking-wider text-muted/60">
          najviše 240 znakova
        </span>
      </div>

      <textarea
        id="answer"
        value={text}
        onChange={(event) => setText(event.target.value.slice(0, 240))}
        onKeyDown={(event) => {
          if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
            event.preventDefault()
            void submit()
          }
        }}
        maxLength={240}
        rows={4}
        autoFocus
        disabled={pending || seconds <= 0}
        placeholder={placeholder}
        className="mt-3 min-h-[132px] w-full resize-none rounded-2xl border border-line bg-ink-card px-4 py-3.5 text-[15px] leading-relaxed text-paper placeholder:text-muted/45 focus:border-lime disabled:opacity-60"
      />

      <div className="mt-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 text-[10px] text-muted/50">
          <Sparkles className="size-3 text-lime" />
          Kratko je smiješno. Bez uvijanja.
        </div>
        <span className="text-[11px] tabular-nums text-muted/50">{text.length}/240</span>
      </div>

      <div className="mt-4 flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="hidden text-[10px] text-muted/50 sm:block">
          ⌘ / Ctrl + Enter šalje odgovor
        </p>
        <Button
          onClick={() => void submit()}
          loading={pending}
          disabled={!canSend}
          iconLeft={!pending ? <Send className="size-4" /> : undefined}
        >
          Pošalji odgovor
        </Button>
      </div>
    </section>
  )
}

function SubmittedPanel({
  answer,
  count,
  total,
}: {
  answer: string
  count: number
  total: number
}) {
  return (
    <section className="rounded-[26px] border border-lime/25 bg-lime/[0.06] p-5">
      <div className="flex items-center gap-2 text-sm font-semibold text-lime">
        <CheckCircle2 className="size-5" />
        Odgovor je zaključan.
      </div>
      <blockquote className="mt-3 break-words rounded-2xl bg-ink-card/70 p-4 text-[15px] leading-relaxed text-paper/90">
        „{answer}“
      </blockquote>
      <div className="mt-4 flex items-center gap-2 text-[11px] text-muted">
        <Loader2 className="size-3.5 animate-spin text-lime" />
        Čekamo ostale — {count} / {total} odgovora
      </div>
    </section>
  )
}

function WaitingPanel({
  title,
  description,
  count,
  total,
  accent = 'lime',
}: {
  title: string
  description: string
  count: number
  total: number
  accent?: 'lime' | 'coral'
}) {
  const dotsColor = accent === 'coral' ? 'bg-coral' : 'bg-lime'

  return (
    <section className="rounded-[26px] border border-line bg-ink-soft p-5 sm:p-6">
      <div className="flex items-start gap-4">
        <div className="flex items-center gap-1 pt-1">
          {[0, 1, 2].map((index) => (
            <span
              key={index}
              className={`size-1.5 animate-pulse-soft rounded-full ${dotsColor}`}
              style={{ animationDelay: `${index * 0.18}s` }}
            />
          ))}
        </div>
        <div className="min-w-0">
          <h2 className="font-display text-lg font-bold tracking-[-0.02em]">{title}</h2>
          <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{description}</p>
          <div className="mt-4 flex items-center gap-3">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-lime transition-[width] duration-500"
                style={{ width: `${total > 0 ? Math.min(100, (count / total) * 100) : 0}%` }}
              />
            </div>
            <span className="text-[11px] tabular-nums text-muted">
              {count} / {total} odgovora
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
