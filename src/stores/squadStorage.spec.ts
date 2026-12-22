import { createPinia, setActivePinia } from 'pinia'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fixtureFighters, fixtureMember } from '@/test/fighters'
import { useSquadStore } from './squad'
import { loadSquad, SQUAD_STORAGE_KEY } from './squadStorage'

/** A new store, as after a page refresh. */
function storeAfterRefresh() {
  setActivePinia(createPinia())
  return useSquadStore()
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('saved squad', () => {
  it('survives a refresh', () => {
    const squad = storeAfterRefresh()
    squad.add(fixtureMember('Goku', 'Kakarot'))
    squad.add(fixtureMember('Vegeta', 'Prince'))
    squad.remove(1)

    expect(storeAfterRefresh().members).toEqual([fixtureMember('Vegeta', 'Prince')])
  })

  it('ignores saved data it cannot read', () => {
    localStorage.setItem(SQUAD_STORAGE_KEY, '{not json')
    expect(loadSquad()).toEqual([])
    localStorage.setItem(SQUAD_STORAGE_KEY, '{"members":[]}')
    expect(loadSquad()).toEqual([])
  })

  it('keeps only the members that follow the squad rules', () => {
    const [goku, vegeta, piccolo, bulma, freezer, ...others] = fixtureFighters.map((f) => fixtureMember(f.name))
    const saved = [
      goku,
      { ...goku, nickname: 'Again' }, // the same fighter twice
      { ...vegeta, nickname: 'GOKU' }, // a nickname already used
      { ...piccolo, nickname: '<b>Piccolo</b>' }, // characters a nickname can't have
      { ...bulma, power: { value: 'lots', googolplex: false } }, // not a power level
      { ...freezer, image: 'javascript:alert(1)' }, // kept, but not its image
      ...others, // more than six in all
    ]
    localStorage.setItem(SQUAD_STORAGE_KEY, JSON.stringify(saved))

    const loaded = loadSquad()
    expect(loaded.map((member) => member.name)).toEqual(['Goku', 'Freezer', ...others.slice(0, 4).map((m) => m.name)])
    expect(loaded[1]!.image).toBe('')
  })

  it('still works for the visit when the browser refuses to save', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Storage is full', 'QuotaExceededError')
    })
    const squad = storeAfterRefresh()

    expect(squad.add(fixtureMember('Goku'))).toBe(true)
    expect(squad.members).toHaveLength(1)
  })
})
