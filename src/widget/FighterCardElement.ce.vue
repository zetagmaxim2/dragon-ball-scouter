<script setup lang="ts">
// Inside <fighter-card>: fetches one fighter and shows the same card as the app.
// The host page owns the selection: it hears fighter-select and sets the `selected` attribute,
// like it would for any native control. So a page can allow one selection, or many.
import { computed, ref, shallowRef, useHost, watch } from 'vue'
import { ApiError, createApiClient, type ApiErrorCode } from '@/api/client'
import FighterCardView from '@/components/fighter-card/FighterCardView.vue'
import type { Fighter } from '@/domain/fighter'
import { isLocale, type Locale } from '@/domain/locale'
import type { FighterSelectDetail } from './events'
import { widgetText } from './text'

const props = defineProps<{
  /** The fighter's id in the Dragon Ball API (attribute fighter-id). */
  fighterId?: number
  /** "en" or "fr". Without it, the card follows the closest lang attribute on the page. */
  locale?: string
  /** Set by the host page: shows the card as selected. */
  selected?: boolean
}>()

const host = useHost()
const api = createApiClient()

const fighter = shallowRef<Fighter | null>(null)
const error = ref<ApiErrorCode | null>(null)

const lang = computed<Locale>(() => {
  const wanted = (props.locale ?? host?.closest('[lang]')?.getAttribute('lang') ?? '').slice(0, 2).toLowerCase()
  return isLocale(wanted) ? wanted : 'en'
})
const text = computed(() => widgetText[lang.value])
const message = computed(() => {
  if (!error.value) return text.value.loading
  return error.value === 'not_found' ? text.value.notFound(props.fighterId) : text.value.failed
})

async function load(id: unknown) {
  fighter.value = null
  error.value = null
  // Attributes are strings: Vue turns "1" into 1, but leaves "abc" as it is.
  if (typeof id !== 'number' || !Number.isInteger(id) || id < 1) {
    error.value = 'not_found'
    return
  }
  try {
    const result = await api.getFighter(id)
    if (id === props.fighterId) fighter.value = result // ignore answers for an id that changed since
  } catch (e) {
    if (id === props.fighterId) error.value = e instanceof ApiError ? e.code : 'network'
  }
}

watch(() => props.fighterId, load, { immediate: true })

function select() {
  if (!fighter.value || !host) return
  const { id, name, race } = fighter.value
  const detail: FighterSelectDetail = { id, name, race }
  // Bubbles, so a page can listen once on a container; composed, to leave any shadow root it's in.
  host.dispatchEvent(new CustomEvent('fighter-select', { detail, bubbles: true, composed: true }))
}
</script>

<template>
  <FighterCardView v-if="fighter" :fighter :locale="lang" :labels="text" selectable :selected @click="select" />
  <div v-else class="fc">
    <span class="fc-frame"></span>
    <span class="fc-plate">
      <span class="fc-message">{{ message }}</span>
    </span>
  </div>
</template>
