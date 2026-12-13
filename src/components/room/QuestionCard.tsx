import { PACK_BY_ID } from '../../data/packs'
import type { PackId } from '../../lib/types'

export function QuestionCard({
  questionId,
  text,
  className,
  hint = 'Napiši najgori odgovor',
}: {
  questionId: string
  text: string
  className?: string
  hint?: string
}) {
  const pack = PACK_BY_ID[questionId.split('-')[0] as PackId]

  return (
    <article
      key={questionId}
      className={`relative animate-pop-in overflow-hidden rounded-[28px] bg-paper p-6 text-ink shadow-[0_30px_80px_-40px_rgba(0,0,0,0.9)] sm:p-8 ${className ?? ''}`}
    >
      <div className="relative flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-ink/5 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-ink/50">
          <span aria-hidden>{pack?.emoji ?? '🎲'}</span>
          {pack?.name ?? 'Pitanje'}
        </span>
        <span className="hidden text-[9px] font-bold uppercase tracking-[0.18em] text-ink/35 sm:inline">
          {hint}
        </span>
      </div>

      <p className="relative mt-6 font-display text-[25px] font-bold leading-[1.14] tracking-[-0.04em] text-balance sm:text-[32px] lg:text-[35px]">
        {text}
      </p>

      <div className="relative mt-6 flex items-center gap-2 border-t border-ink/10 pt-4 text-[10px] font-semibold uppercase tracking-[0.15em] text-ink/35">
        <span className="inline-block size-1.5 rounded-full bg-coral" />
        Bez filtera · samo najsmješniji preživi
      </div>
    </article>
  )
}
