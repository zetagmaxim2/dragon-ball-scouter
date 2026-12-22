import type { Locale } from './locale'

/** French for the genders and affiliations the API uses. Unknown terms are shown as they are. */
const FRENCH: Record<string, string> = {
  Male: 'Masculin',
  Female: 'Féminin',
  'Z Fighter': 'Guerrier Z',
  Villain: 'Méchant',
  'Army of Frieza': 'Armée de Freezer',
  'Pride Troopers': 'Troupes de l’Orgueil',
  Freelancer: 'Indépendant',
  Other: 'Autre',
  'Assistant of Beerus': 'Assistant de Beerus',
  'Assistant of Vermoud': 'Assistant de Vermoud',
}

export function translateTerm(term: string, locale: Locale): string {
  return locale === 'fr' ? (FRENCH[term] ?? term) : term
}
