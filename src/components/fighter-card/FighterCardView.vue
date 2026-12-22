<script setup lang="ts">
// A fighter's card: their cutout standing in a box lit in their race's colour, with their name,
// race and scouter reading.
// Presentational only. Its styles live in fighter-card.css (not in this file), so the same look
// can be loaded globally in the app and inside the Shadow DOM of the <fighter-card> widget.
import { computed } from 'vue'
import type { Fighter } from '@/domain/fighter'
import type { Locale } from '@/domain/locale'
import { formatPower } from '@/domain/power'
import { raceAura, raceName } from '@/domain/race'
import { portraitFraming } from './framing'

export interface FighterCardLabels {
  ki: string
  unknownKi: string
}

const props = defineProps<{
  fighter: Fighter
  locale: Locale
  labels: FighterCardLabels
  /** Makes the card a link (in the app, to the fighter's page). */
  href?: string
  /** Makes the card a toggle button, pressed when `selected` (the widget uses this). */
  selectable?: boolean
  selected?: boolean
  /** Loads the portrait right away instead of lazily: for cards visible without scrolling. */
  priority?: boolean
}>()

const tag = computed(() => (props.href ? 'a' : props.selectable ? 'button' : 'div'))

const reading = computed(() =>
  props.fighter.ki ? formatPower(props.fighter.ki, props.locale) : props.labels.unknownKi,
)
</script>

<template>
  <component
    :is="tag"
    class="fc"
    :href
    :type="tag === 'button' ? 'button' : undefined"
    :aria-pressed="tag === 'button' ? String(selected) : undefined"
    :style="{ '--fc-race-aura': raceAura(fighter.race) }"
  >
    <span class="fc-panel"></span>
    <span class="fc-stage">
      <img
        v-if="fighter.image"
        class="fc-portrait"
        :style="portraitFraming(fighter.id)"
        :src="fighter.image"
        alt=""
        :loading="priority ? 'eager' : 'lazy'"
        decoding="async"
        width="400"
        height="500"
      />
    </span>
    <span class="fc-info">
      <span class="fc-name">{{ fighter.name }}</span>
      <span class="fc-race">{{ raceName(fighter.race, locale) }}</span>
      <span class="fc-reading"><span class="fc-reading-label">{{ labels.ki }}</span> {{ reading }}</span>
    </span>
    <span v-if="tag === 'button' && selected" class="fc-badge" aria-hidden="true">
      <svg viewBox="0 0 16 16"><path d="M3.5 8.5 6.5 11.5 12.5 4.5" /></svg>
    </span>
  </component>
</template>
