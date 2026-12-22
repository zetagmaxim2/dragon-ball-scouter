// Keeps the squad in localStorage, so it survives a refresh.
// What comes back is treated like any outside input: it may be old, edited by hand, or written by
// another version of the app. Anything that breaks a squad rule is dropped.
import { safeImageUrl } from '@/api/normalize'
import type { Power } from '@/domain/power'
import { checkNickname, cleanNickname, joinBlocker, type SquadMember } from '@/domain/squad'

/** Change the version if the saved shape changes: old data is then ignored instead of misread. */
export const SQUAD_STORAGE_KEY = 'dbs.squad.v1'

function storage(): Storage | null {
  try {
    return window.localStorage // even reading it throws when the browser blocks site data
  } catch {
    return null
  }
}

export function loadSquad(): SquadMember[] {
  let saved: unknown
  try {
    saved = JSON.parse(storage()?.getItem(SQUAD_STORAGE_KEY) ?? '[]')
  } catch {
    return []
  }
  if (!Array.isArray(saved)) return []

  const members: SquadMember[] = []
  for (const raw of saved) {
    const member = toMember(raw)
    // joinBlocker: six at most, each fighter once. checkNickname: valid, and not used yet.
    if (member && !joinBlocker(members, member.fighterId) && !checkNickname(member.nickname, members)) {
      members.push(member)
    }
  }
  return members
}

export function saveSquad(members: readonly SquadMember[]) {
  try {
    storage()?.setItem(SQUAD_STORAGE_KEY, JSON.stringify(members))
  } catch {
    // Storage full or blocked: the squad still works, it just won't survive a refresh.
  }
}

function toMember(raw: unknown): SquadMember | null {
  if (typeof raw !== 'object' || raw === null) return null
  const { fighterId, nickname, power, name, race, image } = raw as Record<string, unknown>
  if (typeof fighterId !== 'number' || !Number.isInteger(fighterId) || fighterId < 1) return null
  if (typeof nickname !== 'string' || typeof name !== 'string' || !name || typeof race !== 'string') return null
  const level = toPower(power)
  if (!level) return null
  return { fighterId, nickname: cleanNickname(nickname), power: level, name, race, image: safeImageUrl(image) }
}

function toPower(raw: unknown): Power | null {
  if (typeof raw !== 'object' || raw === null) return null
  const { value, googolplex } = raw as Record<string, unknown>
  if (typeof value !== 'number' || !Number.isFinite(value) || typeof googolplex !== 'boolean') return null
  return value >= 1 || (googolplex && value > 0) ? { value, googolplex } : null
}
