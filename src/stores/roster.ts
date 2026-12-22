import { defineStore } from 'pinia'
import { ref, shallowRef } from 'vue'
import { api, ApiError, type ApiErrorCode } from '@/api'
import type { Fighter } from '@/domain/fighter'

export type LoadStatus = 'idle' | 'loading' | 'ready' | 'error'

/** Every fighter, fetched once and kept in memory: the list is small (58) and rarely changes. */
export const useRosterStore = defineStore('roster', () => {
  // shallowRef: the list is replaced as a whole, never edited, so deep reactivity isn't needed.
  const fighters = shallowRef<readonly Fighter[]>([])
  const status = ref<LoadStatus>('idle')
  const error = ref<ApiErrorCode | null>(null)
  let pending: Promise<void> | null = null

  /** Loads the roster once. Calls made while it loads share the same request; call again to retry. */
  function load(): Promise<void> {
    if (status.value === 'ready') return Promise.resolve()
    pending ??= (async () => {
      status.value = 'loading'
      error.value = null
      try {
        fighters.value = await api.listFighters()
        status.value = 'ready'
      } catch (e) {
        error.value = e instanceof ApiError ? e.code : 'network'
        status.value = 'error'
      } finally {
        pending = null
      }
    })()
    return pending
  }

  return { fighters, status, error, load }
})
