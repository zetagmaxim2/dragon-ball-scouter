import { describe, expect, it } from 'vitest'
import { fixtureFighters } from '@/test/fighters'
import { filterFighters, raceCounts, searchKey } from './search'

const names = (query: string, race: string | null = null) =>
  filterFighters(fixtureFighters, { query, race }).map((f) => f.name)

describe('searchKey', () => {
  it('ignores case, accents and extra spaces', () => {
    expect(searchKey('  Kaiō   DEL  Norte ')).toBe('kaio del norte')
  })
})

describe('filterFighters', () => {
  it('finds names that contain the query, whatever the case or accents', () => {
    expect(names('GOKU')).toEqual(['Goku'])
    expect(names('kaio del NORTE')).toEqual(['Kaio del norte (Kaito)'])
    // The four Kaio-shin plus Gran Kaio-shin
    expect(names('Kaiō-shin')).toHaveLength(5)
  })

  it('returns everyone for an empty or blank query', () => {
    expect(names('')).toHaveLength(58)
    expect(names('   ')).toHaveLength(58)
  })

  it('filters by race, alone or with a name', () => {
    expect(names('', 'Saiyan')).toHaveLength(10)
    // Same answer as the API's own ?name=go&race=Saiyan
    expect(names('go', 'Saiyan')).toEqual(['Goku', 'Gohan', 'Gotenks', 'Gogeta'])
  })

  it('returns nothing when nobody matches', () => {
    expect(names('frieza')).toEqual([]) // the API calls him Freezer
    expect(names('goku', 'Namekian')).toEqual([])
  })
})

describe('raceCounts', () => {
  it('counts each race, most common first', () => {
    const counts = raceCounts(fixtureFighters)
    expect(counts.slice(0, 3)).toEqual([
      { race: 'Saiyan', count: 10 },
      { race: 'Android', count: 9 },
      { race: 'Human', count: 8 },
    ])
    expect(counts.reduce((total, r) => total + r.count, 0)).toBe(58)
  })
})
