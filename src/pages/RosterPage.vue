<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'

const { t } = useI18n()
usePageTitle(() => t('roster.pageTitle'))
</script>

<template>
  <div class="roster page">
    <h1 class="display">{{ t('roster.title') }}</h1>
  </div>
</template>

<style scoped>
.roster {
  padding-top: var(--space-7);
}
</style>
