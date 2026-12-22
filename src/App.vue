<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'
import AppFooter from '@/components/AppFooter.vue'
import AppHeader from '@/components/AppHeader.vue'
import { useRouteFocus } from '@/composables/useRouteFocus'

const { t } = useI18n()
const main = useTemplateRef<HTMLElement>('main')

useRouteFocus(() => main.value)

/** Moves focus without adding #main to the URL (the router would treat it as a navigation). */
function skipToContent() {
  main.value?.focus()
}
</script>

<template>
  <a class="skip-link" href="#main" @click.prevent="skipToContent">{{ t('nav.skipToContent') }}</a>
  <AppHeader />
  <main id="main" ref="main" tabindex="-1">
    <RouterView />
  </main>
  <AppFooter />
</template>
