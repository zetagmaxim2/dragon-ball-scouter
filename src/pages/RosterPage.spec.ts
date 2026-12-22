import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { api, ApiError } from '@/api'
import type { Fighter } from '@/domain/fighter'
import { setLocale } from '@/i18n'
import { fixtureFighters } from '@/test/fighters'
import { mountWithApp, plainSpaces } from '@/test/mountWithApp'
import RosterPage from './RosterPage.vue'

vi.mock('@/api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/api')>()),
  api: { listFighters: vi.fn(), getFighter: vi.fn() },
}))

beforeEach(() => {
  vi.mocked(api.listFighters).mockReset()
})

afterEach(() => {
  document.body.innerHTML = ''
  setLocale('en')
})

describe('fighter list', () => {
  it('shows placeholders while scanning, then every fighter with portrait, race and ki', async () => {
    let answer!: (fighters: Fighter[]) => void
    vi.mocked(api.listFighters).mockReturnValue(new Promise((resolve) => (answer = resolve)))
    const { wrapper } = await mountWithApp(RosterPage)

    expect(wrapper.get('[role="status"]').text()).toBe('Scanning for fighters…')
    expect(wrapper.findAll('.fc')).toHaveLength(0)

    answer(fixtureFighters)
    await flushPromises()

    const cards = wrapper.findAll('.fc')
    expect(cards).toHaveLength(58)
    expect(wrapper.get('[role="status"]').text()).toBe('58 fighters detected')
    expect(cards[0]!.text()).toContain('Goku')
    expect(cards[0]!.text()).toContain('Saiyan')
    expect(cards[0]!.text()).toContain('60,000,000')
    // Only the first row loads its portrait right away.
    expect(cards[0]!.get('img').attributes('loading')).toBe('eager')
    expect(cards[10]!.get('img').attributes('loading')).toBe('lazy')
  })

  it('says what went wrong and loads again on "Try again"', async () => {
    vi.mocked(api.listFighters)
      .mockRejectedValueOnce(new ApiError('network', 'offline'))
      .mockResolvedValueOnce(fixtureFighters)
    const { wrapper } = await mountWithApp(RosterPage)
    await flushPromises()

    const alert = wrapper.get('[role="alert"]')
    expect(alert.text()).toContain('Check your internet connection')

    await alert.get('button').trigger('click')
    await flushPromises()
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
    expect(wrapper.findAll('.fc')).toHaveLength(58)
  })

  it('writes races and power levels the French way', async () => {
    vi.mocked(api.listFighters).mockResolvedValue(fixtureFighters)
    setLocale('fr')
    const { wrapper } = await mountWithApp(RosterPage)
    await flushPromises()

    const krillin = wrapper.findAll('.fc').find((card) => card.text().includes('Krillin'))!
    expect(krillin.text()).toContain('Humain')
    expect(plainSpaces(wrapper.findAll('.fc')[0]!.text())).toContain('60 000 000')
    expect(wrapper.get('[role="status"]').text()).toBe('58 combattants détectés')
  })
})
