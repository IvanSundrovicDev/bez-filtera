import {
  ArrowRight,
  DoorOpen,
  Globe,
  Hash,
  Layers3,
  Pencil,
  PenLine,
  Plus,
  Share2,
  Sparkles,
  Star,
  Trophy,
  Users,
  Vote,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PlayerAvatar } from '../components/Avatar'
import { Button } from '../components/Button'
import { Logo } from '../components/Logo'
import { Modal } from '../components/Modal'
import { CreateGameModal } from '../components/home/CreateGameModal'
import { HeroArt } from '../components/home/HeroArt'
import { JoinGameModal } from '../components/home/JoinGameModal'
import { NameGate } from '../components/home/NameGate'
import { renderCardText } from '../components/CardText'
import {
  SAMPLE_BLANK,
  SAMPLE_BLANK_ANSWER,
  SAMPLE_DIRECT,
  SAMPLE_DIRECT_ANSWER,
} from '../data/samples'
import { getName, getLastRoom, setName as saveName } from '../lib/storage'
import { isSupabaseConfigured } from '../lib/supabase'
import type { PlayerSession } from '../lib/types'

const STEPS = [
  {
    icon: DoorOpen,
    title: 'Otvori sobu',
    text: 'Odaberi broj rundi i vrijeme za odgovor. Špil je jedan — sve karte se miješaju.',
    accent: 'text-lime',
  },
  {
    icon: Share2,
    title: 'Podijeli kod',
    text: 'Soba je privatna. Ekipa ulazi preko pet znamenki ili poveznice.',
    accent: 'text-sky',
  },
  {
    icon: PenLine,
    title: 'Piši bez filtera',
    text: 'Svi osim suca imaju jednu rundu da napišu najgori mogući odgovor.',
    accent: 'text-coral',
  },
  {
    icon: Vote,
    title: 'Sudac bira',
    text: 'Najsmješniji odgovor nosi bod. Svaku rundu sudi netko drugi.',
    accent: 'text-grape',
  },
]

const CURRENT_YEAR = new Date().getFullYear()

const MARQUEE = [
  '1000 crnih karata',
  '500 nadopuna',
  '500 pitanja',
  '18+ humor',
  'sudac bira',
  '3–12 igrača',
  'privatne sobe',
  'bez filtera',
]

export function HomePage() {
  const navigate = useNavigate()
  const [name, setName] = useState(() => getName())
  const [gate, setGate] = useState(() => !getName())
  const [createOpen, setCreateOpen] = useState(false)
  const [joinOpen, setJoinOpen] = useState(false)
  const [editNameOpen, setEditNameOpen] = useState(false)
  const [nameDraft, setNameDraft] = useState(name)
  const [nameError, setNameError] = useState('')
  const lastRoom = useMemo(() => getLastRoom(), [])

  const enter = (nextName: string) => {
    saveName(nextName)
    setName(nextName)
    setGate(false)
  }

  const openCreate = () => {
    if (!name) {
      setGate(true)
      return
    }
    setCreateOpen(true)
  }

  const openJoin = () => {
    if (!name) {
      setGate(true)
      return
    }
    setJoinOpen(true)
  }

  const goToRoom = (session: PlayerSession) => {
    setCreateOpen(false)
    setJoinOpen(false)
    navigate(`/soba/${session.code}`)
  }

  const saveNameEdit = () => {
    const clean = nameDraft.trim().replace(/\s+/g, ' ')
    if (!clean) {
      setNameError('Ime ne može biti prazno.')
      return
    }
    if (clean.length > 20) {
      setNameError('Ime može imati najviše 20 znakova.')
      return
    }
    saveName(clean)
    setName(clean)
    setEditNameOpen(false)
    setNameError('')
  }

  if (gate) return <NameGate onDone={enter} />

  return (
    <div className="min-h-dvh overflow-x-hidden">
      {!isSupabaseConfigured ? (
        <div className="border-b border-coral/20 bg-coral/10 px-4 py-2 text-center text-[11px] text-coral">
          Baza još nije povezana. Dodaj <code className="font-semibold">VITE_SUPABASE_URL</code> i{' '}
          <code className="font-semibold">VITE_SUPABASE_PUBLISHABLE_KEY</code> u okruženje.
        </div>
      ) : null}

      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-ink/80 backdrop-blur-xl">
        <div className="container-px flex h-16 items-center justify-between gap-4">
          <a href="/" aria-label="Bez Filtera — početna" className="shrink-0">
            <Logo />
          </a>

          <nav className="hidden items-center gap-7 text-sm text-muted md:flex">
            <a href="#kako" className="transition hover:text-paper">
              Kako igra radi
            </a>
            <a href="#spil" className="transition hover:text-paper">
              Špil
            </a>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted">
              18+
            </span>
          </nav>

          <button
            type="button"
            onClick={() => {
              setNameDraft(name)
              setNameError('')
              setEditNameOpen(true)
            }}
            className="flex max-w-[160px] items-center gap-2 rounded-full border border-line bg-ink-soft py-1 pl-1 pr-3 text-left transition hover:border-paper/25"
            title="Promijeni ime"
          >
            <PlayerAvatar name={name} size="xs" />
            <span className="truncate text-xs font-medium">{name}</span>
            <Pencil className="size-3 shrink-0 text-muted" />
          </button>
        </div>
      </header>

      <main>
        <section className="relative">
          <div
            aria-hidden
            className="pointer-events-none absolute right-[-15%] top-[-20%] size-[600px] rounded-full bg-lime/[0.05] blur-3xl"
          />
          <div className="container-px grid items-center gap-14 py-12 lg:grid-cols-[1.04fr_0.96fr] lg:gap-8 lg:py-20">
            <div className="animate-fade-up">
              <span className="inline-flex items-center gap-2 rounded-full border border-line bg-ink-soft px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
                <Sparkles className="size-3.5 text-lime" />
                Društvena igra za 3–12 ljudi
              </span>

              <h1 className="display-xl mt-6 text-[46px] leading-[0.96] text-balance sm:text-6xl lg:text-[76px]">
                Napiši ono što
                <br />
                ne bi rekao
                <br />
                <span className="relative inline-block text-lime">
                  naglas.
                  <svg
                    aria-hidden
                    viewBox="0 0 300 20"
                    className="absolute -bottom-1 left-0 h-3 w-full text-coral"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M3 14C60 4 160 3 297 10"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>

              <p className="mt-7 max-w-lg text-[15px] leading-relaxed text-muted sm:text-base">
                Okupi ekipu, otvori privatnu sobu i podijeli pet znamenki. Svake runde
                jedan igrač sudi, ostali pišu odgovore koji nikad ne bi izašli iz usta.
                Najsmješniji nosi bod.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button
                  size="lg"
                  onClick={openCreate}
                  iconLeft={<Plus className="size-4" />}
                  className="sm:min-w-44"
                >
                  Napravi sobu
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={openJoin}
                  iconLeft={<Hash className="size-4" />}
                >
                  Pridruži se kodom
                </Button>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-muted">
                <span className="flex items-center gap-2">
                  <span className="flex -space-x-2">
                    <PlayerAvatar name="Ivan" size="xs" />
                    <PlayerAvatar name="Ana" size="xs" />
                    <PlayerAvatar name="Miki" size="xs" />
                  </span>
                  3–12 igrača
                </span>
                <span className="flex items-center gap-1.5">
                  <Star className="size-3.5 text-lime" /> 1000 karata
                </span>
                <span className="flex items-center gap-1.5">
                  <Layers3 className="size-3.5 text-sky" /> 500 nadopuna
                </span>
              </div>

              {lastRoom ? (
                <button
                  type="button"
                  onClick={() => navigate(`/soba/${lastRoom}`)}
                  className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-muted underline decoration-line underline-offset-4 transition hover:text-paper"
                >
                  Nastavi u sobi <span className="font-mono text-lime">{lastRoom}</span>
                  <ArrowRight className="size-3.5" />
                </button>
              ) : null}
            </div>

            <div className="animate-fade-up" style={{ animationDelay: '120ms' }}>
              <HeroArt />
            </div>
          </div>
        </section>

        <div className="relative overflow-hidden border-y border-line/70 bg-ink-soft/60 py-3.5">
          <div className="flex w-max animate-marquee">
            {[0, 1].map((group) => (
              <div key={group} className="flex shrink-0 items-center" aria-hidden={group === 1}>
                {MARQUEE.map((word) => (
                  <span
                    key={`${group}-${word}`}
                    className="flex items-center gap-6 pr-6 text-[11px] font-semibold uppercase tracking-[0.22em] text-muted/70"
                  >
                    {word}
                    <span className="text-coral">✦</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <section id="kako" className="container-px scroll-mt-24 py-20">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Kako igra radi</p>
              <h2 className="display-lg mt-3 max-w-xl text-4xl text-balance sm:text-5xl">
                Četiri koraka do loše odluke.
              </h2>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-muted">
              Pravila su jednostavna. Sramota je opcionalna, ali obično dođe sama.
            </p>
          </div>

          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => {
              const Icon = step.icon
              return (
                <article
                  key={step.title}
                  className="group relative overflow-hidden rounded-[26px] border border-line bg-ink-soft p-6 transition duration-300 hover:-translate-y-1 hover:border-paper/20"
                >
                  <span className="absolute right-4 top-4 font-display text-5xl font-extrabold text-white/[0.04]">
                    0{index + 1}
                  </span>
                  <span className="flex size-11 items-center justify-center rounded-2xl border border-line bg-ink">
                    <Icon className={`size-5 ${step.accent}`} />
                  </span>
                  <h3 className="mt-6 font-display text-xl font-bold tracking-[-0.03em]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-muted">{step.text}</p>
                </article>
              )
            })}
          </div>
        </section>

        <section id="spil" className="container-px scroll-mt-24 pb-20">
          <div className="relative overflow-hidden rounded-[32px] border border-line bg-ink-soft p-6 sm:p-10">
            <div
              aria-hidden
              className="absolute right-0 top-0 size-64 translate-x-1/3 -translate-y-1/3 rounded-full bg-grape/[0.08] blur-2xl"
            />
            <div className="relative grid gap-10 lg:grid-cols-[0.94fr_1.06fr] lg:items-center">
              <div>
                <p className="eyebrow">Jedan špil</p>
                <h2 className="display-lg mt-3 text-3xl text-balance sm:text-4xl">
                  500 nadopuna.
                  <br />
                  500 pitanja.
                  <br />
                  <span className="text-lime">Nula sigurnih tema.</span>
                </h2>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
                  Nema kategorija ni paketa. Svaka runda izvlači crnu kartu iz istog,
                  zločesto izmiješanog špila. Pola karata traži da nešto upišeš u prazninu,
                  a pola te pita ono što bi radije prešutio.
                </p>
                <div className="mt-6 flex flex-wrap gap-2 text-[11px] font-medium">
                  <span className="rounded-full border border-line bg-ink px-3 py-1.5 text-muted">
                    <b className="text-lime">500</b> s nadopunom
                  </span>
                  <span className="rounded-full border border-line bg-ink px-3 py-1.5 text-muted">
                    <b className="text-sky">500</b> pitanja
                  </span>
                  <span className="rounded-full border border-line bg-ink px-3 py-1.5 text-muted">
                    <b className="text-coral">18+</b> bez cenzure
                  </span>
                </div>
              </div>

              <div className="mx-auto w-full max-w-[460px] space-y-4">
                <div className="rotate-[-1.5deg] rounded-[24px] bg-paper p-6 text-ink shadow-2xl">
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full bg-ink/5 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-ink/55">
                      S nadopunom
                    </span>
                    <span className="text-base" aria-hidden>
                      🃏
                    </span>
                  </div>
                  <p className="mt-5 font-display text-[21px] font-bold leading-[1.15] tracking-[-0.035em] sm:text-[23px]">
                    {renderCardText(SAMPLE_BLANK)}
                  </p>
                  <p className="mt-4 border-t border-ink/10 pt-3 text-[11px] leading-relaxed text-ink/50">
                    Primjer odgovora:{' '}
                    <span className="font-semibold text-ink/80">{SAMPLE_BLANK_ANSWER}</span>
                  </p>
                </div>
                <div className="ml-auto w-[93%] rotate-[1.5deg] rounded-[22px] border border-line bg-ink-card p-5 shadow-2xl">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-coral">
                      Pitanje
                    </span>
                    <span className="text-base" aria-hidden>
                      🌶️
                    </span>
                  </div>
                  <p className="mt-3 font-display text-[19px] font-bold leading-[1.2] tracking-[-0.03em]">
                    {SAMPLE_DIRECT}
                  </p>
                  <p className="mt-3 text-[11px] leading-relaxed text-muted">
                    Primjer odgovora: „{SAMPLE_DIRECT_ANSWER}“
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="container-px pb-20">
          <div className="relative overflow-hidden rounded-[36px] bg-lime px-6 py-12 text-ink sm:px-12 sm:py-16">
            <div
              aria-hidden
              className="absolute -right-8 -top-10 select-none font-display text-[180px] font-extrabold leading-none text-ink/[0.06]"
            >
              ✦
            </div>
            <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-ink/50">
                  Soba se neće otvoriti sama
                </p>
                <h2 className="display-lg mt-3 max-w-xl text-4xl text-balance sm:text-5xl">
                  Spreman za večer koju će svi pamtiti?
                </h2>
                <p className="mt-4 max-w-lg text-sm leading-relaxed text-ink/60">
                  Samo trebaš ekipu koja ne zna stati i jedan kod od pet znamenki.
                </p>
              </div>
              <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row">
                <Button
                  variant="ink"
                  size="lg"
                  onClick={openCreate}
                  iconRight={<ArrowRight className="size-4" />}
                >
                  Napravi sobu
                </Button>
                <Button variant="onlight" size="lg" onClick={openJoin}>
                  Imam kod
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line/70">
        <div className="container-px flex flex-col gap-6 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Logo size="sm" />
            <p className="mt-2 text-[11px] text-muted/60">
              Vulgaran humor · 18+ · Napravljeno za ekipu bez cenzure.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs text-muted">
            <span className="flex items-center gap-1.5">
              <Users className="size-3.5" /> 3–12 igrača
            </span>
            <span className="flex items-center gap-1.5">
              <Trophy className="size-3.5" /> Svaka runda novi sudac
            </span>
            <a
              href="https://github.com/IvanSundrovicDev/bez-filtera"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 transition hover:text-paper"
            >
              <Globe className="size-3.5" /> GitHub
            </a>
          </div>
        </div>
        <div className="container-px pb-6 text-[10px] text-muted/40">
          © {CURRENT_YEAR} Bez Filtera. Sva prava na loše odluke zadržana.
        </div>
      </footer>

      <CreateGameModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        name={name}
        onCreated={goToRoom}
      />
      <JoinGameModal
        open={joinOpen}
        onClose={() => setJoinOpen(false)}
        name={name}
        onJoined={goToRoom}
      />

      <Modal
        open={editNameOpen}
        onClose={() => setEditNameOpen(false)}
        title="Promijeni ime"
        description="Ovo ime koristi se u sobama u koje tek ulaziš. Postojeće igre zadržavaju staro."
        maxWidth="sm"
      >
        <form
          onSubmit={(event) => {
            event.preventDefault()
            saveNameEdit()
          }}
        >
          <label htmlFor="edit-name" className="mb-2 block text-xs font-medium">
            Ime ili nadimak
          </label>
          <input
            id="edit-name"
            value={nameDraft}
            onChange={(event) => {
              setNameDraft(event.target.value)
              setNameError('')
            }}
            maxLength={20}
            autoFocus
            className="h-12 w-full rounded-2xl border border-line bg-ink px-4 text-base focus:border-lime"
          />
          <p className="mt-1.5 min-h-4 text-xs text-coral">{nameError}</p>
          <Button type="submit" fullWidth className="mt-4">
            Spremi ime
          </Button>
        </form>
      </Modal>
    </div>
  )
}
