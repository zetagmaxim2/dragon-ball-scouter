<script setup lang="ts">
// The transformations on a fighter's page, as small numbered cards. They're lit in the race's
// colour, which the page sets (--fc-race-aura).
import { useId } from 'vue'
import { useI18n } from 'vue-i18n'
import FighterPortrait from '@/components/fighter-card/FighterPortrait.vue'
import { transformationFraming } from '@/components/fighter-card/framing'
import type { FighterDetail } from '@/domain/fighter'
import { formatPower } from '@/domain/power'
import { useLocale } from '@/i18n'

defineProps<{ fighter: FighterDetail }>()

const { t } = useI18n()
const locale = useLocale()
const titleId = useId()
</script>

<template>
  <section class="forms" :aria-labelledby="titleId">
    <h2 :id="titleId">{{ t('fighter.transformations') }}</h2>
    <!-- An ordered list: the API gives the forms from weakest to strongest. -->
    <ol v-if="fighter.transformations.length" class="forms__list" role="list">
      <li v-for="(form, index) in fighter.transformations" :key="form.id" class="fc form">
        <FighterPortrait :image="form.image" :framing="transformationFraming(form.id)" loading="lazy" />
        <span class="form__step" aria-hidden="true">{{ index + 1 }}</span>
        <span class="fc-info">
          <span class="fc-name form__name">{{ form.name }}</span>
          <span class="fc-reading form__ki">
            <span class="fc-reading-label">{{ t('card.ki') }}</span>
            {{ form.ki ? formatPower(form.ki, locale) : t('card.unknownKi') }}
          </span>
        </span>
      </li>
    </ol>
    <p v-else class="forms__none">{{ t('fighter.noTransformations', { name: fighter.name }) }}</p>
  </section>
</template>

<style scoped>
.forms {
  margin-top: var(--space-8);
}

.forms h2 {
  font-size: var(--text-3xl);
  font-weight: 800;
  font-stretch: var(--stretch-display);
  text-transform: uppercase;
}

.forms__list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(10.5rem, 42vw), 1fr));
  gap: var(--space-5) var(--space-4);
  margin: var(--space-4) 0 0;
  padding: 0;
  list-style: none;
}

/* Transformations fill their box instead of rising above it: some of these pictures have a solid
   background. Taller than the box and filled from the top, to keep the head and chest in view. */
.form :deep(.fc-panel) {
  inset: 0;
}

.form :deep(.fc-stage) {
  clip-path: inset(0 0 0.5rem);
}

.form :deep(.fc-portrait) {
  inset: 0;
  width: 100%;
  height: 120%;
  object-fit: cover;
  object-position: 50% 0;
  translate: none;
}

.form__step {
  position: absolute;
  top: 0;
  left: 0;
  display: grid;
  place-items: center;
  width: 1.75rem;
  height: 1.75rem;
  background: var(--panel);
  font-weight: 750;
  font-stretch: var(--stretch-display);
}

.form__name {
  padding-bottom: var(--space-2);
}

.forms__none {
  margin-top: var(--space-3);
  color: var(--ink-soft);
}
</style>
