// The theming custom properties are public API: host pages depend on their names.
// (What they do on screen is checked in a real browser, by the end-to-end test of the demo page.)
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

// Read from disk: Vitest doesn't load CSS imports.
const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')
const cardCss = read('../components/fighter-card/fighter-card.css')
const hostCss = read('./host.css')

const DOCUMENTED = [
  '--fighter-card-aura',
  '--fighter-card-font',
  '--fighter-card-lock',
  '--fighter-card-plate',
  '--fighter-card-reading',
  '--fighter-card-slant',
  '--fighter-card-surface',
  '--fighter-card-text',
  '--fighter-card-width',
]

it('reads every documented custom property, and no other', () => {
  const used = new Set(`${cardCss}\n${hostCss}`.match(/--fighter-card-[a-z-]+/g))
  expect([...used].sort()).toEqual(DOCUMENTED)
})
