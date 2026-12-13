import { ArrowRight, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'
import { SAMPLE_ANSWERS, SAMPLE_QUESTIONS } from '../../data/samples'
import { Button } from '../Button'
import { Logo } from '../Logo'

export function NameGate({ onDone }: { onDone: (name: string) => void }) {
  const [value, setValue] = useState('')
  const [questionIndex, setQuestionIndex] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    const interval = window.setInterval(() => {
      setQuestionIndex((index) => (index + 1) % SAMPLE_QUESTIONS.length)
    }, 4500)
    return () => window.clearInterval(interval)
  }, [])

  const submit = () => {
    const clean = value.trim().replace(/\s+/g, ' ')
    if (!clean) {
      setError('Upiši ime — makar nadimak.')
      return
    }
    if (clean.length > 20) {
      setError('Ime može imati najviše 20 znakova.')
      return
    }
    onDone(clean)
  }

  return (
    <main className="relative min-h-dvh overflow-hidden">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -top-32 left-1/2 size-[520px] -translate-x-1/2 rounded-full bg-lime/[0.06] blur-3xl" />
        <div className="absolute -bottom-40 right-[-10%] size-[460px] rounded-full bg-coral/[0.08] blur-3xl" />
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 select-none font-display text-[26vw] font-extrabold leading-none tracking-[-0.08em] text-white/[0.025]">
          BEZ
          <br />
          FILTERA
        </span>
      </div>

      <div className="relative mx-auto flex min-h-dvh w-full max-w-6xl flex-col px-5 py-6 sm:px-8">
        <Logo size="lg" className="animate-fade-in" />

        <div className="flex flex-1 items-center justify-center py-12">
          <div className="grid w-full items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="hidden lg:block">
              <div className="animate-fade-up">
                <span className="inline-flex items-center gap-2 rounded-full border border-line bg-ink-soft px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-lime">
                  <Sparkles className="size-3.5" />
                  18+ društvena igra
                </span>
                <h2 className="display-xl mt-6 text-6xl text-balance">
                  Tvoja ekipa.
                  <br />
                  Tvoja pravila.
                  <br />
                  <span className="text-lime">Nula filtera.</span>
                </h2>
                <p className="mt-6 max-w-md text-[15px] leading-relaxed text-muted">
                  Pišete odgovore koje ne biste rekli naglas. Sudac svake runde bira onaj
                  koji ga najviše slomi.
                </p>

                <div className="relative mt-12 max-w-sm">
                  <div
                    key={questionIndex}
                    className="animate-fade-up rounded-[26px] bg-paper p-6 text-ink shadow-2xl"
                  >
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink/45">
                      Pitanje s kojim počinješ
                    </p>
                    <p className="mt-3 font-display text-2xl font-bold leading-snug tracking-[-0.03em]">
                      {SAMPLE_QUESTIONS[questionIndex]}
                    </p>
                  </div>
                  <div
                    className="absolute -bottom-7 -right-4 max-w-[240px] rotate-[-4deg] rounded-2xl bg-lime px-4 py-3 text-[13px] font-medium leading-snug text-ink shadow-xl"
                    style={{ ['--tilt' as string]: '-4deg' }}
                  >
                    {SAMPLE_ANSWERS[questionIndex % SAMPLE_ANSWERS.length]}
                  </div>
                </div>
              </div>
            </div>

            <div className="mx-auto w-full max-w-md">
              <div className="card-elevated grain relative overflow-hidden p-7 sm:p-9">
                <div className="relative z-[1]">
                  <p className="eyebrow">Prvo, formalnosti</p>
                  <h1 className="display-lg mt-3 text-4xl sm:text-5xl">Kako da te zovemo?</h1>
                  <p className="mt-4 text-sm leading-relaxed text-muted">
                    Ime se pamti na ovom uređaju. Bez računa, bez registracije, bez
                    e-pošte. Samo ti i tvoja ekipa.
                  </p>

                  <form
                    className="mt-7"
                    onSubmit={(event) => {
                      event.preventDefault()
                      submit()
                    }}
                  >
                    <label htmlFor="player-name" className="mb-2 block text-xs font-medium text-paper">
                      Tvoje ime ili nadimak
                    </label>
                    <input
                      id="player-name"
                      value={value}
                      onChange={(event) => {
                        setValue(event.target.value)
                        setError('')
                      }}
                      maxLength={20}
                      autoFocus
                      autoComplete="nickname"
                      placeholder="npr. Ivana, Miki, Baba Ruža…"
                      className="h-14 w-full rounded-2xl border border-line bg-ink px-4 text-base text-paper placeholder:text-muted/50 focus:border-lime"
                    />
                    <div className="mt-1.5 flex items-center justify-between gap-3">
                      <p className="text-xs text-coral">{error}</p>
                      <span className="text-[11px] tabular-nums text-muted/60">
                        {value.length}/20
                      </span>
                    </div>

                    <Button
                      type="submit"
                      size="lg"
                      fullWidth
                      className="mt-4"
                      iconRight={<ArrowRight className="size-4" />}
                    >
                      Uđi u haos
                    </Button>
                  </form>

                  <p className="mt-5 border-t border-line/70 pt-4 text-[11px] leading-relaxed text-muted/60">
                    Nastavkom potvrđuješ da imaš 18+ i da te neće uvrijediti mokra baba,
                    politika, seks ili loše odluke tvoje ekipe.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
