// Squad rules, as plain functions: the store enforces them and the form explains them.
import type { Fighter } from './fighter'
import type { Locale } from './locale'
import { addPowers, comparePowers, parsePowerInput, type Power } from './power'

export const SQUAD_SIZE = 6
export const NICKNAME_MIN_LENGTH = 2
export const NICKNAME_MAX_LENGTH = 20

export type NicknameError = 'required' | 'too_short' | 'too_long' | 'characters' | 'taken'
export type PowerError = 'required' | 'unreadable' | 'too_low' | 'above_max'
export type PowerCheck = { power: Power; error: null } | { power: null; error: PowerError }

/** Letters of any language (accents included), digits, spaces, hyphens and apostrophes. */
const NICKNAME_PATTERN = /^[\p{L}\p{N}][\p{L}\p{N} '’-]*$/u

export interface SquadMember {
  fighterId: number
  nickname: string
  /** The power level chosen in the form. */
  power: Power
  /** Copied from the fighter, so the squad shows without another request. */
  name: string
  race: string
  image: string
}

export type JoinBlocker = 'full' | 'already_in'

/** Why a fighter can't join, or null if they can. */
export function joinBlocker(members: readonly SquadMember[], fighterId: number): JoinBlocker | null {
  if (members.some((member) => member.fighterId === fighterId)) return 'already_in'
  if (members.length >= SQUAD_SIZE) return 'full'
  return null
}

/** Trimmed, with single spaces. */
export function cleanNickname(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ')
}

/** Nicknames are unique in a squad, whatever their case. */
export function isNicknameTaken(members: readonly SquadMember[], nickname: string): boolean {
  const key = cleanNickname(nickname).toLocaleLowerCase()
  return members.some((member) => member.nickname.toLocaleLowerCase() === key)
}

/** The squad's combined power level. addPowers keeps googolplex levels right. */
export function totalPower(members: readonly SquadMember[]): Power {
  return members.reduce<Power>((sum, member) => addPowers(sum, member.power), { value: 0, googolplex: false })
}

export function checkNickname(raw: string, members: readonly SquadMember[]): NicknameError | null {
  const nickname = cleanNickname(raw)
  const length = [...nickname].length // counts characters, not UTF-16 units
  if (length === 0) return 'required'
  if (length < NICKNAME_MIN_LENGTH) return 'too_short'
  if (length > NICKNAME_MAX_LENGTH) return 'too_long'
  if (!NICKNAME_PATTERN.test(nickname)) return 'characters'
  if (isNicknameTaken(members, nickname)) return 'taken'
  return null
}

/** A fighter's power can't go above their max ki, when the API knows it (it says "unknown" or "0" for some). */
export function powerCap(fighter: Pick<Fighter, 'maxKi'>): Power | null {
  const max = fighter.maxKi
  return max && (max.googolplex || max.value > 0) ? max : null
}

/** Reads the power level typed in the form, in the interface language ("3.5 billion", "3,5 milliards"). */
export function checkPower(raw: string, locale: Locale, cap: Power | null): PowerCheck {
  if (!raw.trim()) return { power: null, error: 'required' }
  const power = parsePowerInput(raw, locale)
  if (!power) return { power: null, error: 'unreadable' }
  if (!power.googolplex && power.value < 1) return { power: null, error: 'too_low' }
  if (cap && comparePowers(power, cap) > 0) return { power: null, error: 'above_max' }
  return { power, error: null }
}
