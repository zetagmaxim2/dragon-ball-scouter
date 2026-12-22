<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>

<template>
  <footer class="site-footer page">
    <i18n-t keypath="footer.credit" tag="p">
      <template #api>
        <a href="https://web.dragonball-api.com/">{{ t('footer.apiName') }}</a>
      </template>
    </i18n-t>
    <p>{{ t('footer.disclaimer') }}</p>
  </footer>
</template>

<style scoped>
.site-footer {
  margin-top: var(--space-8);
  padding-block: var(--space-5) var(--space-6);
  border-top: 1px solid var(--line);
  color: var(--ink-faint);
  font-size: var(--text-sm);
}

.site-footer p {
  max-width: 70ch;
  margin-bottom: var(--space-1);
}

.site-footer a {
  color: var(--ink-soft);
}
</style>
