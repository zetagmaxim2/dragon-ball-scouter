import { describe, expect, it } from 'vitest'
import { fixtureFighters } from '@/test/fighters'
import { portraitFraming } from './framing'

const height = (id: number) => portraitFraming(id)['--fc-height']

describe('portrait framing', () => {
  it('is measured for every fighter in the API', () => {
    const fallback = JSON.stringify(portraitFraming(0))
    const unmeasured = fixtureFighters.filter(({ id }) => JSON.stringify(portraitFraming(id)) === fallback)
    expect(unmeasured.map(({ name }) => name)).toEqual([])
  })

  it('zooms out on fighters who are mostly head, and in on those drawn small', () => {
    const [goku, dende, whis, zeno] = [1, 21, 34, 35].map(height) as [number, number, number, number]
    expect(dende).toBeLessThan(goku)
    expect(zeno).toBeLessThan(goku)
    expect(whis).toBeGreaterThan(goku)
  })

  it('has a fallback for a fighter added to the API later', () => {
    expect(portraitFraming(9999)).toEqual({ '--fc-height': 120, '--fc-face-x': 50, '--fc-face-y': 14 })
  })
})
