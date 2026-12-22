import { computed, type ComputedRef } from 'vue'
import { createI18n, useI18n } from 'vue-i18n'
import { intlLocale, isLocale, type Locale } from '@/domain/locale'
import { en, type Messages } from './messages/en'
import { fr } from './messages/fr'

declare module 'vue-i18n' {
  // Makes t('some.key') type-checked against the English messages.
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface DefineLocaleMessage extends Messages {}
}

/** First language of the browser's preference list that we support, English otherwise. */
export function detectLocale(preferred: readonly string[] = globalThis.navigator?.languages ?? []): Locale {
  for (const tag of preferred) {
    const language = tag.toLowerCase().split('-')[0]
    if (isLocale(language)) return language
  }
  return 'en'
}

export const i18n = createI18n({
  legacy: false,
  locale: detectLocale(),
  fallbackLocale: 'en',
  messages: { en, fr },
})

export function currentLocale(): Locale {
  const locale = i18n.global.locale.value
  return isLocale(locale) ? locale : 'en'
}

/** The current language as a Locale, for code that formats numbers or names outside vue-i18n. */
export function useLocale(): ComputedRef<Locale> {
  const { locale } = useI18n()
  return computed(() => (isLocale(locale.value) ? locale.value : 'en'))
}

/** Switches the interface language and keeps <html lang> in sync, so screen readers switch voice too. */
export function setLocale(locale: Locale): void {
  i18n.global.locale.value = locale
  document.documentElement.lang = intlLocale(locale)
}
