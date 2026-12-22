<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { portraitFraming } from '@/components/fighter-card/framing'
import { usePageTitle } from '@/composables/usePageTitle'
import { formatPower } from '@/domain/power'
import { raceAura, raceName } from '@/domain/race'
import { SQUAD_SIZE, totalPower, type SquadMember } from '@/domain/squad'
import { useLocale } from '@/i18n'
import { useSquadStore } from '@/stores/squad'

const { t } = useI18n()
const locale = useLocale()
const squad = useSquadStore()
const heading = useTemplateRef<HTMLElement>('heading')

usePageTitle(() => t('squad.pageTitle'))

const openSlots = computed(() => SQUAD_SIZE - squad.members.length)
const total = computed(() => formatPower(totalPower(squad.members), locale.value))
const announcement = ref('')

function remove(member: SquadMember) {
  squad.remove(member.fighterId)
  announcement.value = t('squad.removed', { name: member.nickname })
  // The button is gone with its slot: keep focus in a sensible place.
  heading.value?.focus()
}
</script>

<template>
  <div class="squad page">
    <header class="squad__intro">
      <div>
        <h1 ref="heading" class="display" tabindex="-1">{{ t('squad.title') }}</h1>
        <p class="squad__count">{{ t('squad.count', { n: squad.members.length, max: SQUAD_SIZE }, squad.members.length) }}</p>
      </div>
      <dl v-if="squad.members.length" class="squad__total">
        <dt>{{ t('squad.total') }}</dt>
        <dd>{{ total }}</dd>
      </dl>
      <p class="visually-hidden" role="status">{{ announcement }}</p>
    </header>

    <div v-if="!squad.members.length" class="squad__empty">
      <p>{{ t('squad.empty') }}</p>
      <RouterLink class="btn" to="/">{{ t('squad.browse') }}</RouterLink>
    </div>

    <!-- The line-up: six slots, each the same box as a fighter's card (fighter-card.css). -->
    <ul class="squad__slots" role="list">
      <li v-for="member in squad.members" :key="member.fighterId" class="slot" :style="{ '--fc-race-aura': raceAura(member.race) }">
        <div class="fc">
          <span class="fc-panel"></span>
          <span class="fc-stage">
            <img
              v-if="member.image"
              class="fc-portrait"
              :style="portraitFraming(member.fighterId)"
              :src="member.image"
              alt=""
              width="400"
              height="500"
              decoding="async"
            />
          </span>
          <div class="fc-info">
            <p class="fc-name slot__nickname">{{ member.nickname }}</p>
            <p class="fc-race">
              <RouterLink :to="{ name: 'fighter', params: { id: member.fighterId } }">{{ member.name }}</RouterLink>
              <span class="slot__race">{{ raceName(member.race, locale) }}</span>
            </p>
            <p class="fc-reading">
              <span class="fc-reading-label">{{ t('squad.power') }}</span> {{ formatPower(member.power, locale) }}
            </p>
          </div>
        </div>
        <button
          type="button"
          class="slot__remove"
          :aria-label="t('squad.removeLabel', { name: member.nickname })"
          @click="remove(member)"
        >
          {{ t('squad.remove') }}
        </button>
      </li>
      <li v-for="n in openSlots" :key="`open-${n}`" class="slot slot--open">
        <div class="fc">
          <span class="fc-panel"></span>
          <span class="slot__orb" aria-hidden="true"></span>
          <p class="slot__open">{{ t('squad.openSlot') }}</p>
        </div>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.squad {
  padding-top: var(--space-6);
}

.squad__intro {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: var(--space-4) var(--space-6);
}

@media (min-width: 56rem) {
  .squad {
    padding-top: var(--space-7);
  }
}

.squad__count {
  margin: var(--space-2) 0 0;
  color: var(--ink-soft);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

/* The squad's combined reading, in the same cell as the readings on a fighter's page. */
.squad__total {
  min-width: 15rem;
  margin: 0;
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--line);
  background: var(--panel);
}

.squad__total dt {
  color: var(--ink-faint);
  font-size: var(--text-sm);
  font-weight: 600;
}

.squad__total dd {
  margin: 0;
  color: var(--scouter);
  font-size: var(--text-3xl);
  font-weight: 800;
  font-stretch: var(--stretch-display);
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
}

.squad__empty {
  max-width: 40rem;
  margin-top: var(--space-5);
}

.squad__empty p {
  color: var(--ink-soft);
  font-size: var(--text-lg);
}

/* Two, three, then all six slots side by side. */
.squad__slots {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-5) var(--space-4);
  margin: var(--space-5) 0 0;
  padding: 0;
  list-style: none;
}

@media (min-width: 40rem) {
  .squad__slots {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (min-width: 60rem) {
  .squad__slots {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }
}

/* After a long name, the race goes to the next line. */
.slot .fc-race {
  flex-wrap: wrap;
  row-gap: 0;
}

.slot__race {
  color: var(--ink-soft);
}

.slot__remove {
  width: 100%;
  min-height: 2.5rem;
  margin-top: var(--space-3);
  padding: 0 var(--space-3);
  border: 1px solid var(--line);
  background: var(--panel);
  color: var(--star-text);
  font-size: var(--text-sm);
  font-weight: 650;
  cursor: pointer;
}

.slot__remove:hover {
  border-color: var(--star-text);
}

/* An open slot is an unlit box where a Dragon Ball waits for its fighter. */
.slot--open .fc-panel {
  outline-color: var(--line);
  background: linear-gradient(180deg, var(--panel-raised), var(--panel));
}

.slot__orb {
  position: absolute;
  inset: 9% 0 0;
  width: 34%;
  aspect-ratio: 1;
  margin: auto;
  border: 2px solid var(--line-strong);
  border-radius: 50%;
}

.slot__open {
  position: absolute;
  inset: auto 0 0;
  margin: 0;
  padding: 0.375rem 0.625rem;
  color: var(--ink-faint);
  font-size: var(--text-sm);
  font-weight: 600;
}
</style>
