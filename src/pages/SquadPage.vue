<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'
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
    <header>
      <h1 ref="heading" class="display" tabindex="-1">{{ t('squad.title') }}</h1>
      <p class="squad__count">{{ t('squad.count', { n: squad.members.length, max: SQUAD_SIZE }, squad.members.length) }}</p>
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

    <ul class="squad__slots" role="list">
      <li v-for="member in squad.members" :key="member.fighterId" class="slot" :style="{ '--aura': raceAura(member.race) }">
        <span class="slot__frame">
          <img v-if="member.image" :src="member.image" alt="" loading="lazy" decoding="async" />
        </span>
        <div class="slot__plate">
          <p class="slot__nickname">{{ member.nickname }}</p>
          <p class="slot__fighter">
            <RouterLink :to="{ name: 'fighter', params: { id: member.fighterId } }">{{ member.name }}</RouterLink>
            <span class="slot__race">{{ raceName(member.race, locale) }}</span>
          </p>
          <p class="slot__power">
            <span class="slot__label">{{ t('squad.power') }}</span> {{ formatPower(member.power, locale) }}
          </p>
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
        <span class="slot__frame"><span class="slot__orb" aria-hidden="true"></span></span>
        <p class="slot__open">{{ t('squad.openSlot') }}</p>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.squad {
  padding-top: var(--space-7);
}

.squad__count {
  margin: var(--space-3) 0 0;
  color: var(--scouter);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

/* The squad's combined reading, styled like the scouter reading on a fighter's page. */
.squad__total {
  display: inline-grid;
  gap: var(--space-1);
  margin: var(--space-5) 0 0;
  padding: var(--space-3) var(--space-7) var(--space-3) var(--space-4);
  border-left: 3px solid var(--scouter);
  background: linear-gradient(90deg, rgb(94 242 160 / 0.1), rgb(94 242 160 / 0.02) 70%, transparent);
}

.squad__total dt {
  color: var(--ink-soft);
  font-size: var(--text-sm);
}

.squad__total dd {
  margin: 0;
  color: var(--scouter);
  font-size: var(--text-3xl);
  font-weight: 800;
  font-stretch: var(--stretch-heading);
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
  text-shadow: 0 0 18px rgb(94 242 160 / 0.35);
}

.squad__empty {
  max-width: 40rem;
  margin-top: var(--space-5);
}

.squad__empty p {
  color: var(--ink-soft);
  font-size: var(--text-lg);
}

.squad__slots {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(11rem, 42vw), 1fr));
  gap: var(--space-6) var(--space-3);
  margin: var(--space-6) 0 0;
  padding: 0;
  list-style: none;
}

.slot {
  --aura: var(--ink-faint);
  position: relative;
  display: grid;
  align-content: start;
}

.slot__frame {
  position: relative;
  display: grid;
  place-items: center;
  aspect-ratio: 4 / 5;
  overflow: hidden;
  clip-path: polygon(var(--slant) 0, 100% 0, calc(100% - var(--slant)) 100%, 0 100%);
  background:
    radial-gradient(70% 55% at 50% 40%, color-mix(in srgb, var(--aura) 45%, transparent), transparent 72%),
    rgb(27 21 71 / 0.85);
}

.slot__frame img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 0;
}

.slot__plate {
  position: relative;
  margin: -2.5rem var(--space-2) 0 calc(-1 * var(--space-1));
  padding: var(--space-2) calc(var(--slant) + var(--space-1)) var(--space-2) calc(var(--slant) + var(--space-2));
  clip-path: polygon(var(--slant) 0, 100% 0, calc(100% - var(--slant)) 100%, 0 100%);
  background: linear-gradient(90deg, rgb(10 8 30 / 0.94), rgb(10 8 30 / 0.82));
  box-shadow: inset 0 2px 0 color-mix(in srgb, var(--aura) 70%, transparent);
}

.slot__plate p {
  margin: 0;
}

.slot__nickname {
  font-size: var(--text-xl);
  font-weight: 850;
  font-stretch: var(--stretch-display);
  line-height: 1.05;
  overflow-wrap: anywhere;
}

.slot__fighter {
  display: flex;
  flex-wrap: wrap;
  gap: 0 var(--space-2);
  font-size: var(--text-sm);
  font-weight: 600;
}

.slot__fighter a {
  color: var(--ink-soft);
}

.slot__race {
  color: var(--aura);
}

.slot__power {
  color: var(--scouter);
  font-size: var(--text-sm);
  font-weight: 650;
  font-variant-numeric: tabular-nums;
}

.slot__label {
  font-weight: 500;
  opacity: 0.8;
}

.slot__remove {
  justify-self: start;
  min-height: 2.25rem;
  margin-top: var(--space-2);
  padding: 0 var(--space-3);
  border: 1px solid rgb(255 138 122 / 0.45);
  border-radius: 999px;
  background: none;
  color: var(--star-text);
  font-size: var(--text-sm);
  font-weight: 600;
  cursor: pointer;
}

.slot__remove:hover {
  border-color: var(--star-text);
  background: rgb(224 48 30 / 0.12);
}

/* An open slot waits for a fighter: a dim Dragon Ball in an empty frame. */
.slot--open .slot__frame {
  background: linear-gradient(180deg, rgb(201 192 230 / 0.08), rgb(201 192 230 / 0.03));
}

.slot__orb {
  width: 34%;
  aspect-ratio: 1;
  border: 2px solid rgb(255 155 31 / 0.35);
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, rgb(255 227 163 / 0.18), rgb(255 155 31 / 0.06) 60%);
}

.slot__open {
  margin: var(--space-2) 0 0 var(--space-2);
  color: var(--ink-faint);
  font-size: var(--text-sm);
  font-weight: 600;
}
</style>
