import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { api, ApiError } from '@/api'
import { toFighterDetail } from '@/api/normalize'
import type { FighterDetail } from '@/domain/fighter'
import { setLocale } from '@/i18n'
import goku from '@/test/fixtures/character-1.json'
import { mountWithApp, plainSpaces } from '@/test/mountWithApp'
import FighterPage from './FighterPage.vue'

vi.mock('@/api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/api')>()),
  api: { listFighters: vi.fn(), getFighter: vi.fn() },
}))

const gokuDetail = toFighterDetail(goku) as FighterDetail

beforeEach(() => {
  vi.mocked(api.getFighter).mockReset()
})

afterEach(() => {
  document.body.innerHTML = ''
  setLocale('en')
})

async function mountFighter(id = 1) {
  const { wrapper } = await mountWithApp(FighterPage, { path: `/fighters/${id}`, props: { id } })
  await flushPromises()
  return wrapper
}

describe('fighter page', () => {
  it('shows the fighter, their scouter reading and planet', async () => {
    vi.mocked(api.getFighter).mockResolvedValue(gokuDetail)
    const wrapper = await mountFighter()

    expect(api.getFighter).toHaveBeenCalledWith(1)
    expect(wrapper.get('h1').text()).toBe('Goku')
    expect(wrapper.get('.reading').text()).toContain('60,000,000')
    expect(wrapper.get('.reading').text()).toContain('90 septillion')
    expect(wrapper.get('.detail__facts').text()).toContain('Tierra')
    // The API's description is Spanish: marked so screen readers use a Spanish voice.
    expect(wrapper.get('p[lang="es"]').text()).toMatch(/^El protagonista/)
  })

  it('lists the transformations in order, from weakest to strongest', async () => {
    vi.mocked(api.getFighter).mockResolvedValue(gokuDetail)
    const wrapper = await mountFighter()

    const forms = wrapper.findAll('.form')
    expect(forms.map((form) => form.get('.form__name').text())).toEqual([
      'Goku SSJ',
      'Goku SSJ2',
      'Goku SSJ3',
      'Goku SSJ4',
      'Goku SSJB',
      'Goku Ultra Instinc',
    ])
    expect(forms[0]!.get('.form__ki').text()).toBe('3 billion')
  })

  it('writes the reading in French with the long scale', async () => {
    vi.mocked(api.getFighter).mockResolvedValue(gokuDetail)
    setLocale('fr')
    const wrapper = await mountFighter()

    expect(plainSpaces(wrapper.get('.reading').text())).toContain('60 000 000')
    expect(wrapper.get('.reading').text()).toContain('90 quadrillions')
    expect(wrapper.get('.detail__facts').text()).toContain('Masculin')
  })

  it('says so when the fighter does not exist (the API answers 400)', async () => {
    vi.mocked(api.getFighter).mockRejectedValue(new ApiError('not_found', 'Character ID not found', 400))
    const wrapper = await mountFighter(9999)

    expect(wrapper.get('h1').text()).toBe('Fighter not found')
    expect(wrapper.get('[role="alert"] a').attributes('href')).toBe('/')
  })

  it('offers to try again after a network error', async () => {
    vi.mocked(api.getFighter)
      .mockRejectedValueOnce(new ApiError('timeout', 'slow'))
      .mockResolvedValueOnce(gokuDetail)
    const wrapper = await mountFighter()

    await wrapper.get('[role="alert"] button').trigger('click')
    await flushPromises()
    expect(wrapper.get('h1').text()).toBe('Goku')
  })
})
