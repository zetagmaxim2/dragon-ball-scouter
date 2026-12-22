import { describe, expect, it } from 'vitest'
import { fixtureFighter, fixtureMember } from '@/test/fighters'
import { checkNickname, checkPower, joinBlocker, powerCap, SQUAD_SIZE, totalPower } from './squad'

const SIX = ['Goku', 'Vegeta', 'Piccolo', 'Bulma', 'Freezer', 'Zarbon'].map((name) => fixtureMember(name))

describe('joinBlocker', () => {
  it('says why a fighter cannot join', () => {
    expect(joinBlocker([], 1)).toBeNull()
    expect(joinBlocker([fixtureMember('Goku')], 1)).toBe('already_in')
    expect(SIX).toHaveLength(SQUAD_SIZE)
    expect(joinBlocker(SIX, 99)).toBe('full')
  })
})

describe('totalPower', () => {
  it('adds up every member’s power level', () => {
    expect(totalPower([])).toEqual({ value: 0, googolplex: false })
    const squad = [
      fixtureMember('Goku', 'Kakarot', { value: 3e9, googolplex: false }),
      fixtureMember('Vegeta', 'Prince', { value: 1.5e9, googolplex: false }),
    ]
    expect(totalPower(squad)).toEqual({ value: 4.5e9, googolplex: false })
  })

  it('stays a googolplex when one member has one', () => {
    const squad = [
      fixtureMember('Goku', 'Kakarot', { value: 3e9, googolplex: false }),
      fixtureMember('Vegeta', 'Prince', { value: 969, googolplex: true }),
    ]
    expect(totalPower(squad)).toEqual({ value: 969, googolplex: true })
  })
})

describe('checkNickname', () => {
  it.each(['Kakarot', 'Végéta Jr', "D'Artagnan", 'Saiyan-2', '  Prince  '])('accepts %j', (nickname) => {
    expect(checkNickname(nickname, [])).toBeNull()
  })

  it.each([
    ['', 'required'],
    ['   ', 'required'],
    ['K', 'too_short'],
    ['A'.repeat(21), 'too_long'],
    ['Goku!', 'characters'],
    ['<b>Goku</b>', 'characters'],
    ['-Goku', 'characters'],
  ])('refuses %j (%s)', (nickname, error) => {
    expect(checkNickname(nickname, [])).toBe(error)
  })

  it('refuses a nickname already in the squad, whatever its case', () => {
    expect(checkNickname('kakarot', [fixtureMember('Goku', 'Kakarot')])).toBe('taken')
  })
})

describe('powerCap', () => {
  it('is the max ki when the API knows it', () => {
    const goku = fixtureFighter('Goku')
    expect(powerCap(goku)).toEqual(goku.maxKi)
    expect(powerCap(fixtureFighter('Bulma'))).toBeNull() // the API says "0"
    expect(powerCap(fixtureFighter('Kibito'))).toBeNull() // the API says "unknown"
  })
})

describe('checkPower', () => {
  const vegetaCap = powerCap(fixtureFighter('Vegeta')) // 19.84 septillion

  it('reads numbers and scale words in the interface language', () => {
    expect(checkPower('9000', 'en', vegetaCap).power).toEqual({ value: 9000, googolplex: false })
    expect(checkPower('3.5 billion', 'en', vegetaCap).power?.value).toBe(3.5e9)
    expect(checkPower('3,5 milliards', 'fr', vegetaCap).power?.value).toBe(3.5e9)
  })

  it('accepts exactly the max ki and refuses anything above it', () => {
    expect(checkPower('19.84 septillion', 'en', vegetaCap).error).toBeNull()
    expect(checkPower('20 septillion', 'en', vegetaCap).error).toBe('above_max')
    expect(checkPower('1 googolplex', 'en', vegetaCap).error).toBe('above_max')
  })

  it.each([
    ['', 'required'],
    ['lots', 'unreadable'],
    ['9..5', 'unreadable'],
    ['0', 'too_low'],
  ])('refuses %j (%s)', (text, error) => {
    expect(checkPower(text, 'en', vegetaCap).error).toBe(error)
  })

  it('has no upper limit when the max ki is unknown', () => {
    expect(checkPower('1 googolplex', 'en', null).error).toBeNull()
  })
})
