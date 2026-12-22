<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { type LocationQueryValue, useRoute, useRouter } from 'vue-router'
import type { ApiErrorCode } from '@/api'
import FighterCardView from '@/components/fighter-card/FighterCardView.vue'
import RosterFilters from '@/components/RosterFilters.vue'
import { useDebounced } from '@/composables/useDebounced'
import { usePageTitle } from '@/composables/usePageTitle'
import { filterFighters, raceCounts } from '@/domain/search'
import { useLocale } from '@/i18n'
import { useRosterStore } from '@/stores/roster'

/** Cards in the first row load their portrait right away; the rest load as they scroll into view. */
const EAGER_PORTRAITS = 6

const { t } = useI18n()
const locale = useLocale()
const roster = useRosterStore()

usePageTitle(() => t('roster.pageTitle'))
void roster.load()

const route = useRoute()
const router = useRouter()

/** One value of the URL's query string ("?q=go"); '' when it's missing or given twice. */
function fromUrl(value: LocationQueryValue | LocationQueryValue[] | undefined): string {
  return typeof value === 'string' ? value : ''
}

// The search is kept in the URL, so a filtered list can be shared or bookmarked, and Back returns
// to it. These refs drive the page and the URL follows them. replace(), not push(): typing a name
// shouldn't fill the browser history.
const query = ref(fromUrl(route.query.q))
const race = ref<string | null>(fromUrl(route.query.race) || null)

watch([query, race], ([q, r]) => {
  if (route.name !== 'roster') return // leaving the page
  const wanted = { q: q.trim() || undefined, race: r ?? undefined }
  if (wanted.q === (fromUrl(route.query.q) || undefined) && wanted.race === (fromUrl(route.query.race) || undefined)) return
  void router.replace({ query: { ...route.query, ...wanted } })
})

// And the other way, when a link opens another search while the page is shown.
watch(
  () => route.query,
  (urlQuery) => {
    if (route.name !== 'roster') return
    const q = fromUrl(urlQuery.q)
    if (q !== query.value.trim()) query.value = q // the URL has no trailing spaces: keep the user's
    race.value = fromUrl(urlQuery.race) || null
  },
)

// The whole roster is in memory, so filtering happens on every keystroke without a request.
const visible = computed(() => filterFighters(roster.fighters, { query: query.value, race: race.value }))
const races = computed(() => raceCounts(roster.fighters))
const filtering = computed(() => query.value.trim() !== '' || race.value !== null)

const cardLabels = computed(() => ({ ki: t('card.ki'), unknownKi: t('card.unknownKi') }))

/** The scouter's readout under the title. */
const readout = computed(() => {
  if (roster.status === 'error') return ''
  if (roster.status !== 'ready') return t('roster.scanning')
  const total = roster.fighters.length
  if (!filtering.value) return t('roster.detected', total)
  return t('roster.showing', { n: visible.value.length, total }, visible.value.length)
})

/** Screen readers hear the count once typing pauses, not after every key. */
const announcement = useDebounced(() => readout.value, 500)

function clearFilters() {
  query.value = ''
  race.value = null
}

function errorMessage(code: ApiErrorCode | null): string {
  return t(`errors.${code ?? 'network'}`)
}
</script>

<template>
  <div class="roster page">
    <header class="roster__intro">
      <h1 class="display">{{ t('roster.title') }}</h1>
      <p class="roster__readout" :class="{ 'roster__readout--scanning': roster.status === 'loading' }" aria-hidden="true">
        {{ readout }}
      </p>
      <p class="visually-hidden" role="status">{{ announcement }}</p>
    </header>

    <RosterFilters v-model:query="query" v-model:race="race" :races :total="roster.fighters.length" />

    <div v-if="roster.status === 'error'" class="roster__error" role="alert">
      <h2>{{ t('roster.errorTitle') }}</h2>
      <p>{{ errorMessage(roster.error) }}</p>
      <button class="btn" type="button" @click="roster.load()">{{ t('roster.retry') }}</button>
    </div>

    <template v-else-if="roster.status === 'ready'">
      <ul v-if="visible.length" class="roster__grid" role="list">
        <li v-for="(fighter, index) in visible" :key="fighter.id">
          <!-- custom: the card renders its own <a>; navigate() keeps Ctrl+click working. -->
          <RouterLink v-slot="{ href, navigate }" :to="{ name: 'fighter', params: { id: fighter.id } }" custom>
            <FighterCardView
              :fighter
              :locale
              :labels="cardLabels"
              :href
              :priority="index < EAGER_PORTRAITS"
              @click="navigate"
            />
          </RouterLink>
        </li>
      </ul>

      <div v-else class="roster__empty">
        <h2>{{ t('roster.emptyTitle') }}</h2>
        <p>{{ t('roster.emptyBody') }}</p>
        <button class="btn btn--quiet" type="button" @click="clearFilters">{{ t('roster.clearFilters') }}</button>
      </div>
    </template>

    <ul v-else class="roster__grid" aria-hidden="true">
      <li v-for="n in 12" :key="n"><span class="roster__placeholder"></span></li>
    </ul>
  </div>
</template>

<style scoped>
/* One column on phones. On wide screens the title and the search share the first row, so the
   fighters start higher. */
.roster {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-5);
  padding-top: var(--space-6);
}

.roster__grid,
.roster__error,
.roster__empty {
  grid-column: 1 / -1;
}

@media (min-width: 56rem) {
  .roster {
    grid-template-columns: minmax(0, 1fr) 24rem;
    align-items: end;
    padding-top: var(--space-7);
  }
}

.roster__readout {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  min-height: 1.6em;
  margin: var(--space-2) 0 0;
  color: var(--scouter);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

/* The scouter's indicator light. */
.roster__readout:not(:empty)::before {
  content: '';
  width: 0.5rem;
  height: 0.5rem;
  background: currentColor;
}

.roster__readout--scanning::before {
  animation: blink 0.9s steps(2, jump-none) infinite;
}

@keyframes blink {
  50% {
    opacity: 0.25;
  }
}

.roster__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(10.5rem, 42vw), 1fr));
  gap: var(--space-5) var(--space-4);
  margin: 0;
  padding: 0;
  list-style: none;
}

/* The boxes of the cards to come. */
.roster__placeholder {
  display: block;
  aspect-ratio: 2 / 3;
  border-top: 1.5rem solid transparent;
  background: linear-gradient(180deg, var(--panel-raised), var(--panel)) padding-box;
  animation: pulse 1.6s ease-in-out infinite;
}

@keyframes pulse {
  50% {
    opacity: 0.5;
  }
}

.roster__error,
.roster__empty {
  max-width: 40rem;
  padding: var(--space-5);
  border: 1px solid var(--line);
  background: var(--panel);
}

.roster__error {
  border-top: 3px solid var(--star);
}

.roster__error h2,
.roster__empty h2 {
  font-size: var(--text-2xl);
}

.roster__error p,
.roster__empty p {
  margin: var(--space-2) 0 var(--space-4);
  color: var(--ink-soft);
}
</style>
