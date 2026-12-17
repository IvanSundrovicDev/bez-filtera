import type { Question } from '../../lib/types.ts'
import { deck } from './deck.ts'

export const QUESTIONS: Question[] = deck.map((text, index) => ({
  id: `q-${String(index + 1).padStart(3, '0')}`,
  text,
}))

export const QUESTION_TOTAL = QUESTIONS.length
export const BLANK_COUNT = QUESTIONS.filter((question) => question.text.includes('______')).length
