import { Hash, Star } from 'lucide-react'
import { PlayerAvatar } from '../Avatar'
import { renderCardText } from '../CardText'
import { SAMPLE_BLANK, SAMPLE_BLANK_ANSWER } from '../../data/samples'

export function HeroArt() {
  return (
    <div className="relative mx-auto w-full max-w-[510px] px-1 pb-6 pt-3">
      <div
        aria-hidden
        className="absolute left-1/2 top-1/2 size-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime/[0.06] blur-2xl"
      />
      <div
        aria-hidden
        className="absolute inset-x-4 inset-y-2 rounded-[40px] border border-dashed border-white/[0.08]"
      />

      <article className="relative z-10 w-[95%] rotate-[-2deg] rounded-[26px] bg-paper p-5 pb-9 text-ink shadow-[0_36px_80px_-30px_rgba(0,0,0,0.85)] sm:p-7 sm:pb-10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-ink/5 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-ink/55">
            <span aria-hidden>🃏</span> S nadopunom
          </span>
          <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-ink/35">
            Runda 03
          </span>
        </div>

        <p className="mt-6 font-display text-[23px] font-bold leading-[1.14] tracking-[-0.043em] text-balance sm:text-[28px]">
          {renderCardText(SAMPLE_BLANK)}
        </p>

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-ink/10 pt-4">
          <div className="flex -space-x-2">
            <PlayerAvatar name="Ivan" size="sm" className="ring-2 ring-paper" />
            <PlayerAvatar name="Ana" size="sm" className="ring-2 ring-paper" />
            <PlayerAvatar name="Miki" size="sm" className="ring-2 ring-paper" />
            <span className="inline-flex size-9 items-center justify-center rounded-full bg-ink text-[10px] font-bold text-paper ring-2 ring-paper">
              +3
            </span>
          </div>
          <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink/40">
            <Hash className="size-3" /> 43821
          </span>
        </div>
      </article>

      <div className="relative z-20 -mt-5 ml-auto w-[82%] rotate-[2.5deg] rounded-[22px] border-[3px] border-ink bg-lime p-4 text-ink shadow-[10px_12px_0_rgba(0,0,0,0.3)] sm:w-[74%]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[8px] font-extrabold uppercase tracking-[0.2em] text-ink/40">
            Odgovor A
          </span>
          <span className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-ink/45">
            <Star className="size-2.5 fill-ink/45" /> finale
          </span>
        </div>
        <p className="mt-2.5 text-[13.5px] font-semibold leading-snug sm:text-sm">
          „{SAMPLE_BLANK_ANSWER}“
        </p>
        <div className="mt-3 flex items-center gap-2">
          <PlayerAvatar name="Ana" size="xs" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-ink/55">
            Ana · +1 bod
          </span>
        </div>
      </div>

      <div className="relative z-10 mt-3 w-[61%] rotate-[-3.5deg] rounded-[18px] border border-line bg-ink-card p-4 text-paper shadow-2xl">
        <p className="text-[11.5px] leading-snug text-paper/75">
          „Cijeli profil posvećen bivšoj ženi.“
        </p>
        <div className="mt-2.5 flex items-center gap-2">
          <PlayerAvatar name="Miki" size="xs" muted />
          <span className="text-[9px] uppercase tracking-wider text-muted">Miki</span>
        </div>
      </div>

      <span
        aria-hidden
        className="absolute right-0 top-[38%] z-30 font-display text-3xl font-bold text-grape"
      >
        ✦
      </span>
      <span
        aria-hidden
        className="absolute bottom-[22%] left-0 z-30 font-display text-2xl font-bold text-coral"
      >
        ✦
      </span>
      <span
        aria-hidden
        className="absolute -right-1 bottom-[4%] z-30 flex size-16 rotate-[10deg] flex-col items-center justify-center rounded-full bg-coral text-center text-ink shadow-xl sm:size-[74px]"
      >
        <Star className="size-3 fill-ink" />
        <span className="mt-0.5 font-display text-[9px] font-extrabold uppercase leading-tight tracking-tight">
          Sudac
          <br />
          bira
        </span>
      </span>
    </div>
  )
}
