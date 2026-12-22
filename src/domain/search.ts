import type { Fighter } from './fighter'

export interface FighterFilter {
  /** Part of a name, typed by the user. */
  query: string
  /** A race as the API names it, or null for every race. */
  race: string | null
}

export interface RaceCount {
  race: string
  count: number
}

/** Lowercase, no accents, single spaces: "  Kaiō  del Norte" and "kaio del norte" are the same. */
export function searchKey(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

/** Fighters whose name contains the query (case and accents ignored) and who belong to the race. */
export function filterFighters(fighters: readonly Fighter[], { query, race }: FighterFilter): Fighter[] {
  const key = searchKey(query)
  return fighters.filter((fighter) => (!race || fighter.race === race) && searchKey(fighter.name).includes(key))
}

/** Each race with its number of fighters, most common first, then by name. */
export function raceCounts(fighters: readonly Fighter[]): RaceCount[] {
  const counts = new Map<string, number>()
  for (const fighter of fighters) counts.set(fighter.race, (counts.get(fighter.race) ?? 0) + 1)
  return [...counts]
    .map(([race, count]) => ({ race, count }))
    .sort((a, b) => b.count - a.count || a.race.localeCompare(b.race))
}
