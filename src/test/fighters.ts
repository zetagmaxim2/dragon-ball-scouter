// Fighters from the API snapshot, normalized like the app does it. Shared by tests.
import { toFighter } from '@/api/normalize'
import type { Fighter } from '@/domain/fighter'
import type { Power } from '@/domain/power'
import type { SquadMember } from '@/domain/squad'
import characters from './fixtures/characters.json'

export const fixtureFighters: Fighter[] = characters.items
  .map(toFighter)
  .filter((fighter): fighter is Fighter => fighter !== null)

export function fixtureFighter(name: string): Fighter {
  const fighter = fixtureFighters.find((f) => f.name === name)
  if (!fighter) throw new Error(`No fighter named ${name} in the fixture`)
  return fighter
}

/** A squad member made from a fixture fighter. */
export function fixtureMember(name: string, nickname = name, power: Power = { value: 9000, googolplex: false }): SquadMember {
  const fighter = fixtureFighter(name)
  return { fighterId: fighter.id, nickname, power, name: fighter.name, race: fighter.race, image: fighter.image }
}
