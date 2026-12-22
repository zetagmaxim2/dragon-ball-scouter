// The only module that talks to the Dragon Ball API. Every failure becomes an ApiError with a
// code the UI can turn into a helpful message.
import type { Fighter, FighterDetail } from '@/domain/fighter'
import { listItems, toFighter, toFighterDetail, totalPages } from './normalize'

export const API_BASE_URL = 'https://dragonball-api.com/api'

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
  baseUrl?: string
  /** Injected in tests. */
  fetch?: typeof fetch
  timeoutMs?: number
}

/** The whole roster is small (58 fighters), so one page of 100 normally holds all of it. */
const PAGE_SIZE = 100

export function createApiClient(options: ApiClientOptions = {}) {
  const baseUrl = options.baseUrl ?? API_BASE_URL
  const timeoutMs = options.timeoutMs ?? 10_000
  const doFetch = options.fetch ?? ((input, init) => fetch(input, init))

  async function getJson(path: string, signal?: AbortSignal): Promise<unknown> {
    // Our own controller so a slow API can't leave the page spinning forever. If the caller
    // aborts (the user left the page), that abort is passed on and rethrown as is.
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(new ApiError('timeout', `No answer after ${timeoutMs} ms.`)), timeoutMs)
    const onCallerAbort = () => controller.abort(signal?.reason)
    signal?.addEventListener('abort', onCallerAbort, { once: true })
    if (signal?.aborted) onCallerAbort()

    let response: Response
    try {
      response = await doFetch(`${baseUrl}${path}`, {
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      })
    } catch (error) {
      if (controller.signal.reason instanceof ApiError) throw controller.signal.reason
      if (signal?.aborted) throw error
      throw new ApiError('network', 'Could not reach the Dragon Ball API.')
    } finally {
      clearTimeout(timer)
      signal?.removeEventListener('abort', onCallerAbort)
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
    async listFighters(signal?: AbortSignal): Promise<Fighter[]> {
      const first = await getJson(`/characters?page=1&limit=${PAGE_SIZE}`, signal)
      const pages = totalPages(first)
      const rest = await Promise.all(
        Array.from({ length: pages - 1 }, (_, i) => getJson(`/characters?page=${i + 2}&limit=${PAGE_SIZE}`, signal)),
      )
      const fighters = [first, ...rest]
        .flatMap(listItems)
        .map(toFighter)
        .filter((f): f is Fighter => f !== null)
      if (fighters.length === 0) throw new ApiError('invalid_response', 'The API sent no usable fighter.')
      return fighters
    },

    async getFighter(id: number, signal?: AbortSignal): Promise<FighterDetail> {
      const detail = toFighterDetail(await getJson(`/characters/${id}`, signal))
      if (!detail) throw new ApiError('invalid_response', `Fighter ${id} came back in an unexpected shape.`)
      return detail
    },
  }
}

export type ApiClient = ReturnType<typeof createApiClient>
