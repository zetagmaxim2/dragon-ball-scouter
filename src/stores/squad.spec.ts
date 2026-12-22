import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { fixtureMember } from '@/test/fighters'
import { useSquadStore } from './squad'

const SIX = ['Goku', 'Vegeta', 'Piccolo', 'Bulma', 'Freezer', 'Zarbon']

beforeEach(() => {
  setActivePinia(createPinia())
})

describe('squad store', () => {
  it('takes up to six fighters, then refuses more', () => {
    const squad = useSquadStore()
    for (const name of SIX) expect(squad.add(fixtureMember(name))).toBe(true)

    expect(squad.isFull).toBe(true)
    expect(squad.add(fixtureMember('Gohan'))).toBe(false)
    expect(squad.members).toHaveLength(6)
  })

  it('refuses the same fighter twice', () => {
    const squad = useSquadStore()
    squad.add(fixtureMember('Goku', 'Kakarot'))
    expect(squad.add(fixtureMember('Goku', 'Son'))).toBe(false)
  })

  it('refuses a nickname already used, whatever its case or spacing', () => {
    const squad = useSquadStore()
    squad.add(fixtureMember('Goku', 'The Champ'))
    expect(squad.add(fixtureMember('Vegeta', '  the   CHAMP '))).toBe(false)
  })

  it('stores the nickname trimmed and removes members', () => {
    const squad = useSquadStore()
    squad.add(fixtureMember('Goku', '  Kakarot  '))
    expect(squad.memberFor(1)?.nickname).toBe('Kakarot')

    squad.remove(1)
    expect(squad.members).toEqual([])
  })
})
