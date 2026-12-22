import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api, ApiError } from '@/api'
import { fixtureFighters } from '@/test/fighters'
import { useRosterStore } from './roster'

vi.mock('@/api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/api')>()),
  api: { listFighters: vi.fn(), getFighter: vi.fn() },
}))

beforeEach(() => {
  setActivePinia(createPinia())
  vi.mocked(api.listFighters).mockReset()
})

describe('roster store', () => {
  it('loads the roster once, even when asked several times', async () => {
    vi.mocked(api.listFighters).mockResolvedValue(fixtureFighters)
    const roster = useRosterStore()

    const first = roster.load()
    expect(roster.status).toBe('loading')
    await Promise.all([first, roster.load()])
    await roster.load()

    expect(roster.status).toBe('ready')
    expect(roster.fighters).toHaveLength(58)
    expect(api.listFighters).toHaveBeenCalledTimes(1)
  })

  it('keeps the error code, then retries on the next load', async () => {
    vi.mocked(api.listFighters)
      .mockRejectedValueOnce(new ApiError('timeout', 'slow'))
      .mockResolvedValueOnce(fixtureFighters)
    const roster = useRosterStore()

    await roster.load()
    expect(roster.status).toBe('error')
    expect(roster.error).toBe('timeout')

    await roster.load()
    expect(roster.status).toBe('ready')
    expect(roster.error).toBeNull()
  })
})
