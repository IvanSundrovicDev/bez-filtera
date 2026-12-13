import { ArrowLeft, ArrowRight, Lock, Users } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PlayerAvatar } from '../Avatar'
import { Button } from '../Button'
import { CodeDisplay } from '../Code'
import { Logo } from '../Logo'
import { SettingsSummary } from '../SettingsPicker'
import { getName } from '../../lib/storage'
import type { PeekInfo } from '../../lib/types'

export function JoinRoom({
  code,
  peek,
  initialError,
  onJoin,
}: {
  code: string
  peek: PeekInfo | null
  initialError?: string | null
  onJoin: (name: string) => Promise<unknown>
}) {
  const [name, setName] = useState(() => getName())
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(initialError ?? '')

  const full = (peek?.playerCount ?? 0) >= 12
  const started = peek ? peek.status !== 'lobby' : false
  const canJoin = Boolean(peek) && !full && !started

  const submit = async () => {
    if (busy || !canJoin) return
    const clean = name.trim().replace(/\s+/g, ' ')
    if (!clean) {
      setError('Upiši ime prije ulaska.')
      return
    }
    if (clean.length > 20) {
      setError('Ime može imati najviše 20 znakova.')
      return
    }
    setBusy(true)
    setError('')
    try {
      await onJoin(clean)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ne mogu te ubaciti u sobu.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="relative min-h-dvh overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 size-[560px] -translate-x-1/2 -translate-y-1/3 rounded-full bg-lime/[0.06] blur-3xl"
      />
      <header className="container-px relative flex h-20 items-center justify-between">
        <Link to="/" aria-label="Početna">
          <Logo />
        </Link>
        <Link
          to="/"
          className="flex items-center gap-1.5 text-xs font-medium text-muted transition hover:text-paper"
        >
          <ArrowLeft className="size-3.5" /> Početna
        </Link>
      </header>

      <main className="container-px relative flex justify-center pb-16 pt-4 sm:pt-10">
        <div className="w-full max-w-md">
          <div className="card-elevated grain overflow-hidden p-6 sm:p-8">
            <div className="relative z-[1]">
              <div className="text-center">
                <p className="eyebrow">Pozivnica za sobu</p>
                <div className="mt-5 flex justify-center">
                  <CodeDisplay code={code} />
                </div>
                {peek ? (
                  <p className="mt-4 text-sm text-muted">
                    Domaćin <span className="font-semibold text-paper">{peek.hostName}</span> ·{' '}
                    {peek.playerCount} / 12 igrača
                  </p>
                ) : null}
              </div>

              {peek ? (
                <div className="mt-5 rounded-2xl border border-line bg-ink-card p-4">
                  <SettingsSummary
                    settings={{
                      roundLimit: peek.roundLimit,
                      roundDuration: peek.roundDuration,
                      packs: peek.packs,
                    }}
                  />
                </div>
              ) : (
                <div className="mt-5 h-16 animate-pulse rounded-2xl bg-ink-card" />
              )}

              {started ? (
                <div className="mt-6 rounded-2xl border border-coral/25 bg-coral/10 p-4 text-sm leading-relaxed text-coral">
                  {peek?.status === 'finished'
                    ? 'Ova igra je već završila. Domaćin može otvoriti novu rundu u istoj sobi.'
                    : 'Igra je već počela. U sobu možeš ući samo sa sesijom s uređaja na kojem si bio unutra.'}
                </div>
              ) : full ? (
                <div className="mt-6 rounded-2xl border border-coral/25 bg-coral/10 p-4 text-sm text-coral">
                  Soba je puna. Maksimalno je 12 igrača.
                </div>
              ) : (
                <form
                  className="mt-6"
                  onSubmit={(event) => {
                    event.preventDefault()
                    void submit()
                  }}
                >
                  <label htmlFor="join-name" className="mb-2 block text-xs font-medium">
                    Kako se zoveš?
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
                      <PlayerAvatar name={name || '?'} size="xs" />
                    </span>
                    <input
                      id="join-name"
                      value={name}
                      onChange={(event) => {
                        setName(event.target.value)
                        setError('')
                      }}
                      maxLength={20}
                      autoFocus
                      placeholder="Tvoje ime ili nadimak"
                      className="h-12 w-full rounded-2xl border border-line bg-ink pl-11 pr-4 text-base focus:border-lime"
                    />
                  </div>
                  <p className="mt-1.5 min-h-4 text-xs text-coral">{error}</p>
                  <Button
                    type="submit"
                    fullWidth
                    size="lg"
                    loading={busy}
                    disabled={!canJoin}
                    className="mt-2"
                    iconRight={!busy ? <ArrowRight className="size-4" /> : undefined}
                  >
                    Uđi u sobu
                  </Button>
                </form>
              )}

              {started || full ? (
                <Button
                  variant="outline"
                  fullWidth
                  className="mt-3"
                  onClick={() => {
                    window.location.href = '/'
                  }}
                >
                  Natrag na početnu
                </Button>
              ) : null}

              <div className="mt-6 flex items-center justify-center gap-4 border-t border-line/70 pt-4 text-[10px] uppercase tracking-wider text-muted/60">
                <span className="flex items-center gap-1.5">
                  <Users className="size-3" /> do 12 igrača
                </span>
                <span className="flex items-center gap-1.5">
                  <Lock className="size-3" /> privatna soba
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
