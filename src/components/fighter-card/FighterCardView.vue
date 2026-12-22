<script setup lang="ts">
// A fighter's card: portrait on their race's aura, name plate and scouter reading.
// Presentational only. Its styles live in fighter-card.css (not in this file), so the same look
// can be loaded globally in the app and inside the Shadow DOM of the <fighter-card> widget.
import { computed } from 'vue'
import type { Fighter } from '@/domain/fighter'
import type { Locale } from '@/domain/locale'
import { formatPower } from '@/domain/power'
import { raceAura, raceName } from '@/domain/race'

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
  /** Loads the portrait right away instead of lazily: for cards visible without scrolling. */
  priority?: boolean
}>()

const reading = computed(() =>
  props.fighter.ki ? formatPower(props.fighter.ki, props.locale) : props.labels.unknownKi,
)
</script>

<template>
  <component :is="href ? 'a' : 'div'" class="fc" :href :style="{ '--fc-aura': raceAura(fighter.race) }">
    <span class="fc-frame">
      <img
        v-if="fighter.image"
        class="fc-portrait"
        :src="fighter.image"
        alt=""
        :loading="priority ? 'eager' : 'lazy'"
        decoding="async"
        width="400"
        height="500"
      />
    </span>
    <span class="fc-plate">
      <span class="fc-name">{{ fighter.name }}</span>
      <span class="fc-race">{{ raceName(fighter.race, locale) }}</span>
      <span class="fc-reading"><span class="fc-reading-label">{{ labels.ki }}</span> {{ reading }}</span>
    </span>
  </component>
</template>
