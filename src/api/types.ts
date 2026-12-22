// Shapes of the Dragon Ball API responses (https://web.dragonball-api.com/documentation).
// Only src/api uses these; the rest of the app works with the types in src/domain/fighter.ts.

export interface ApiCharacter {
  id: number
  name: string
  ki: string
  maxKi: string
  race: string
  gender: string
  description: string
  image: string
  affiliation: string
  deletedAt: string | null
}

export interface ApiPlanet {
  id: number
  name: string
  isDestroyed: boolean
  description: string
  image: string
  deletedAt: string | null
}

export interface ApiTransformation {
  id: number
  name: string
  image: string
  ki: string
  deletedAt: string | null
}

export interface ApiCharacterDetail extends ApiCharacter {
  originPlanet: ApiPlanet | null
  transformations: ApiTransformation[]
}

/** Unfiltered lists are paginated. Note: filtered lists (?race=...) come back as a bare array. */
export interface ApiPage<T> {
  items: T[]
  meta: {
    totalItems: number
    itemCount: number
    itemsPerPage: number
    totalPages: number
    currentPage: number
  }
  links: { first: string; previous: string; next: string; last: string }
}
