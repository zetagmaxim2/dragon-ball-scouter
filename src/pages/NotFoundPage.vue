<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'

const { t } = useI18n()
usePageTitle(() => t('notFound.title'))
</script>

<template>
  <section class="not-found page">
    <h1 class="display">{{ t('notFound.title') }}</h1>
    <p>{{ t('notFound.body') }}</p>
    <RouterLink class="btn" to="/">{{ t('notFound.back') }}</RouterLink>
  </section>
</template>

<style scoped>
.not-found {
  padding-top: var(--space-8);
}

.not-found p {
  max-width: 50ch;
  margin-block: var(--space-4) var(--space-6);
  color: var(--ink-soft);
  font-size: var(--text-lg);
}
</style>
