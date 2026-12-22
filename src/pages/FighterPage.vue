<script setup lang="ts">
import { computed, nextTick, ref, shallowRef, useId, useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { ApiError, type ApiErrorCode } from '@/api'
import AddToSquadDialog from '@/components/AddToSquadDialog.vue'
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
  <article class="detail page" :style="fighter ? { '--aura': raceAura(fighter.race) } : undefined">
    <RouterLink class="detail__back" to="/">
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
      {{ t('fighter.back') }}
    </RouterLink>

    <div class="detail__layout" :class="{ 'detail__layout--ready': status === 'ready' }">
      <div class="detail__portrait">
        <img v-if="fighter?.image" :src="fighter.image" alt="" width="500" height="1125" fetchpriority="high" />
      </div>

      <div class="detail__info">
        <h1 class="display detail__name" :class="{ 'detail__name--muted': !fighter }">{{ heading }}</h1>

        <template v-if="fighter">
          <dl class="detail__facts">
            <div>
              <dt>{{ t('fighter.race') }}</dt>
              <dd><span class="detail__aura-dot" aria-hidden="true"></span>{{ raceName(fighter.race, locale) }}</dd>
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
        <li v-for="(form, index) in fighter.transformations" :key="form.id" class="form">
          <span class="form__step" aria-hidden="true">{{ index + 1 }}</span>
          <span class="form__frame">
            <img v-if="form.image" :src="form.image" alt="" width="400" height="500" loading="lazy" decoding="async" />
          </span>
          <span class="form__name">{{ form.name }}</span>
          <span class="form__ki">{{ reading(form.ki) }}</span>
        </li>
      </ol>
      <p v-else class="forms__none">{{ t('fighter.noTransformations', { name: fighter.name }) }}</p>
    </section>
  </article>
</template>

<style scoped>
.detail {
  --aura: var(--ink-faint);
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
  margin-top: var(--space-3);
}

@media (min-width: 48rem) {
  .detail__layout {
    grid-template-columns: minmax(15rem, 2fr) 3fr;
    align-items: start;
    gap: var(--space-7);
  }
}

/* Full-body portrait standing in its aura. Its height is fixed, not set by the image, so the
   page doesn't jump when the image arrives. */
.detail__portrait {
  position: relative;
  display: grid;
  place-items: end center;
  height: min(52vh, 26rem);
  overflow: hidden;
  background: radial-gradient(60% 45% at 50% 42%, color-mix(in srgb, var(--aura) 45%, transparent), transparent 70%);
}

.detail__portrait img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: center bottom;
}

@media (min-width: 48rem) {
  .detail__portrait {
    height: min(72vh, 44rem);
  }
}

/* The scouter scan: one green sweep when the reading arrives, then the numbers appear. */
.detail__layout--ready .detail__portrait::after {
  content: '';
  position: absolute;
  inset-inline: 0;
  top: 0;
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
    filter: blur(2px);
  }
}

.detail__name {
  font-size: clamp(var(--text-4xl), 1.8rem + 4vw, 5.5rem);
  overflow-wrap: anywhere;
}

.detail__name--muted {
  color: var(--ink-faint);
  text-shadow: none;
}

.detail__facts {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3) var(--space-6);
  margin: var(--space-4) 0 0;
}

.detail__facts div {
  display: grid;
  gap: 0.125rem;
}

.detail__facts dt {
  color: var(--ink-faint);
  font-size: var(--text-sm);
  font-weight: 600;
}

.detail__facts dd {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin: 0;
  font-weight: 600;
}

.detail__aura-dot {
  width: 0.65rem;
  height: 0.65rem;
  border-radius: 50%;
  background: var(--aura);
  box-shadow: 0 0 10px var(--aura);
}

.detail__tag {
  padding: 0 var(--space-2);
  border: 1px solid currentColor;
  border-radius: 999px;
  color: var(--star-text);
  font-size: var(--text-xs);
  font-weight: 700;
}

.reading {
  margin-top: var(--space-6);
  padding: var(--space-4) var(--space-5);
  border-left: 3px solid var(--scouter);
  background: linear-gradient(90deg, rgb(94 242 160 / 0.1), rgb(94 242 160 / 0.02) 70%, transparent);
}

.reading__title {
  color: var(--scouter);
  font-size: var(--text-sm);
  font-weight: 600;
  font-stretch: var(--stretch-text);
}

.reading__values {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3) var(--space-7);
  margin: var(--space-2) 0 0;
}

.reading__values dt {
  color: var(--ink-soft);
  font-size: var(--text-sm);
}

.reading__values dd {
  margin: 0;
  color: var(--scouter);
  font-size: var(--text-3xl);
  font-weight: 800;
  font-stretch: var(--stretch-heading);
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
  text-shadow: 0 0 18px rgb(94 242 160 / 0.35);
}

.detail__squad {
  margin-top: var(--space-5);
}

.detail__squad-note {
  margin: 0;
  color: var(--ink-soft);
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
  border-left: 4px solid var(--star);
  background: rgb(224 48 30 / 0.1);
}

.detail__error p {
  color: var(--ink-soft);
}

.detail__placeholder {
  display: grid;
  gap: var(--space-3);
  margin-top: var(--space-5);
}

.detail__placeholder span {
  height: 1.25rem;
  background: rgb(201 192 230 / 0.1);
  animation: pulse 1.6s ease-in-out infinite;
}

.detail__placeholder span:nth-child(1) {
  width: 60%;
}

.detail__placeholder span:nth-child(2) {
  width: 80%;
  height: 4.5rem;
}

.detail__placeholder span:nth-child(3) {
  width: 70%;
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
  font-stretch: var(--stretch-display);
}

.forms__list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(9.5rem, 42vw), 1fr));
  gap: var(--space-5) var(--space-3);
  margin: var(--space-5) 0 0;
  padding: 0;
  list-style: none;
}

.form {
  position: relative;
  display: grid;
  gap: 0.125rem;
}

.form__step {
  position: absolute;
  z-index: 1;
  top: var(--space-1);
  left: var(--space-4);
  font-size: var(--text-2xl);
  font-weight: 850;
  font-stretch: var(--stretch-display);
  text-shadow: 0 2px 8px rgb(0 0 0 / 0.7);
}

.form__frame {
  display: block;
  aspect-ratio: 4 / 5;
  overflow: hidden;
  clip-path: polygon(var(--slant) 0, 100% 0, calc(100% - var(--slant)) 100%, 0 100%);
  background:
    radial-gradient(70% 55% at 50% 40%, color-mix(in srgb, var(--aura) 45%, transparent), transparent 72%),
    rgb(27 21 71 / 0.85);
}

.form__frame img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 0;
}

.form__name {
  margin-top: var(--space-2);
  font-size: var(--text-lg);
  font-weight: 800;
  font-stretch: var(--stretch-heading);
  line-height: 1.1;
}

.form__ki {
  color: var(--scouter);
  font-size: var(--text-sm);
  font-weight: 650;
  font-variant-numeric: tabular-nums;
}

.forms__none {
  margin-top: var(--space-3);
  color: var(--ink-soft);
}
</style>
