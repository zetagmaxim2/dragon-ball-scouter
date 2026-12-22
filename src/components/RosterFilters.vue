<script setup lang="ts">
import { useId } from 'vue'
import { useI18n } from 'vue-i18n'
import { raceAura, raceName } from '@/domain/race'
import type { RaceCount } from '@/domain/search'
import { useLocale } from '@/i18n'

const query = defineModel<string>('query', { required: true })
const race = defineModel<string | null>('race', { required: true })

defineProps<{
  races: readonly RaceCount[]
  total: number
}>()

const { t } = useI18n()
const locale = useLocale()
const searchId = useId()
</script>

<template>
  <div class="filters">
    <div class="search">
      <label :for="searchId" class="filters__label">{{ t('filters.search') }}</label>
      <input
        :id="searchId"
        v-model="query"
        class="search__input"
        type="search"
        autocomplete="off"
        spellcheck="false"
        :placeholder="t('filters.searchPlaceholder')"
      />
    </div>

    <!-- Native radio buttons: one choice, arrow keys move between races. -->
    <fieldset class="race-filter">
      <legend class="filters__label">{{ t('filters.race') }}</legend>
      <div class="race-filter__chips">
        <label class="chip">
          <input v-model="race" type="radio" name="race" :value="null" />
          {{ t('filters.allRaces') }}
          <span class="chip__count">{{ total }}</span>
        </label>
        <label v-for="option in races" :key="option.race" class="chip" :style="{ '--chip-aura': raceAura(option.race) }">
          <input v-model="race" type="radio" name="race" :value="option.race" />
          <span class="chip__swatch" aria-hidden="true"></span>
          {{ raceName(option.race, locale) }}
          <span class="chip__count">{{ option.count }}</span>
        </label>
      </div>
    </fieldset>
  </div>
</template>

<style scoped>
/* The search and the races sit directly in the page's grid: on wide screens the search goes next
   to the title, and the races get a row of their own. */
.filters {
  display: contents;
}

.filters__label {
  display: block;
  margin-bottom: var(--space-2);
  padding: 0;
  color: var(--ink-soft);
  font-size: var(--text-sm);
  font-weight: 600;
}

/* The search icon is a scouter reticle. */
.search__input {
  width: 100%;
  min-height: 3rem;
  padding: 0 var(--space-4) 0 2.75rem;
  border: 1px solid var(--line);
  border-radius: 0;
  background: var(--panel)
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%238b95ab' stroke-width='2'%3E%3Ccircle cx='12' cy='12' r='6.5'/%3E%3Cpath d='M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4'/%3E%3C/svg%3E")
    no-repeat 0.9rem center / 1.2rem;
  color: var(--ink);
  font-size: var(--text-lg);
}

.search__input:hover {
  border-color: var(--line-strong);
}

.search__input::placeholder {
  color: var(--ink-faint);
}

.race-filter {
  grid-column: 1 / -1;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}

.race-filter__chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  min-height: 2.25rem;
}

.chip {
  --chip-aura: var(--ink);
  position: relative;
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: var(--space-2);
  min-height: 2.25rem;
  padding: 0 var(--space-3);
  border: 1px solid var(--line);
  background: var(--panel);
  font-size: var(--text-sm);
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
}

/* The radio stays in the page (focusable, announced); the chip is its visible face. */
.chip input {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: 0;
  opacity: 0;
  pointer-events: none;
}

.chip__swatch {
  width: 0.625rem;
  height: 0.625rem;
  background: var(--chip-aura);
  forced-color-adjust: none; /* a colour sample: keep it in Windows high contrast */
}

.chip__count {
  color: var(--ink-faint);
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.chip:hover {
  border-color: var(--chip-aura);
}

.chip:has(input:checked) {
  border-color: var(--chip-aura);
  background: var(--chip-aura);
  color: var(--ground);
}

.chip:has(input:checked) .chip__count {
  color: inherit;
}

.chip:has(input:checked) .chip__swatch {
  background: var(--ground);
}

.chip:has(input:focus-visible) {
  outline: 2px solid var(--ink);
  outline-offset: 2px;
}

/* Windows high contrast removes backgrounds: mark the chosen race with its border instead. */
@media (forced-colors: active) {
  .chip:has(input:checked) {
    border: 3px solid Highlight;
  }

  .chip:has(input:checked) .chip__swatch {
    background: var(--chip-aura);
  }
}

/* On phones the chips scroll sideways instead of stacking up above the fighters. */
@media (max-width: 40rem) {
  .race-filter__chips {
    flex-wrap: nowrap;
    margin-inline: calc(-1 * var(--space-4));
    padding: var(--space-1) var(--space-4);
    overflow-x: auto;
    scrollbar-width: thin;
  }
}
</style>
