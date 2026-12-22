<script setup lang="ts">
// The "add to squad" form, in a native <dialog>: focus is trapped and Escape closes it for free.
// Errors appear after the first submit, then update as the user types; focus goes to the first
// field to fix, and each field's error is linked to it so screen readers read it out.
import { computed, nextTick, ref, useId, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Fighter } from '@/domain/fighter'
import { formatPower } from '@/domain/power'
import {
  checkNickname,
  checkPower,
  cleanNickname,
  NICKNAME_MAX_LENGTH,
  NICKNAME_MIN_LENGTH,
  powerCap,
  type SquadMember,
} from '@/domain/squad'
import { useLocale } from '@/i18n'
import { useSquadStore } from '@/stores/squad'

const props = defineProps<{ fighter: Fighter }>()
const emit = defineEmits<{ added: [member: SquadMember] }>()

const { t } = useI18n()
const locale = useLocale()
const squad = useSquadStore()

const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const nicknameInput = useTemplateRef<HTMLInputElement>('nicknameInput')
const powerInput = useTemplateRef<HTMLInputElement>('powerInput')
const ids = {
  title: useId(),
  nickname: useId(),
  nicknameHint: useId(),
  nicknameError: useId(),
  power: useId(),
  powerHint: useId(),
  powerError: useId(),
}

const nickname = ref('')
const power = ref('')
const submitted = ref(false)

const lengths = { min: NICKNAME_MIN_LENGTH, max: NICKNAME_MAX_LENGTH }
const cap = computed(() => powerCap(props.fighter))
const capText = computed(() => (cap.value ? formatPower(cap.value, locale.value) : ''))
const nicknameCheck = computed(() => checkNickname(nickname.value, squad.members))
const powerCheck = computed(() => checkPower(power.value, locale.value, cap.value))
const nicknameError = computed(() => (submitted.value ? nicknameCheck.value : null))
const powerError = computed(() => (submitted.value ? powerCheck.value.error : null))

/** The fighter's base ki, offered as a one-click answer. */
const scouterReading = computed(() =>
  props.fighter.ki && props.fighter.ki.value > 0 ? formatPower(props.fighter.ki, locale.value) : null,
)

function useReading() {
  if (scouterReading.value) power.value = scouterReading.value
}

function describedBy(error: unknown, errorId: string, hintId: string) {
  return error ? `${errorId} ${hintId}` : hintId
}

function open() {
  nickname.value = ''
  power.value = ''
  submitted.value = false
  dialog.value?.showModal()
}

function close() {
  dialog.value?.close()
}

async function submit() {
  submitted.value = true
  const check = powerCheck.value
  if (nicknameCheck.value || check.error) {
    await nextTick()
    ;(nicknameCheck.value ? nicknameInput.value : powerInput.value)?.focus()
    return
  }
  const member: SquadMember = {
    fighterId: props.fighter.id,
    nickname: cleanNickname(nickname.value),
    power: check.power,
    name: props.fighter.name,
    race: props.fighter.race,
    image: props.fighter.image,
  }
  if (squad.add(member)) {
    close()
    emit('added', member)
  }
}

defineExpose({ open })
</script>

<template>
  <dialog ref="dialog" class="recruit" :aria-labelledby="ids.title">
    <form class="recruit__form" novalidate @submit.prevent="submit">
      <h2 :id="ids.title" class="recruit__title">{{ t('form.title', { name: fighter.name }) }}</h2>

      <div class="field" :class="{ 'field--invalid': nicknameError }">
        <label class="field__label" :for="ids.nickname">{{ t('form.nickname') }}</label>
        <p :id="ids.nicknameHint" class="field__hint">{{ t('form.nicknameHint', lengths) }}</p>
        <input
          :id="ids.nickname"
          ref="nicknameInput"
          v-model="nickname"
          class="field__input"
          type="text"
          autocomplete="off"
          spellcheck="false"
          :aria-invalid="nicknameError ? 'true' : undefined"
          :aria-describedby="describedBy(nicknameError, ids.nicknameError, ids.nicknameHint)"
        />
        <p v-if="nicknameError" :id="ids.nicknameError" class="field__error">
          {{ t(`form.errors.nickname.${nicknameError}`, { ...lengths, nickname: cleanNickname(nickname) }) }}
        </p>
      </div>

      <div class="field" :class="{ 'field--invalid': powerError }">
        <label class="field__label" :for="ids.power">{{ t('form.power') }}</label>
        <p :id="ids.powerHint" class="field__hint">
          {{ cap ? t('form.powerHintMax', { max: capText }) : t('form.powerHint') }}
        </p>
        <input
          :id="ids.power"
          ref="powerInput"
          v-model="power"
          class="field__input field__input--reading"
          type="text"
          autocomplete="off"
          spellcheck="false"
          :aria-invalid="powerError ? 'true' : undefined"
          :aria-describedby="describedBy(powerError, ids.powerError, ids.powerHint)"
        />
        <p v-if="powerError" :id="ids.powerError" class="field__error">
          {{ t(`form.errors.power.${powerError}`, { name: fighter.name, max: capText }) }}
        </p>
        <button v-if="scouterReading" type="button" class="recruit__reading" @click="useReading">
          {{ t('form.useReading', { reading: scouterReading }) }}
        </button>
      </div>

      <div class="recruit__actions">
        <button type="submit" class="btn">{{ t('form.submit') }}</button>
        <button type="button" class="btn btn--quiet" @click="close">{{ t('form.cancel') }}</button>
      </div>
    </form>
  </dialog>
</template>

<style scoped>
.recruit {
  width: min(100% - 2 * var(--space-4), 32rem);
  max-height: calc(100dvh - 2 * var(--space-4));
  padding: 0;
  border: 1px solid var(--line-strong);
  border-top: 3px solid var(--orange);
  background: var(--panel);
  color: var(--ink);
}

.recruit::backdrop {
  background: rgb(5 7 11 / 0.8);
}

.recruit__form {
  display: grid;
  gap: var(--space-5);
  padding: var(--space-5);
}

.recruit__title {
  font-size: var(--text-3xl);
  font-weight: 800;
  font-stretch: var(--stretch-display);
  text-transform: uppercase;
}

.field {
  display: grid;
  gap: var(--space-1);
}

.field__label {
  font-weight: 700;
}

.field__hint {
  margin: 0;
  color: var(--ink-faint);
  font-size: var(--text-sm);
}

.field__input {
  min-height: 3rem;
  margin-top: var(--space-1);
  padding: 0 var(--space-3);
  border: 1px solid var(--line-strong);
  border-radius: 0;
  background: var(--ground);
  font-size: var(--text-lg);
}

.field__input--reading {
  color: var(--scouter);
  font-variant-numeric: tabular-nums;
}

.field--invalid .field__input {
  border-color: var(--star-text);
  box-shadow: inset 3px 0 0 var(--star-text);
}

.field__error {
  margin: var(--space-1) 0 0;
  color: var(--star-text);
  font-size: var(--text-sm);
  font-weight: 600;
}

.recruit__reading {
  justify-self: start;
  min-height: 2.5rem;
  margin-top: var(--space-1);
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--line-strong);
  background: none;
  color: var(--scouter);
  font-size: var(--text-sm);
  font-weight: 600;
  line-height: 1.4;
  cursor: pointer;
}

.recruit__reading:hover {
  border-color: var(--scouter);
}

.recruit__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}
</style>
