import { ArrowRight, Lock, Sparkles, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { createGame, sessionFromRpc } from '../../lib/api'
import { isSupabaseConfigured } from '../../lib/supabase'
import { saveSession } from '../../lib/storage'
import type { CreateGameSettings, PlayerSession } from '../../lib/types'
import { DEFAULT_SETTINGS, SettingsPicker } from '../SettingsPicker'
import { Button } from '../Button'
import { Modal } from '../Modal'
import { PlayerAvatar } from '../Avatar'

export function CreateGameModal({
  open,
  onClose,
  name,
  onCreated,
}: {
  open: boolean
  onClose: () => void
  name: string
  onCreated: (session: PlayerSession) => void
}) {
  const [settings, setSettings] = useState<CreateGameSettings>(DEFAULT_SETTINGS)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setSettings(DEFAULT_SETTINGS)
      setError('')
      setBusy(false)
    }
  }, [open])

  const submit = async () => {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const result = await createGame(name, settings)
      const session = sessionFromRpc(result)
      saveSession(session)
      onCreated(session)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sobu nije moguće otvoriti.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      eyebrow="Ti si domaćin"
      title="Napravi svoju sobu"
      description="Odaberi broj rundi i vrijeme za odgovor. Kod od pet znamenki nastaje odmah — samo ga pošalji ekipi."
      maxWidth="lg"
      dismissible={!busy}
    >
      <div className="flex items-center gap-3 rounded-2xl border border-line bg-ink-card px-4 py-3">
        <PlayerAvatar name={name} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] uppercase tracking-wider text-muted">Igraš kao</p>
          <p className="truncate text-sm font-semibold">{name}</p>
        </div>
        <span className="hidden items-center gap-1.5 text-[11px] text-muted sm:flex">
          <Users className="size-3.5" />
          3–12 igrača
        </span>
      </div>

      <div className="mt-6">
        <SettingsPicker value={settings} onChange={setSettings} disabled={busy} />
      </div>

      <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-line bg-ink-card px-4 py-3 text-[11px] leading-relaxed text-muted">
        <Sparkles className="mt-0.5 size-3.5 shrink-0 text-lime" />
        <span>
          <b className="font-semibold text-paper">Jedan špil, nula kategorija.</b>{' '}
          1000 karata — 500 s nadopunom i 500 pitanja.
        </span>
      </div>

      {!isSupabaseConfigured ? (
        <p className="mt-5 rounded-2xl border border-coral/30 bg-coral/10 px-4 py-3 text-xs leading-relaxed text-coral">
          Baza još nije povezana. Dodaj Supabase URL i ključ u okruženje pa osvježi
          stranicu.
        </p>
      ) : null}

      {error ? (
        <p className="mt-5 rounded-2xl border border-coral/30 bg-coral/10 px-4 py-3 text-sm text-coral">
          {error}
        </p>
      ) : null}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-1.5 text-[11px] leading-relaxed text-muted">
          <Lock className="size-3.5 shrink-0" />
          Privatna soba. Ulazi se samo s kodom.
        </p>
        <Button
          onClick={submit}
          loading={busy}
          disabled={!isSupabaseConfigured}
          className="sm:min-w-44"
          iconRight={!busy ? <ArrowRight className="size-4" /> : undefined}
        >
          Otvori sobu
        </Button>
      </div>

      <p className="mt-4 flex items-center gap-1.5 text-[11px] text-muted/60">
        <Sparkles className="size-3.5 text-lime" />
        Runde i vrijeme možeš promijeniti u lobiju dok se ne skupi ekipa.
      </p>
    </Modal>
  )
}
