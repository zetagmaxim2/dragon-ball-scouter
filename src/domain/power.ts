// Power levels ("ki"). The API sends them as free text, written many different ways:
//   "60.000.000"  "280,000,000"  "1.500 "  "3.2 Billion"  "37.4 septllion"  "969 Googolplex"  "unknown"
// This module turns that text into a number we can compare, add and format, in English or French.
//
// A googolplex is 10^(10^100): no JavaScript number can hold it, not even a BigInt (it would need
// more memory than exists). So a power level is the number in front plus a flag for googolplexes.
import { intlLocale, type Locale } from './locale'

export interface Power {
  /** 60000000 for "60.000.000", 969 for "969 googolplex". */
  value: number
  /** True when `value` counts googolplexes. Any googolplex beats any ordinary number. */
  googolplex: boolean
}

interface Scale {
  exponent: number
  one: string
  many: string
}

// English uses the short scale (a billion is 10^9). French uses the long scale: un milliard is
// 10^9 and un billion is 10^12. So Goku's "90 septillion" is "90 quadrillions" in French.
const SCALES: Record<Locale, readonly Scale[]> = {
  en: [
    { exponent: 3, one: 'thousand', many: 'thousand' },
    { exponent: 6, one: 'million', many: 'million' },
    { exponent: 9, one: 'billion', many: 'billion' },
    { exponent: 12, one: 'trillion', many: 'trillion' },
    { exponent: 15, one: 'quadrillion', many: 'quadrillion' },
    { exponent: 18, one: 'quintillion', many: 'quintillion' },
    { exponent: 21, one: 'sextillion', many: 'sextillion' },
    { exponent: 24, one: 'septillion', many: 'septillion' },
    { exponent: 27, one: 'octillion', many: 'octillion' },
    { exponent: 30, one: 'nonillion', many: 'nonillion' },
    { exponent: 33, one: 'decillion', many: 'decillion' },
  ],
  fr: [
    { exponent: 3, one: 'mille', many: 'mille' },
    { exponent: 6, one: 'million', many: 'millions' },
    { exponent: 9, one: 'milliard', many: 'milliards' },
    { exponent: 12, one: 'billion', many: 'billions' },
    { exponent: 15, one: 'billiard', many: 'billiards' },
    { exponent: 18, one: 'trillion', many: 'trillions' },
    { exponent: 21, one: 'trilliard', many: 'trilliards' },
    { exponent: 24, one: 'quadrillion', many: 'quadrillions' },
    { exponent: 27, one: 'quadrilliard', many: 'quadrilliards' },
    { exponent: 30, one: 'quintillion', many: 'quintillions' },
    { exponent: 33, one: 'quintilliard', many: 'quintilliards' },
  ],
}

const GOOGOLPLEX_WORDS: Record<Locale, readonly string[]> = {
  en: ['googolplex'],
  fr: ['gogolplex', 'googolplex'],
}

/** Below a billion, numbers are written in full (60,000,000). From a billion up, with a word. */
const WORDS_FROM_EXPONENT = 9

// ---------------------------------------------------------------------------------------------
// Parsing

/** Lowercase, no accents, no trailing plural "s": "Milliards" -> "milliard". */
function normalizeWord(word: string): string {
  const plain = word.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  return plain.length > 4 && plain.endsWith('s') ? plain.slice(0, -1) : plain
}

/** Edit distance between two short words (insertions, deletions, substitutions). */
function editDistance(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const current = [i]
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      current[j] = Math.min(previous[j]! + 1, current[j - 1]! + 1, previous[j - 1]! + cost)
    }
    previous = current
  }
  return previous[b.length]!
}

type WordMeaning = { exponent: number } | 'googolplex'

/**
 * What a scale word means. One typo is forgiven on long words: the API itself writes
 * "septllion". A typo that could mean two different words is refused rather than guessed.
 */
function wordMeaning(word: string, locale: Locale): WordMeaning | null {
  const known = new Map<string, WordMeaning>()
  for (const scale of SCALES[locale]) {
    known.set(normalizeWord(scale.one), { exponent: scale.exponent })
    known.set(normalizeWord(scale.many), { exponent: scale.exponent })
  }
  for (const googol of GOOGOLPLEX_WORDS[locale]) known.set(googol, 'googolplex')

  const target = normalizeWord(word)
  const exact = known.get(target)
  if (exact) return exact
  if (target.length < 6) return null

  const close = [...known.entries()].filter(([candidate]) => editDistance(candidate, target) === 1)
  const meanings = new Set(close.map(([, meaning]) => JSON.stringify(meaning)))
  return meanings.size === 1 ? close[0]![1] : null
}

const SPACES = /[\s\u00a0\u202f\u2009]/g

/**
 * Reads the number part. `decimal` is the decimal mark; the other mark and spaces may group
 * thousands. "1.500" with no scale word is 1500 (groups of three digits), "3.2" is 3.2.
 */
function parseNumber(text: string, decimal: '.' | ',', groupsOfThreeOnly: boolean): number | null {
  const compact = text.replace(SPACES, '')
  if (!/^\d[\d.,]*$/.test(compact)) return null

  const grouped = /^\d{1,3}([.,])\d{3}(\1\d{3})*$/.exec(compact)
  if (grouped && (groupsOfThreeOnly || grouped[1] !== decimal)) {
    return Number(compact.replace(/[.,]/g, ''))
  }
  const group = decimal === '.' ? ',' : '.'
  const plain = compact.split(group).join('').replace(decimal, '.')
  return /^\d+(\.\d+)?$/.test(plain) ? Number(plain) : null
}

function parse(text: string, locale: Locale, decimal: '.' | ',', fromApi: boolean): Power | null {
  const trimmed = text.trim()
  const match = /^([\d\s\u00a0\u202f\u2009.,]*\d)\s*([\p{L}]+)?$/u.exec(trimmed)
  if (!match) return null
  const [, numberPart, word] = match

  // In the API, a number followed by a word uses "." as its decimal mark ("3.2 Billion").
  // Without a word, dots and commas only group thousands ("60.000.000", "280,000,000").
  const value = parseNumber(numberPart!, decimal, fromApi && !word)
  if (value === null) return null
  if (!word) return { value, googolplex: false }

  const meaning = wordMeaning(word, locale)
  if (meaning === null) return null
  if (meaning === 'googolplex') return { value, googolplex: true }
  return { value: value * 10 ** meaning.exponent, googolplex: false }
}

/** Reads a power level as the API writes it (English words). Returns null when it is unknown. */
export function parseApiPower(raw: string | null | undefined): Power | null {
  if (!raw || raw.trim().toLowerCase() === 'unknown') return null
  return parse(raw, 'en', '.', true)
}

/**
 * Reads a power level typed by a person, in the interface language:
 * "9000", "9 000", "3.5 billion" in English; "9 000", "3,5 milliards" in French.
 */
export function parsePowerInput(text: string, locale: Locale): Power | null {
  return parse(text, locale, locale === 'fr' ? ',' : '.', false)
}

// ---------------------------------------------------------------------------------------------
// Formatting

const SUPERSCRIPTS = '⁰¹²³⁴⁵⁶⁷⁸⁹'

function superscript(n: number): string {
  return String(n)
    .split('')
    .map((digit) => SUPERSCRIPTS[Number(digit)])
    .join('')
}

function formatFinite(value: number, locale: Locale): string {
  const intl = intlLocale(locale)
  if (value < 10 ** WORDS_FROM_EXPONENT) {
    return new Intl.NumberFormat(intl, { maximumFractionDigits: 0 }).format(value)
  }
  const scales = SCALES[locale]
  const exponent = Math.floor(Math.log10(value))
  const scale = [...scales].reverse().find((s) => s.exponent <= exponent)!
  const biggest = scales[scales.length - 1]!
  const short = new Intl.NumberFormat(intl, { maximumSignificantDigits: 4 })

  if (exponent >= biggest.exponent + 3) {
    // Beyond the last named scale: scientific notation, 1.2 × 10³⁶.
    return `${short.format(value / 10 ** exponent)} × 10${superscript(exponent)}`
  }
  const amount = value / 10 ** scale.exponent
  // French plural starts at 2: "1,5 milliard" but "2 milliards".
  const word = amount >= 2 ? scale.many : scale.one
  return `${short.format(amount)} ${word}`
}

/** "60,000,000", "3.2 billion", "90 septillion" / "60 000 000", "3,2 milliards", "90 quadrillions". */
export function formatPower(power: Power, locale: Locale): string {
  if (power.googolplex) {
    return `${formatFinite(power.value, locale)} ${GOOGOLPLEX_WORDS[locale][0]}`
  }
  return formatFinite(power.value, locale)
}

// ---------------------------------------------------------------------------------------------
// Comparing and adding

/** For sorting: unknown first, then ordinary numbers, then googolplexes. */
export function comparePowers(a: Power | null, b: Power | null): number {
  if (a === null || b === null) return (a === null ? 0 : 1) - (b === null ? 0 : 1)
  if (a.googolplex !== b.googolplex) return a.googolplex ? 1 : -1
  return a.value - b.value
}

/** Adding anything to a googolplex leaves a googolplex: the ordinary number is too small to count. */
export function addPowers(a: Power, b: Power): Power {
  if (a.googolplex && b.googolplex) return { value: a.value + b.value, googolplex: true }
  if (a.googolplex || b.googolplex) return a.googolplex ? a : b
  return { value: a.value + b.value, googolplex: false }
}

/**
 * Orders of magnitude, for gauges on a log scale: 60,000,000 -> 7.8.
 * Zero is -Infinity and any googolplex is +Infinity (always off the chart).
 */
export function powerMagnitude(power: Power): number {
  if (power.googolplex) return Number.POSITIVE_INFINITY
  return power.value > 0 ? Math.log10(power.value) : Number.NEGATIVE_INFINITY
}
