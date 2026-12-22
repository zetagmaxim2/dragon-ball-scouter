/** Languages of the interface. The API's descriptions are in Spanish and are shown as they are. */
export type Locale = 'en' | 'fr'

export const LOCALES: readonly Locale[] = ['en', 'fr']

export function isLocale(value: unknown): value is Locale {
  return LOCALES.includes(value as Locale)
}

/** Intl locale used for numbers and dates: Canadian English and Canadian French. */
export function intlLocale(locale: Locale): string {
  return locale === 'fr' ? 'fr-CA' : 'en-CA'
}
