<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Locale } from '@/domain/locale'
import { setLocale } from '@/i18n'

const { t, locale } = useI18n()

/** The switch shows the other language, written in that language ("Français" / "English"). */
const otherLocale = computed<Locale>(() => (locale.value === 'fr' ? 'en' : 'fr'))
</script>

<template>
  <header class="site-header">
    <div class="site-header__inner page">
      <RouterLink to="/" class="brand">
        <svg class="brand__orb" viewBox="0 0 48 48" aria-hidden="true">
          <defs>
            <radialGradient id="brand-orb-fill" cx="35%" cy="30%" r="75%">
              <stop offset="0" stop-color="#ffe3a3" />
              <stop offset="0.35" stop-color="#ffab2e" />
              <stop offset="1" stop-color="#e06400" />
            </radialGradient>
          </defs>
          <circle cx="24" cy="24" r="22" fill="url(#brand-orb-fill)" />
          <ellipse cx="16" cy="13" rx="6" ry="3.2" fill="#fff" opacity="0.55" transform="rotate(-32 16 13)" />
          <path
            d="M24 18 26 23.25 31.61 23.53 27.23 27.05 28.7 32.47 24 29.4 19.3 32.47 20.77 27.05 16.39 23.53 22 23.25Z"
            fill="#e0301e"
          />
        </svg>
        <span class="brand__text">
          <span class="brand__series">Dragon Ball</span>
          <span class="brand__name">Scouter</span>
        </span>
      </RouterLink>

      <nav class="site-nav" :aria-label="t('nav.label')">
        <RouterLink to="/">{{ t('nav.fighters') }}</RouterLink>
      </nav>

      <button type="button" class="lang-switch" :lang="otherLocale" @click="setLocale(otherLocale)">
        {{ t('nav.otherLanguage') }}
      </button>
    </div>
  </header>
</template>

<style scoped>
.site-header {
  border-bottom: 1px solid var(--line);
  background: rgb(15 12 43 / 0.6);
}

.site-header__inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3) var(--space-5);
  padding-block: var(--space-3);
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--ink);
  text-decoration: none;
}

.brand__orb {
  width: 2.5rem;
  height: 2.5rem;
  filter: drop-shadow(0 0 10px rgb(255 155 31 / 0.55));
}

.brand__text {
  display: grid;
  line-height: 0.9;
}

.brand__series {
  font-size: var(--text-xs);
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--ink-soft);
}

.brand__name {
  font-size: var(--text-2xl);
  font-weight: 850;
  font-stretch: var(--stretch-display);
}

.site-nav {
  display: flex;
  gap: var(--space-5);
  margin-inline-start: auto;
}

.site-nav a {
  padding-block: var(--space-1);
  border-bottom: 3px solid transparent;
  color: var(--ink-soft);
  font-weight: 600;
  text-decoration: none;
}

.site-nav a:hover {
  color: var(--ink);
}

.site-nav a[aria-current='page'] {
  color: var(--ink);
  border-bottom-color: var(--orange);
}

.lang-switch {
  min-height: 2.25rem;
  padding: var(--space-1) var(--space-3);
  border: 1px solid var(--line);
  border-radius: 999px;
  background: none;
  color: var(--ink-soft);
  font-size: var(--text-sm);
  cursor: pointer;
}

.lang-switch:hover {
  color: var(--ink);
  border-color: var(--ink-faint);
}
</style>
