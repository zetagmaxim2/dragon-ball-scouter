// The only module that talks to the Dragon Ball API. Every failure becomes an ApiError with a
// code the UI can turn into a helpful message.
import type { Fighter, FighterDetail } from '@/domain/fighter'
import { listItems, toFighter, toFighterDetail, totalPages } from './normalize'

const API_BASE_URL = 'https://dragonball-api.com/api'

export type ApiErrorCode = 'not_found' | 'network' | 'timeout' | 'http' | 'invalid_response'

export class ApiError extends Error {
  constructor(
    readonly code: ApiErrorCode,
    message: string,
    readonly status?: number,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export interface ApiClientOptions {
  /** Injected in tests. */
  fetch?: typeof fetch
  timeoutMs?: number
}

/** The whole roster is small (58 fighters), so one page of 100 normally holds all of it. */
const PAGE_SIZE = 100

export function createApiClient(options: ApiClientOptions = {}) {
  const timeoutMs = options.timeoutMs ?? 10_000
  const doFetch = options.fetch ?? ((input, init) => fetch(input, init))

  async function getJson(path: string): Promise<unknown> {
    // Gives up when the API takes too long to answer, instead of leaving the page spinning.
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)

    let response: Response
    try {
      response = await doFetch(`${API_BASE_URL}${path}`, {
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      })
    } catch {
      if (controller.signal.aborted) throw new ApiError('timeout', `No answer after ${timeoutMs} ms.`)
      throw new ApiError('network', 'Could not reach the Dragon Ball API.')
    } finally {
      clearTimeout(timer)
    }

    let body: unknown
    try {
      body = await response.json()
    } catch {
      body = null
    }
    if (!response.ok) {
      const message = typeof (body as { message?: unknown })?.message === 'string' ? (body as { message: string }).message : ''
      // The API answers 400 "Character ID not found" for unknown ids, not 404.
      if (response.status === 404 || (response.status === 400 && /not found/i.test(message))) {
        throw new ApiError('not_found', message || 'Not found.', response.status)
      }
      throw new ApiError('http', `The API answered HTTP ${response.status}.`, response.status)
    }
    if (body === null) throw new ApiError('invalid_response', 'The API did not send valid JSON.')
    return body
  }

  return {
    /** Every fighter. Fetches the remaining pages in parallel if the roster ever outgrows one page. */
    async listFighters(): Promise<Fighter[]> {
      const first = await getJson(`/characters?page=1&limit=${PAGE_SIZE}`)
      const pages = totalPages(first)
      const rest = await Promise.all(
        Array.from({ length: pages - 1 }, (_, i) => getJson(`/characters?page=${i + 2}&limit=${PAGE_SIZE}`)),
      )
      const fighters = [first, ...rest]
        .flatMap(listItems)
        .map(toFighter)
        .filter((f): f is Fighter => f !== null)
      if (fighters.length === 0) throw new ApiError('invalid_response', 'The API sent no usable fighter.')
      return fighters
    },

    async getFighter(id: number): Promise<FighterDetail> {
      const detail = toFighterDetail(await getJson(`/characters/${id}`))
      if (!detail) throw new ApiError('invalid_response', `Fighter ${id} came back in an unexpected shape.`)
      return detail
    },
  }
}
