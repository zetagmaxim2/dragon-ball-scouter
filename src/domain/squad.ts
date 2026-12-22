// Squad rules, as plain functions: the store enforces them and the form explains them.
import type { Power } from './power'

export const SQUAD_SIZE = 6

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
