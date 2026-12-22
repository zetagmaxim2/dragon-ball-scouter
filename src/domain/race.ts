// Races as the API names them, with the colour of their aura and their French name.
// The aura colours light each fighter's card; the race filter chips use them too, so they double
// as the colour legend.
import type { Locale } from './locale'

const AURAS: Record<string, string> = {
  Saiyan: '#ffb51f',
  'Jiren Race': '#ff7a45',
  God: '#ff5470',
  Majin: '#ff7ccb',
  'Frieza Race': '#b684ff',
  Angel: '#b7cbff',
  Human: '#5f97ff',
  Android: '#35c6f4',
  Nucleico: '#2bd3b1',
  'Nucleico benigno': '#8ee6bd',
  Namekian: '#74d84f',
  Evil: '#cfe63c',
}

/** For races the API may add later. */
const DEFAULT_AURA = '#9fa9c0'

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
