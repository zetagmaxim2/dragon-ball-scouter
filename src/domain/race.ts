// Races as the API names them, with the colour of their aura and their French name.
// The aura colours tint each fighter's card; the race filter chips use them too, so they double
// as the colour legend.
import type { Locale } from './locale'

const AURAS: Record<string, string> = {
  Saiyan: '#ffd23f',
  'Jiren Race': '#ff9668',
  God: '#ff5c7a',
  Majin: '#ff8ad6',
  'Frieza Race': '#c58bff',
  Angel: '#c4d8ff',
  Human: '#7aa7ff',
  Android: '#4fd9ff',
  Nucleico: '#3fe0c0',
  'Nucleico benigno': '#a3f2cd',
  Namekian: '#82e060',
  Evil: '#d8f04a',
}

/** For races the API may add later. */
const DEFAULT_AURA = '#b3a9d6'

const FRENCH_NAMES: Record<string, string> = {
  Human: 'Humain',
  Android: 'Androïde',
  Namekian: 'Namékien',
  'Frieza Race': 'Race de Freezer',
  God: 'Dieu',
  Angel: 'Ange',
  Evil: 'Maléfique',
  'Jiren Race': 'Race de Jiren',
  Unknown: 'Inconnue',
}

export function raceAura(race: string): string {
  return AURAS[race] ?? DEFAULT_AURA
}

/** English shows the API's name. French translates the races it knows and keeps the rest. */
export function raceName(race: string, locale: Locale): string {
  return locale === 'fr' ? (FRENCH_NAMES[race] ?? race) : race
}
