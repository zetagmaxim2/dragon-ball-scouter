// The app's own fighter types: clean, typed, with power levels already parsed.
// The raw API shapes live in src/api/types.ts and never leave src/api.
import type { Power } from './power'

export interface Fighter {
  id: number
  name: string
  /** As the API names it ("Saiyan", "Frieza Race"...). Also the key for filters and aura colours. */
  race: string
  gender: string
  affiliation: string
  /** Written in Spanish by the API. */
  description: string
  image: string
  /** Base power level, null when the API says "unknown". */
  ki: Power | null
  maxKi: Power | null
}

export interface Transformation {
  id: number
  name: string
  image: string
  ki: Power | null
}

export interface Planet {
  id: number
  /** Spanish name, as the API gives it ("Tierra"). */
  name: string
  isDestroyed: boolean
  description: string
  image: string
}

export interface FighterDetail extends Fighter {
  planet: Planet | null
  /** In the API's order, which goes from the weakest form to the strongest. */
  transformations: Transformation[]
}
