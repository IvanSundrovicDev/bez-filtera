import { ArrowRight, Hash, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { joinGame, sessionFromRpc } from '../../lib/api'
import { isSupabaseConfigured } from '../../lib/supabase'
import { getSession, saveSession } from '../../lib/storage'
import type { PlayerSession } from '../../lib/types'
import { Button } from '../Button'
import { CodeInput } from '../Code'
import { Modal } from '../Modal'
import { PlayerAvatar } from '../Avatar'

export function JoinGameModal({
  open,
  onClose,
  name,
  onJoined,
}: {
  open: boolean
  onClose: () => void
  name: string
  onJoined: (session: PlayerSession) => void
}) {
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setCode('')
      setError('')
      setBusy(false)
    }
  }, [open])

  const submit = async () => {
    if (busy) return
    if (code.length !== 5) {
      setError('Kod ima točno 5 znamenki.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const result = await joinGame(code, name, getSession(code)?.token)
      const session = sessionFromRpc(result)
      saveSession(session)
      onJoined(session)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ne mogu se pridružiti sobi.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      eyebrow="Već imaš ekipu?"
      title="Uleti u sobu"
      description="Upiši kod koji ti je poslao domaćin. Pet znamenki, ništa više."
      dismissible={!busy}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault()
          void submit()
        }}
      >
        <CodeInput
          value={code}
          onChange={(value) => {
            setCode(value)
            setError('')
          }}
          invalid={Boolean(error)}
          disabled={busy}
          autoFocus
        />

        <div className="mt-4 min-h-5 text-center text-sm text-coral">{error}</div>

        <Button
          type="submit"
          size="lg"
          fullWidth
          loading={busy}
          disabled={!isSupabaseConfigured}
          iconRight={!busy ? <ArrowRight className="size-4" /> : undefined}
        >
          Pridruži se
        </Button>

        <div className="mt-5 flex items-center justify-center gap-2 text-xs text-muted">
          <PlayerAvatar name={name} size="xs" />
          <span>
            Ući ćeš kao <span className="font-medium text-paper">{name}</span>
          </span>
        </div>

        {!isSupabaseConfigured ? (
          <p className="mt-4 rounded-2xl border border-coral/30 bg-coral/10 px-4 py-3 text-center text-xs leading-relaxed text-coral">
            Baza još nije povezana. Supabase ključevi nedostaju u okruženju.
          </p>
        ) : null}
      </form>

      <div className="mt-6 grid grid-cols-2 gap-2 border-t border-line/70 pt-5 text-[11px] text-muted">
        <p className="flex items-center gap-1.5">
          <Users className="size-3.5" /> do 12 igrača
        </p>
        <p className="flex items-center justify-end gap-1.5">
          <Hash className="size-3.5" /> privatni kod
        </p>
      </div>
    </Modal>
  )
}
