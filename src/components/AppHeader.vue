<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Locale } from '@/domain/locale'
import { SQUAD_SIZE } from '@/domain/squad'
import { setLocale } from '@/i18n'
import { useSquadStore } from '@/stores/squad'

const { t, locale } = useI18n()
const squad = useSquadStore()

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
        <RouterLink to="/squad" class="squad-link">
          {{ t('nav.squad') }}
          <!-- One pip per slot: how full the squad is, at a glance. -->
          <span class="squad-link__pips" aria-hidden="true">
            <span
              v-for="n in SQUAD_SIZE"
              :key="n"
              class="squad-link__pip"
              :class="{ 'squad-link__pip--filled': n <= squad.members.length }"
            ></span>
          </span>
          <span class="visually-hidden">{{ t('nav.squadCount', { n: squad.members.length, max: SQUAD_SIZE }, squad.members.length) }}</span>
        </RouterLink>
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
  background: var(--panel);
}

.site-header__inner {
  display: flex;
  flex-wrap: wrap;
  align-items: stretch;
  gap: 0 var(--space-4);
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  min-height: 4rem;
  color: var(--ink);
  text-decoration: none;
}

.brand__orb {
  width: 2.25rem;
  height: 2.25rem;
}

.brand__text {
  display: grid;
  line-height: 1;
}

.brand__series {
  color: var(--ink-soft);
  font-size: var(--text-xs);
  font-weight: 600;
}

.brand__name {
  font-size: var(--text-2xl);
  font-weight: 800;
  font-stretch: var(--stretch-display);
  text-transform: uppercase;
}

/* The links are tabs as tall as the header; the current one stands on an orange bar. */
.site-nav {
  display: flex;
  margin-inline-start: auto;
}

.site-nav a {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-3);
  min-height: 3rem;
  padding-inline: var(--space-4);
  color: var(--ink-soft);
  font-weight: 700;
  font-stretch: 88%;
  letter-spacing: 0.02em;
  text-decoration: none;
  text-transform: uppercase;
  white-space: nowrap;
}

.site-nav a:hover {
  color: var(--ink);
  background: var(--panel-raised);
}

.site-nav a[aria-current='page'] {
  color: var(--ink);
}

/* A border, not a background: it still shows in Windows high contrast. */
.site-nav a[aria-current='page']::after {
  content: '';
  position: absolute;
  inset: auto 0 -1px;
  border-bottom: 3px solid var(--orange);
}

.site-nav a:focus-visible {
  outline-offset: -4px;
}

.lang-switch {
  align-self: center;
  min-height: 2.5rem;
  padding: 0 var(--space-3);
  border: 1px solid var(--line);
  background: none;
  color: var(--ink-soft);
  font-size: var(--text-sm);
  font-weight: 600;
  cursor: pointer;
}

.lang-switch:hover {
  border-color: var(--line-strong);
  color: var(--ink);
}

.squad-link__pips {
  display: inline-flex;
  gap: 3px;
}

.squad-link__pip {
  width: 0.5rem;
  height: 0.875rem;
  border: 1px solid var(--line-strong);
}

.squad-link__pip--filled {
  border-color: var(--orange);
  background: var(--orange);
}

/* Windows high contrast replaces backgrounds and puts a plate behind text: fill the pips with one
   of its own colours, and keep the name's plate off the line above. */
@media (forced-colors: active) {
  .brand__name {
    color: LinkText;
    forced-color-adjust: none;
  }

  .squad-link__pip--filled {
    background: Highlight;
  }
}

/* Phones: the tabs share a row of their own, under the logo and language switch. */
@media (max-width: 40rem) {
  .site-nav {
    order: 3;
    flex-basis: calc(100% + 2 * var(--space-4));
    margin-inline: calc(-1 * var(--space-4));
    border-top: 1px solid var(--line);
  }

  .site-nav a {
    flex: 1 auto;
  }

  .lang-switch {
    margin-inline-start: auto;
  }
}
</style>
