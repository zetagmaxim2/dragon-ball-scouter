// The widget's own words. Only a handful, so it doesn't need vue-i18n (a much smaller bundle).
import type { Locale } from '@/domain/locale'

export interface WidgetText {
  ki: string
  unknownKi: string
  loading: string
  notFound: (id: unknown) => string
  failed: string
}

export const widgetText: Record<Locale, WidgetText> = {
  en: {
    ki: 'Ki',
    unknownKi: 'Unknown',
    loading: 'Scanning…',
    notFound: (id) => (id === undefined ? 'Missing fighter-id attribute.' : `No fighter with id ${id}.`),
    failed: 'Couldn’t reach the Dragon Ball API.',
  },
  fr: {
    ki: 'Ki',
    unknownKi: 'Inconnu',
    loading: 'Analyse…',
    notFound: (id) => (id === undefined ? 'Attribut fighter-id manquant.' : `Aucun combattant avec l’id ${id}.`),
    failed: 'Impossible de joindre l’API Dragon Ball.',
  },
}
