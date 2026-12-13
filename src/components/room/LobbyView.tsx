import clsx from 'clsx'
import {
  Check,
  Clock3,
  Copy,
  Crown,
  Layers3,
  Lock,
  Play,
  Share2,
  Sparkles,
  Users,
  Wifi,
  WifiOff,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '../Button'
import { CodeDisplay } from '../Code'
import { PlayerAvatar } from '../Avatar'
import { SettingsPicker } from '../SettingsPicker'
import { useToast } from '../Toast'
import { PACKS } from '../../data/packs'
import { copyText, shareRoom } from '../../lib/share'
import { roundWord } from '../../lib/text'
import type { CreateGameSettings, GameSnapshot } from '../../lib/types'

export function LobbyView({
  snapshot,
  pending,
  onStart,
  onSaveSettings,
}: {
  snapshot: GameSnapshot
  pending: string | null
  onStart: (settings: CreateGameSettings) => Promise<void>
  onSaveSettings: (settings: CreateGameSettings) => Promise<void>
}) {
  const toast = useToast()
  const isHost = snapshot.you.isHost
  const serverSettings: CreateGameSettings = {
    roundLimit: snapshot.game.roundLimit,
    roundDuration: snapshot.game.roundDuration,
    packs: snapshot.game.packs,
  }
  const serverKey = JSON.stringify(serverSettings)
  const [draft, setDraft] = useState<CreateGameSettings>(serverSettings)
  const [dirty, setDirty] = useState(false)

  useEffect(() => {
    if (!dirty) setDraft(JSON.parse(serverKey) as CreateGameSettings)
  }, [serverKey, dirty])

  const players = snapshot.players
  const playerCount = players.length
  const canStart = playerCount >= 3
  const busy = pending !== null

  const copy = async () => {
    const ok = await copyText(snapshot.game.code)
    toast(ok ? 'Kod je kopiran. Pošalji ga ekipi.' : 'Ne mogu kopirati kod.', ok ? 'success' : 'error')
  }

  const share = async () => {
    const result = await shareRoom(snapshot.game.code)
    if (result === 'copied') toast('Poveznica sobe je kopirana.', 'success')
    if (result === 'failed') toast('Ne mogu podijeliti poveznicu.', 'error')
  }

  const save = async () => {
    await onSaveSettings(draft)
    setDirty(false)
  }

  return (
    <div className="container-px py-6 sm:py-10">
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Lobi</p>
          <h1 className="display-lg mt-2 text-3xl sm:text-4xl">Ekipa se okuplja.</h1>
        </div>
        <p className="max-w-sm text-xs leading-relaxed text-muted">
          Soba je privatna. Podijeli kod ili poveznicu, a domaćin pokreće igru kad se skupi barem
          troje.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.08fr_0.92fr]">
        <div className="space-y-4">
          <section className="relative overflow-hidden rounded-[30px] border border-line bg-ink-soft p-5 sm:p-7">
            <div
              aria-hidden
              className="absolute -right-12 -top-16 size-56 rounded-full bg-lime/[0.08] blur-3xl"
            />
            <div className="relative">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="eyebrow">Kod za ulaz</p>
                  <p className="mt-1 text-xs text-muted">Podijeli ga samo s ekipom.</p>
                </div>
                <span className="flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-[10px] font-medium text-muted">
                  <Lock className="size-3 text-lime" /> privatno
                </span>
              </div>

              <div className="mt-5 flex justify-start">
                <CodeDisplay code={snapshot.game.code} size="lg" />
              </div>

              <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                <Button
                  onClick={copy}
                  iconLeft={<Copy className="size-4" />}
                  className="sm:flex-1"
                >
                  Kopiraj kod
                </Button>
                <Button
                  variant="outline"
                  onClick={share}
                  iconLeft={<Share2 className="size-4" />}
                  className="sm:flex-1"
                >
                  Podijeli poveznicu
                </Button>
              </div>

              <div className="mt-4 flex items-center gap-2 text-[11px] text-muted/70">
                <Sparkles className="size-3.5 text-lime" />
                Domaćin je <span className="font-medium text-paper">{snapshot.players.find((p) => p.isHost)?.name ?? '—'}</span>
              </div>
            </div>
          </section>

          <section className="rounded-[30px] border border-line bg-ink-soft p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <Users className="size-4 text-sky" /> Igrači
              </h2>
              <span className="text-[11px] tabular-nums text-muted">
                {playerCount} / 12
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {Array.from({ length: 12 }).map((_, index) => {
                const player = players[index]
                if (!player) {
                  return (
                    <div
                      key={`empty-${index}`}
                      className="flex min-h-[62px] items-center justify-center gap-1.5 rounded-2xl border border-dashed border-line/70 px-2 text-[11px] text-muted/40"
                    >
                      <span className="text-base leading-none">+</span>
                      Slobodno
                    </div>
                  )
                }
                return (
                  <div
                    key={player.id}
                    className={clsx(
                      'relative flex min-h-[62px] items-center gap-2.5 overflow-hidden rounded-2xl border bg-ink-card px-3 py-2.5',
                      player.id === snapshot.you.id
                        ? 'border-lime/35 bg-lime/[0.045]'
                        : 'border-line',
                    )}
                  >
                    <span className="relative shrink-0">
                      <PlayerAvatar name={player.name} size="sm" />
                      <span
                        className={clsx(
                          'absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-ink-card',
                          player.isOnline ? 'bg-lime' : 'bg-muted/40',
                        )}
                        title={player.isOnline ? 'Prisutan' : 'Odsutan'}
                      />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-semibold">{player.name}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-[9px] uppercase tracking-wider text-muted/60">
                        {player.isHost ? (
                          <>
                            <Crown className="size-2.5 text-lime" /> domaćin
                          </>
                        ) : player.id === snapshot.you.id ? (
                          'ti'
                        ) : player.isOnline ? (
                          <>
                            <Wifi className="size-2.5" /> prisutan
                          </>
                        ) : (
                          <>
                            <WifiOff className="size-2.5" /> odsutan
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>

            {playerCount < 3 ? (
              <p className="mt-4 rounded-2xl bg-white/[0.035] px-3 py-2 text-[11px] text-muted">
                Trebaju još {3 - playerCount}{' '}
                {3 - playerCount === 1 ? 'igrač' : 'igrača'} da igra može početi.
              </p>
            ) : null}
          </section>
        </div>

        <div className="space-y-4">
          <section className="rounded-[30px] border border-line bg-ink-soft p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <Layers3 className="size-4 text-grape" /> Postavke sobe
              </h2>
              {isHost ? (
                <span className="text-[10px] uppercase tracking-wider text-muted">domaćin</span>
              ) : (
                <span className="text-[10px] uppercase tracking-wider text-muted">samo čitanje</span>
              )}
            </div>

            {isHost ? (
              <div className="mt-5">
                <SettingsPicker
                  value={draft}
                  onChange={(next) => {
                    setDraft(next)
                    setDirty(true)
                  }}
                  disabled={busy}
                />
              </div>
            ) : (
              <ReadOnlySettings settings={serverSettings} />
            )}

            {isHost ? (
              <div className="mt-6 border-t border-line/70 pt-5">
                {dirty ? (
                  <Button
                    variant="outline"
                    size="sm"
                    fullWidth
                    loading={pending === 'settings'}
                    onClick={() => void save()}
                    className="mb-2"
                    iconLeft={<Check className="size-3.5" />}
                  >
                    Spremi promjene
                  </Button>
                ) : null}
                <Button
                  fullWidth
                  size="lg"
                  loading={pending === 'start'}
                  disabled={!canStart || busy}
                  onClick={() => void onStart(draft)}
                  iconLeft={pending !== 'start' ? <Play className="size-4 fill-current" /> : undefined}
                >
                  Pokreni igru
                </Button>
                <p className="mt-3 text-center text-[11px] leading-relaxed text-muted">
                  {canStart
                    ? `Svi su spremni — ${playerCount} igrača. Prvi sudac se bira slučajno.`
                    : `Još ${3 - playerCount} ${3 - playerCount === 1 ? 'igrač' : 'igrača'} do početka.`}
                </p>
              </div>
            ) : (
              <div className="mt-6 border-t border-line/70 pt-5">
                <div className="flex items-center gap-2 text-[11px] text-muted">
                  <span className="relative flex size-2">
                    <span className="absolute inset-0 animate-ping rounded-full bg-lime/50" />
                    <span className="relative inline-flex size-2 rounded-full bg-lime" />
                  </span>
                  Čekamo da domaćin pokrene igru…
                </div>
              </div>
            )}
          </section>

          <section className="rounded-[30px] border border-line bg-ink-soft p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <Clock3 className="size-4 text-coral" /> Kako ide?
            </h2>
            <div className="mt-4 space-y-3 text-[11px] leading-relaxed text-muted">
              <p>
                <span className="font-semibold text-paper">1.</span> Svake runde jedan
                igrač je sudac i ne piše odgovor.
              </p>
              <p>
                <span className="font-semibold text-paper">2.</span> Ostali u zadano vrijeme
                pišu odgovor na pitanje.
              </p>
              <p>
                <span className="font-semibold text-paper">3.</span> Sudac bira najsmješniji
                odgovor, a autor dobiva bod.
              </p>
              <p>
                <span className="font-semibold text-paper">4.</span> Nakon zadnje runde
                pobjednik je onaj s najviše bodova.
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

function ReadOnlySettings({ settings }: { settings: CreateGameSettings }) {
  const packs = PACKS.filter((pack) => settings.packs.includes(pack.id))

  return (
    <div className="mt-5 space-y-5">
      <div>
        <p className="text-[10px] uppercase tracking-wider text-muted/60">Runde</p>
        <p className="mt-1 text-sm font-medium">
          {settings.roundLimit ? `${settings.roundLimit} ${roundWord(settings.roundLimit)}` : 'Bez ograničenja'}
        </p>
      </div>
      <div>
        <p className="text-[10px] uppercase tracking-wider text-muted/60">Vrijeme po rundi</p>
        <p className="mt-1 text-sm font-medium">{settings.roundDuration} sekundi</p>
      </div>
      <div>
        <p className="text-[10px] uppercase tracking-wider text-muted/60">Paketi</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {packs.map((pack) => (
            <span
              key={pack.id}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-ink-card px-2.5 py-1 text-[10.5px] text-muted"
            >
              <span aria-hidden>{pack.emoji}</span>
              {pack.name}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
