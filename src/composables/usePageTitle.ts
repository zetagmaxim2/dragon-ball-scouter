import { watchEffect } from 'vue'
import { useI18n } from 'vue-i18n'

/** Keeps the browser tab title in sync with the page, in the current language. */
export function usePageTitle(title: () => string | null) {
  const { t } = useI18n()
  watchEffect(() => {
    const page = title()
    document.title = page ? `${page} – ${t('app.name')}` : t('app.name')
  })
}
