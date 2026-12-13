import type { Question } from '../../lib/types.ts'
import { balkan } from './balkan.ts'
import { film } from './film.ts'
import { hrana } from './hrana.ts'
import { internet } from './internet.ts'
import { mix } from './mix.ts'
import { muzika } from './muzika.ts'
import { slavni } from './slavni.ts'
import { sport } from './sport.ts'
import { veze } from './veze.ts'
import { zivot } from './zivot.ts'

const BY_PACK = {
  mix,
  slavni,
  sport,
  film,
  muzika,
  internet,
  veze,
  balkan,
  hrana,
  zivot,
} as const

export const QUESTIONS: Question[] = Object.entries(BY_PACK).flatMap(([pack, texts]) =>
  texts.map((text, index) => ({
    id: `${pack}-${String(index + 1).padStart(3, '0')}`,
    pack: pack as Question['pack'],
    text,
  })),
)

export const QUESTION_COUNTS = Object.fromEntries(
  Object.entries(BY_PACK).map(([pack, texts]) => [pack, texts.length]),
) as Record<Question['pack'], number>

export const QUESTION_TOTAL = QUESTIONS.length
