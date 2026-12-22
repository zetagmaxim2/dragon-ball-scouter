// Fighters from the API snapshot, normalized like the app does it. Shared by tests.
import { toFighter } from '@/api/normalize'
import type { Fighter } from '@/domain/fighter'
import characters from './fixtures/characters.json'

export const fixtureFighters: Fighter[] = characters.items
  .map(toFighter)
  .filter((fighter): fighter is Fighter => fighter !== null)

export function fixtureFighter(name: string): Fighter {
  const fighter = fixtureFighters.find((f) => f.name === name)
  if (!fighter) throw new Error(`No fighter named ${name} in the fixture`)
  return fighter
}
