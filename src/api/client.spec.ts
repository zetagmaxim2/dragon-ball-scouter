// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import characters from '@/test/fixtures/characters.json'
import goku from '@/test/fixtures/character-1.json'
import { ApiError, createApiClient } from './client'
import { safeImageUrl, toFighter } from './normalize'
import type { ApiCharacter } from './types'

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

/** A fake fetch that answers by URL. */
function fakeFetch(routes: Record<string, () => Response | Promise<Response>>) {
  return vi.fn(async (input: string | URL | Request) => {
    const url = String(input)
    const route = Object.keys(routes).find((path) => url.endsWith(path))
    if (!route) throw new Error(`Unexpected request: ${url}`)
    return routes[route]!()
  })
}

/** A fetch that never answers, but rejects like the real one when its signal aborts. */
const hangingFetch = vi.fn(
  (_input: string | URL | Request, init?: RequestInit) =>
    new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => reject(init.signal!.reason))
    }),
)

describe('listFighters', () => {
  it('returns every fighter, cleaned and with parsed power levels', async () => {
    const api = createApiClient({ fetch: fakeFetch({ '/characters?page=1&limit=100': () => json(characters) }) })
    const fighters = await api.listFighters()

    expect(fighters).toHaveLength(58)
    const goku = fighters.find((f) => f.id === 1)!
    expect(goku).toMatchObject({ name: 'Goku', race: 'Saiyan', ki: { value: 60_000_000, googolplex: false } })
    // The API sends "Marcarita " and "Grand Priest " with a trailing space.
    expect(fighters.map((f) => f.name)).toContain('Marcarita')
    expect(fighters.find((f) => f.name === 'Grand Priest')!.ki).toEqual({ value: 969, googolplex: true })
  })

  it('fetches the remaining pages in parallel if the roster outgrows one page', async () => {
    const [a, b] = characters.items
    const page = (items: unknown[], currentPage: number) => ({
      items,
      meta: { totalItems: 2, itemCount: 1, itemsPerPage: 1, totalPages: 2, currentPage },
      links: { first: '', previous: '', next: '', last: '' },
    })
    const fetch = fakeFetch({
      '/characters?page=1&limit=100': () => json(page([a], 1)),
      '/characters?page=2&limit=100': () => json(page([b], 2)),
    })
    const fighters = await createApiClient({ fetch }).listFighters()
    expect(fighters.map((f) => f.name)).toEqual(['Goku', 'Vegeta'])
    expect(fetch).toHaveBeenCalledTimes(2)
  })

  it('also accepts the bare array the API returns for filtered queries', async () => {
    const api = createApiClient({ fetch: fakeFetch({ '/characters?page=1&limit=100': () => json(characters.items.slice(0, 3)) }) })
    expect(await api.listFighters()).toHaveLength(3)
  })
})

describe('getFighter', () => {
  it('returns the fighter with its planet and transformations', async () => {
    const api = createApiClient({ fetch: fakeFetch({ '/characters/1': () => json(goku) }) })
    const detail = await api.getFighter(1)
    expect(detail.planet?.name).toBe('Tierra')
    expect(detail.transformations.map((t) => t.name)).toEqual([
      'Goku SSJ',
      'Goku SSJ2',
      'Goku SSJ3',
      'Goku SSJ4',
      'Goku SSJB',
      'Goku Ultra Instinc',
    ])
    expect(detail.transformations[0]!.ki).toEqual({ value: 3e9, googolplex: false })
  })

  it('treats the API\'s 400 "Character ID not found" as not found', async () => {
    const api = createApiClient({
      fetch: fakeFetch({
        '/characters/9999': () => json({ message: 'Character ID not found', error: 'Bad Request', statusCode: 400 }, 400),
      }),
    })
    await expect(api.getFighter(9999)).rejects.toMatchObject({ code: 'not_found', status: 400 })
  })
})

describe('errors', () => {
  it.each([
    [404, 'not_found'],
    [500, 'http'],
    [503, 'http'],
  ])('maps HTTP %d to "%s"', async (status, code) => {
    const api = createApiClient({ fetch: fakeFetch({ '/characters/1': () => json({}, status) }) })
    await expect(api.getFighter(1)).rejects.toMatchObject({ code, status })
  })

  it('reports a network failure', async () => {
    const api = createApiClient({ fetch: vi.fn().mockRejectedValue(new TypeError('Failed to fetch')) })
    await expect(api.listFighters()).rejects.toMatchObject({ code: 'network' })
  })

  it('gives up after the timeout', async () => {
    const api = createApiClient({ fetch: hangingFetch, timeoutMs: 20 })
    await expect(api.getFighter(1)).rejects.toMatchObject({ code: 'timeout' })
  })

  it('passes on an abort from the caller instead of calling it an API error', async () => {
    const controller = new AbortController()
    const request = createApiClient({ fetch: hangingFetch }).getFighter(1, controller.signal)
    controller.abort()
    const error = await request.catch((e: unknown) => e)
    expect(error).not.toBeInstanceOf(ApiError)
    expect((error as Error).name).toBe('AbortError')
  })

  it('reports a response that is not JSON', async () => {
    const api = createApiClient({ fetch: fakeFetch({ '/characters/1': () => new Response('<html>oops</html>') }) })
    await expect(api.getFighter(1)).rejects.toMatchObject({ code: 'invalid_response' })
  })
})

describe('normalizing API data', () => {
  const base: ApiCharacter = { ...characters.items[0]!, deletedAt: null }

  it('drops items without a usable id or name', () => {
    expect(toFighter({ ...base, id: 'x' })).toBeNull()
    expect(toFighter({ ...base, name: '   ' })).toBeNull()
    expect(toFighter('Goku')).toBeNull()
  })

  it('only keeps http(s) image URLs', () => {
    expect(safeImageUrl('https://dragonball-api.com/characters/goku_normal.webp')).toContain('goku_normal')
    expect(safeImageUrl('javascript:alert(1)')).toBe('')
    expect(safeImageUrl('not a url')).toBe('')
  })

  it('names a missing race "Unknown" so filters still work', () => {
    expect(toFighter({ ...base, race: '' })!.race).toBe('Unknown')
  })
})
