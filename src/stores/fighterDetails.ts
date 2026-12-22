import { defineStore } from 'pinia'
import { shallowReactive } from 'vue'
import { api } from '@/api'
import type { FighterDetail } from '@/domain/fighter'

/** Fighter details (planet, transformations), fetched when a page needs them and kept for the visit. */
export const useFighterDetailsStore = defineStore('fighterDetails', () => {
  const details = shallowReactive(new Map<number, FighterDetail>())
  const pending = new Map<number, Promise<FighterDetail>>()

  function load(id: number): Promise<FighterDetail> {
    const known = details.get(id)
    if (known) return Promise.resolve(known)
    let request = pending.get(id)
    if (!request) {
      request = api
        .getFighter(id)
        .then((detail) => {
          details.set(id, detail)
          return detail
        })
        .finally(() => pending.delete(id))
      pending.set(id, request)
    }
    return request
  }

  return { details, load }
})
