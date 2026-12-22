// API data -> app data. The API is outside our control, so nothing is trusted blindly:
// strings are trimmed ("Marcarita " has a trailing space), power levels are parsed once here,
// image URLs must be http(s), and an item with no usable id or name is dropped.
import type { Fighter, FighterDetail, Planet, Transformation } from '@/domain/fighter'
import { parseApiPower } from '@/domain/power'

type Raw = Record<string, unknown>

const isObject = (value: unknown): value is Raw => typeof value === 'object' && value !== null
const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '')
const id = (value: unknown): number | null =>
  typeof value === 'number' && Number.isInteger(value) && value > 0 ? value : null

/** Only http(s) URLs are used as image sources. */
export function safeImageUrl(value: unknown): string {
  const url = text(value)
  try {
    const { protocol } = new URL(url)
    return protocol === 'https:' || protocol === 'http:' ? url : ''
  } catch {
    return ''
  }
}

export function toFighter(raw: unknown): Fighter | null {
  if (!isObject(raw)) return null
  const fighterId = id(raw.id)
  const name = text(raw.name)
  if (fighterId === null || !name) return null
  return {
    id: fighterId,
    name,
    race: text(raw.race) || 'Unknown',
    gender: text(raw.gender),
    affiliation: text(raw.affiliation),
    description: text(raw.description),
    image: safeImageUrl(raw.image),
    ki: parseApiPower(text(raw.ki)),
    maxKi: parseApiPower(text(raw.maxKi)),
  }
}

function toTransformation(raw: unknown): Transformation | null {
  if (!isObject(raw)) return null
  const transformationId = id(raw.id)
  const name = text(raw.name)
  if (transformationId === null || !name) return null
  return { id: transformationId, name, image: safeImageUrl(raw.image), ki: parseApiPower(text(raw.ki)) }
}

function toPlanet(raw: unknown): Planet | null {
  if (!isObject(raw)) return null
  const planetId = id(raw.id)
  const name = text(raw.name)
  if (planetId === null || !name) return null
  return {
    id: planetId,
    name,
    isDestroyed: raw.isDestroyed === true,
    description: text(raw.description),
    image: safeImageUrl(raw.image),
  }
}

export function toFighterDetail(raw: unknown): FighterDetail | null {
  const fighter = toFighter(raw)
  if (!fighter || !isObject(raw)) return null
  const transformations = Array.isArray(raw.transformations) ? raw.transformations : []
  return {
    ...fighter,
    planet: toPlanet(raw.originPlanet),
    transformations: transformations.map(toTransformation).filter((t): t is Transformation => t !== null),
  }
}

/** Accepts both list shapes: a page ({ items, meta }) or the bare array filtered queries return. */
export function listItems(json: unknown): unknown[] {
  if (Array.isArray(json)) return json
  if (isObject(json) && Array.isArray(json.items)) return json.items
  return []
}

export function totalPages(json: unknown): number {
  if (!isObject(json) || !isObject(json.meta)) return 1
  const pages = json.meta.totalPages
  return typeof pages === 'number' && Number.isInteger(pages) && pages > 0 ? pages : 1
}
