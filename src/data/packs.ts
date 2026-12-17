import type { Pack, PackId } from '../lib/types'

export const PACKS: Pack[] = [
  {
    id: 'mix',
    name: 'Sve po malo',
    emoji: '🎲',
    description: 'Univerzalna pitanja koja rade na svakoj ekipi.',
    accent: 'lime',
  },
  {
    id: 'slavni',
    name: 'Slavni i blesavi',
    emoji: '🌟',
    description: 'Poznati likovi u najgorim mogućim situacijama.',
    accent: 'coral',
  },
  {
    id: 'sport',
    name: 'Sport i znoj',
    emoji: '⚽',
    description: 'Svlačionice, suci i promašeni ziceri.',
    accent: 'sky',
  },
  {
    id: 'film',
    name: 'Film i serije',
    emoji: '🎬',
    description: 'Blockbusteri, sapunice i nesretni nastavci.',
    accent: 'grape',
  },
  {
    id: 'muzika',
    name: 'Glazba i spotovi',
    emoji: '🎤',
    description: 'Turbo folk, Eurosong i spotovi bez budžeta.',
    accent: 'coral',
  },
  {
    id: 'internet',
    name: 'Internet i tehnologija',
    emoji: '📱',
    description: 'TikTok, AI i sramota na mrežama.',
    accent: 'sky',
  },
  {
    id: 'veze',
    name: 'Veze i seks',
    emoji: '🌶️',
    description: 'Prljava predigra, igračke za odrasle i stvari koje se ne govore naglas.',
    accent: 'coral',
  },
  {
    id: 'balkan',
    name: 'Balkan i domaće',
    emoji: '🧨',
    description: 'Baba, rakija, politika i susjedi.',
    accent: 'lime',
  },
  {
    id: 'hrana',
    name: 'Hrana i piće',
    emoji: '🍕',
    description: 'Ćevapi, kolači i kuhinja bez recepta.',
    accent: 'grape',
  },
  {
    id: 'zivot',
    name: 'Odrasli život',
    emoji: '💼',
    description: 'Posao, novac, promet i blagdani.',
    accent: 'sky',
  },
]

export const PACK_BY_ID = Object.fromEntries(PACKS.map((p) => [p.id, p])) as Record<PackId, Pack>

export const PACK_IDS = PACKS.map((p) => p.id)

export const DEFAULT_PACKS: PackId[] = ['mix', 'veze', 'balkan']

export const ACCENT_HEX: Record<string, string> = {
  lime: '#d9ff43',
  coral: '#ff6a4d',
  grape: '#b9a0ff',
  sky: '#8ee8ff',
}
