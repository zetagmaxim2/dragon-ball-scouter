<script setup lang="ts">
import { computed, nextTick, ref, shallowRef, useId, useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { ApiError, type ApiErrorCode } from '@/api'
import AddToSquadDialog from '@/components/AddToSquadDialog.vue'
import { portraitFraming, transformationFraming } from '@/components/fighter-card/framing'
import { usePageTitle } from '@/composables/usePageTitle'
import type { FighterDetail } from '@/domain/fighter'
import { formatPower, type Power } from '@/domain/power'
import { raceAura, raceName } from '@/domain/race'
import { translateTerm } from '@/domain/vocabulary'
import { useLocale } from '@/i18n'
import { useFighterDetailsStore } from '@/stores/fighterDetails'
import { useSquadStore } from '@/stores/squad'

const props = defineProps<{ id: number }>()

const { t } = useI18n()
const locale = useLocale()
const details = useFighterDetailsStore()
const squad = useSquadStore()
const formsTitleId = useId()
const recruitDialog = useTemplateRef<InstanceType<typeof AddToSquadDialog>>('recruitDialog')
const squadStatus = useTemplateRef<HTMLElement>('squadStatus')

const fighter = shallowRef<FighterDetail | null>(null)
const status = ref<'loading' | 'ready' | 'error'>('loading')
const error = ref<ApiErrorCode | null>(null)

async function load(id: number) {
  status.value = 'loading'
  error.value = null
  fighter.value = null
  try {
    const detail = await details.load(id)
    if (id !== props.id) return // the user already moved on to another fighter
    fighter.value = detail
    status.value = 'ready'
  } catch (e) {
    if (id !== props.id) return
    error.value = e instanceof ApiError ? e.code : 'network'
    status.value = 'error'
  }
}

watch(() => props.id, load, { immediate: true })

// One <h1> for every state, so the focus it gets after navigation survives the data arriving.
const heading = computed(() => {
  if (fighter.value) return fighter.value.name
  if (status.value === 'error') return error.value === 'not_found' ? t('fighter.notFoundTitle') : t('fighter.errorTitle')
  return t('fighter.loading')
})

usePageTitle(() => heading.value)

const reading = (power: Power | null) => (power ? formatPower(power, locale.value) : t('card.unknownKi'))

const member = computed(() => squad.memberFor(props.id))

/** The add button is replaced by "In your squad as …": focus that message, which also confirms. */
async function onAdded() {
  await nextTick()
  squadStatus.value?.focus()
}
</script>

<template>
  <article class="detail page" :style="fighter ? { '--fc-race-aura': raceAura(fighter.race) } : undefined">
    <RouterLink class="detail__back" to="/">
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
      {{ t('fighter.back') }}
    </RouterLink>

    <div class="detail__layout" :class="{ 'detail__layout--ready': status === 'ready' }">
      <!-- The same box as the fighter's card (fighter-card.css), at full height. -->
      <div class="fc detail__portrait">
        <span class="fc-panel"></span>
        <span class="fc-stage">
          <img
            v-if="fighter?.image"
            class="fc-portrait"
            :style="portraitFraming(fighter.id)"
            :src="fighter.image"
            alt=""
            width="500"
            height="1125"
            fetchpriority="high"
          />
        </span>
      </div>

      <div class="detail__info">
        <h1 class="display detail__name" :class="{ 'detail__name--muted': !fighter }">{{ heading }}</h1>

        <template v-if="fighter">
          <dl class="detail__facts">
            <div>
              <dt>{{ t('fighter.race') }}</dt>
              <dd><span class="detail__swatch" aria-hidden="true"></span>{{ raceName(fighter.race, locale) }}</dd>
            </div>
            <div v-if="fighter.gender">
              <dt>{{ t('fighter.gender') }}</dt>
              <dd>{{ translateTerm(fighter.gender, locale) }}</dd>
            </div>
            <div v-if="fighter.affiliation">
              <dt>{{ t('fighter.affiliation') }}</dt>
              <dd>{{ translateTerm(fighter.affiliation, locale) }}</dd>
            </div>
            <div v-if="fighter.planet">
              <dt>{{ t('fighter.planet') }}</dt>
              <dd>
                {{ fighter.planet.name }}
                <span v-if="fighter.planet.isDestroyed" class="detail__tag">{{ t('fighter.destroyed') }}</span>
              </dd>
            </div>
          </dl>

          <section class="reading">
            <h2 class="reading__title">{{ t('fighter.reading') }}</h2>
            <dl class="reading__values">
              <div>
                <dt>{{ t('fighter.baseKi') }}</dt>
                <dd>{{ reading(fighter.ki) }}</dd>
              </div>
              <div>
                <dt>{{ t('fighter.maxKi') }}</dt>
                <dd>{{ reading(fighter.maxKi) }}</dd>
              </div>
            </dl>
          </section>

          <div class="detail__squad">
            <p v-if="member" ref="squadStatus" class="detail__squad-note" tabindex="-1">
              {{ t('fighter.inSquad', { nickname: member.nickname }) }}
              <RouterLink to="/squad">{{ t('fighter.seeSquad') }}</RouterLink>
            </p>
            <p v-else-if="squad.isFull" class="detail__squad-note">
              {{ t('fighter.squadFull') }}
              <RouterLink to="/squad">{{ t('fighter.seeSquad') }}</RouterLink>
            </p>
            <template v-else>
              <button class="btn" type="button" @click="recruitDialog?.open()">{{ t('fighter.addToSquad') }}</button>
              <AddToSquadDialog ref="recruitDialog" :fighter @added="onAdded" />
            </template>
          </div>

          <section v-if="fighter.description" class="detail__about">
            <h2>{{ t('fighter.about') }}</h2>
            <p class="detail__note">{{ t('fighter.aboutNote') }}</p>
            <p lang="es">{{ fighter.description }}</p>
          </section>
        </template>

        <div v-else-if="status === 'error'" class="detail__error" role="alert">
          <p>{{ t(`errors.${error ?? 'network'}`) }}</p>
          <RouterLink v-if="error === 'not_found'" class="btn" to="/">{{ t('notFound.back') }}</RouterLink>
          <button v-else class="btn" type="button" @click="load(id)">{{ t('roster.retry') }}</button>
        </div>

        <div v-else class="detail__placeholder" aria-hidden="true">
          <span></span><span></span><span></span>
        </div>
      </div>
    </div>

    <section v-if="fighter" class="forms" :aria-labelledby="formsTitleId">
      <h2 :id="formsTitleId">{{ t('fighter.transformations') }}</h2>
      <!-- An ordered list: the API gives the forms from weakest to strongest. -->
      <ol v-if="fighter.transformations.length" class="forms__list" role="list">
        <li v-for="(form, index) in fighter.transformations" :key="form.id" class="fc form">
          <span class="fc-panel"></span>
          <span class="fc-stage">
            <img
              v-if="form.image"
              class="fc-portrait"
              :style="transformationFraming(form.id)"
              :src="form.image"
              alt=""
              width="400"
              height="500"
              loading="lazy"
              decoding="async"
            />
          </span>
          <span class="form__step" aria-hidden="true">{{ index + 1 }}</span>
          <span class="fc-info">
            <span class="fc-name form__name">{{ form.name }}</span>
            <span class="fc-reading form__ki"><span class="fc-reading-label">{{ t('card.ki') }}</span> {{ reading(form.ki) }}</span>
          </span>
        </li>
      </ol>
      <p v-else class="forms__none">{{ t('fighter.noTransformations', { name: fighter.name }) }}</p>
    </section>
  </article>
</template>

<style scoped>
.detail {
  padding-top: var(--space-4);
}

.detail__back {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  min-height: 2.75rem;
  color: var(--ink-soft);
  font-weight: 600;
  text-decoration: none;
}

.detail__back:hover {
  color: var(--ink);
}

.detail__back svg {
  width: 1rem;
  height: 1rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
}

.detail__layout {
  display: grid;
  gap: var(--space-5);
  margin-top: var(--space-2);
}

/* Sized by its column, not by the image, so the page doesn't jump when the image arrives. Never
   narrower than 3/4: the sides would cut raised arms. With no text over the picture, there's room
   for a slightly larger figure than on the card. */
.detail__portrait {
  --fc-face-line: 22%;
  --fc-scale: 1.1;
  width: 100%;
  aspect-ratio: 3 / 4;
  max-height: min(54vh, 27rem);
}

.detail__portrait .fc-panel {
  top: 7%;
}

/* The box is unlit until its fighter arrives. */
.detail__layout:not(.detail__layout--ready) .fc-panel {
  outline-color: var(--line);
  background: linear-gradient(180deg, var(--panel-raised), var(--panel));
}

.detail__portrait .fc-stage {
  clip-path: inset(-10% -1px 0);
}

@media (min-width: 48rem) {
  .detail__layout {
    grid-template-columns: minmax(16rem, 2fr) 3fr;
    align-items: start;
    gap: var(--space-7);
  }

  .detail__portrait {
    max-height: 78vh;
  }
}

/* The scouter scan: one green sweep when the reading arrives, then the numbers appear. */
.detail__layout--ready .detail__portrait::after {
  content: '';
  position: absolute;
  inset-inline: 0;
  top: 7%;
  height: 3px;
  background: var(--scouter);
  box-shadow: 0 0 18px 4px rgb(94 242 160 / 0.6);
  animation: scan 1s cubic-bezier(0.4, 0, 0.2, 1) both;
}

@keyframes scan {
  85% {
    opacity: 1;
  }
  to {
    top: 100%;
    opacity: 0;
  }
}

.detail__layout--ready .reading__values dd {
  animation: reading-in 450ms 650ms both;
}

@keyframes reading-in {
  from {
    opacity: 0;
    transform: translateY(4px);
  }
}

.detail__name {
  font-size: clamp(var(--text-4xl), 1.8rem + 4vw, 5.5rem);
  overflow-wrap: anywhere;
}

.detail__name--muted {
  color: var(--ink-faint);
}

@media (min-width: 48rem) {
  .detail__name {
    margin-top: var(--space-6);
  }
}

/* Facts and readings are cells of one board: a 1px gap between them, a 1px line around each. */
.detail__facts,
.reading__values {
  display: grid;
  gap: 1px;
  margin: 0;
}

.detail__facts {
  grid-template-columns: 1fr 1fr;
  margin-top: var(--space-5);
}

@media (min-width: 64rem) {
  .detail__facts {
    grid-template-columns: repeat(auto-fit, minmax(8.5rem, 1fr));
  }
}

.detail__facts div,
.reading__values div {
  padding: var(--space-3) var(--space-4);
  background: var(--panel);
  box-shadow: 0 0 0 1px var(--line);
}

.detail__facts dt,
.reading__values dt {
  color: var(--ink-faint);
  font-size: var(--text-sm);
  font-weight: 600;
}

.detail__facts dd {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-1) var(--space-2);
  margin: 0;
  font-weight: 650;
}

.detail__swatch {
  width: 0.625rem;
  height: 0.625rem;
  background: var(--fc-race-aura);
  forced-color-adjust: none; /* a colour sample: keep it in Windows high contrast */
}

.detail__tag {
  padding: 0 var(--space-2);
  border: 1px solid currentColor;
  color: var(--star-text);
  font-size: var(--text-xs);
  font-weight: 700;
}

.reading {
  margin-top: var(--space-5);
}

.reading__title {
  margin-bottom: var(--space-2);
  color: var(--scouter);
  font-size: var(--text-md);
  font-weight: 600;
  font-stretch: var(--stretch-text);
}

.reading__values {
  grid-template-columns: repeat(auto-fit, minmax(min(13rem, 100%), 1fr));
}

.reading__values dd {
  margin: var(--space-1) 0 0;
  color: var(--scouter);
  font-size: var(--text-3xl);
  font-weight: 800;
  font-stretch: var(--stretch-display);
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
}

.detail__squad {
  margin-top: var(--space-5);
}

.detail__squad-note {
  margin: 0;
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--line);
  border-left: 3px solid var(--orange);
  background: var(--panel);
  font-weight: 600;
}

.detail__squad-note a {
  margin-left: var(--space-1);
  color: var(--orange-bright);
}

.detail__about {
  max-width: 65ch;
  margin-top: var(--space-6);
}

.detail__about h2 {
  font-size: var(--text-xl);
}

.detail__note {
  margin: var(--space-1) 0 var(--space-2);
  color: var(--ink-faint);
  font-size: var(--text-sm);
}

.detail__about p[lang] {
  color: var(--ink-soft);
}

.detail__error {
  max-width: 40rem;
  margin-top: var(--space-5);
  padding: var(--space-5);
  border: 1px solid var(--line);
  border-top: 3px solid var(--star);
  background: var(--panel);
}

.detail__error p {
  color: var(--ink-soft);
}

.detail__placeholder {
  display: grid;
  gap: var(--space-4);
  margin-top: var(--space-5);
}

.detail__placeholder span {
  height: 4rem;
  background: var(--panel-raised);
  animation: pulse 1.6s ease-in-out infinite;
}

.detail__placeholder span:nth-child(2) {
  height: 6rem;
}

.detail__placeholder span:nth-child(3) {
  width: 10rem;
  height: 3rem;
}

@keyframes pulse {
  50% {
    opacity: 0.5;
  }
}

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
.form .fc-panel {
  inset: 0;
}

.form .fc-stage {
  clip-path: inset(0 0 0.5rem);
}

.form .fc-portrait {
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
