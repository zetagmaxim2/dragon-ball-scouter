import { describe, expect, it } from 'vitest'
import characters from '@/test/fixtures/characters.json'
import transformations from '@/test/fixtures/transformations.json'
import type { Locale } from './locale'
import {
  addPowers,
  comparePowers,
  formatPower,
  parseApiPower,
  parsePowerInput,
  powerMagnitude,
  type Power,
} from './power'

const power = (value: number, googolplex = false): Power => ({ value, googolplex })

/** Intl uses no-break spaces in French numbers; compare them as plain spaces. */
const plainSpaces = (text: string) => text.replace(/[\u00a0\u202f]/g, ' ')

/** Big numbers are floats: compare them relatively, not digit by digit. */
function expectValue(actual: Power | null, expected: number, googolplex = false) {
  expect(actual).not.toBeNull()
  expect(actual!.googolplex).toBe(googolplex)
  if (expected === 0) expect(actual!.value).toBe(0)
  else expect(Math.abs(actual!.value - expected) / expected).toBeLessThan(1e-9)
}

describe('parseApiPower', () => {
  it.each([
    ['60.000.000', 60_000_000],
    ['280,000,000', 280_000_000],
    ['1.500 ', 1500],
    ['3.200', 3200],
    ['450', 450],
    ['0', 0],
    ['3.2 Billion', 3.2e9],
    ['102 Billion', 102e9],
    ['19.84 Septillion', 19.84e24],
    ['10 septillion', 10e24],
  ])('reads %j', (raw, expected) => {
    expectValue(parseApiPower(raw), expected)
  })

  it('forgives the typo the API itself makes ("septllion")', () => {
    expectValue(parseApiPower('37.4 septllion'), 37.4e24)
  })

  it('keeps googolplexes apart instead of turning them into Infinity', () => {
    expect(parseApiPower('969 Googolplex')).toEqual(power(969, true))
  })

  it.each(['unknown', 'Unknown', '', '   ', null, undefined, '12 bazillion', 'lots'])(
    'returns null for %j',
    (raw) => {
      expect(parseApiPower(raw)).toBeNull()
    },
  )

  it('understands every power level the API returns today', () => {
    const raws = [
      ...characters.items.flatMap((c) => [c.ki, c.maxKi]),
      ...transformations.map((t) => t.ki),
    ]
    const unreadable = raws.filter((raw) => raw.trim().toLowerCase() !== 'unknown' && parseApiPower(raw) === null)
    expect(unreadable).toEqual([])
  })
})

describe('parsePowerInput', () => {
  it.each([
    ['9000', 9000],
    ['9,000', 9000],
    ['9 000', 9000],
    ['3.5 billion', 3.5e9],
    ['2 Billion', 2e9],
    ['90 septillion', 9e25],
  ])('reads English input %j', (text, expected) => {
    expectValue(parsePowerInput(text, 'en'), expected)
  })

  it.each([
    ['9 000', 9000],
    ['9.000', 9000],
    ['3,5 milliards', 3.5e9],
    ['1 milliard', 1e9],
    ['2 billions', 2e12],
    ['90 quadrillions', 9e25],
  ])('reads French input %j', (text, expected) => {
    expectValue(parsePowerInput(text, 'fr'), expected)
  })

  it('knows that a billion is 10^9 in English but 10^12 in French', () => {
    expectValue(parsePowerInput('1 billion', 'en'), 1e9)
    expectValue(parsePowerInput('1 billion', 'fr'), 1e12)
  })

  it('accepts googolplexes', () => {
    expect(parsePowerInput('2 googolplex', 'en')).toEqual(power(2, true))
    expect(parsePowerInput('2 gogolplex', 'fr')).toEqual(power(2, true))
  })

  it.each(['', 'abc', '-5', '1e9', '3 billion extra', '9..5'])('refuses %j', (text) => {
    expect(parsePowerInput(text, 'en')).toBeNull()
  })
})

describe('formatPower', () => {
  it.each<[number, boolean, string, string]>([
    [60_000_000, false, '60,000,000', '60 000 000'],
    [1500, false, '1,500', '1 500'],
    [3.2e9, false, '3.2 billion', '3,2 milliards'],
    [1.5e9, false, '1.5 billion', '1,5 milliard'],
    [9e25, false, '90 septillion', '90 quadrillions'],
    [969, true, '969 googolplex', '969 gogolplex'],
    [1.2e40, false, '1.2 × 10⁴⁰', '1,2 × 10⁴⁰'],
  ])('writes %d (googolplex: %s) as %j and %j', (value, googolplex, en, fr) => {
    expect(formatPower(power(value, googolplex), 'en')).toBe(en)
    expect(plainSpaces(formatPower(power(value, googolplex), 'fr'))).toBe(fr)
  })

  it.each<Locale>(['en', 'fr'])('reads back what it writes in %s', (locale) => {
    for (const value of [7, 9000, 60e6, 3.2e9, 4.56e13, 9e25, 1.234e33]) {
      const roundTrip = parsePowerInput(formatPower(power(value), locale), locale)
      expect(roundTrip).not.toBeNull()
      expect(Math.abs(roundTrip!.value - value) / value).toBeLessThan(1e-3)
    }
  })
})

describe('comparing and adding power levels', () => {
  it('sorts unknown first and googolplexes last', () => {
    const levels = [power(969, true), null, power(9e25), power(0), power(1, true), power(1500)]
    expect(levels.sort(comparePowers)).toEqual([
      null,
      power(0),
      power(1500),
      power(9e25),
      power(1, true),
      power(969, true),
    ])
  })

  it('adds ordinary numbers, and lets a googolplex swallow them', () => {
    expect(addPowers(power(9000), power(1000))).toEqual(power(10_000))
    expect(addPowers(power(9e25), power(969, true))).toEqual(power(969, true))
    expect(addPowers(power(1, true), power(2, true))).toEqual(power(3, true))
  })

  it('gives orders of magnitude for log-scale gauges', () => {
    expect(powerMagnitude(power(1e9))).toBe(9)
    expect(powerMagnitude(power(0))).toBe(Number.NEGATIVE_INFINITY)
    expect(powerMagnitude(power(1, true))).toBe(Number.POSITIVE_INFINITY)
  })
})
