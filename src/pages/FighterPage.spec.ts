import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { api, ApiError } from '@/api'
import { toFighterDetail } from '@/api/normalize'
import type { FighterDetail } from '@/domain/fighter'
import { setLocale } from '@/i18n'
import { useSquadStore } from '@/stores/squad'
import { fixtureMember } from '@/test/fighters'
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
    expect(forms[0]!.get('.form__ki').text()).toBe('Ki 3 billion')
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

describe('adding the fighter to the squad', () => {
  type Wrapper = Awaited<ReturnType<typeof mountFighter>>

  /** The input a <label> points to. */
  function input(wrapper: Wrapper, label: string) {
    const id = wrapper.findAll('label').find((element) => element.text() === label)?.attributes('for')
    return wrapper.get(`[id="${id}"]`)
  }

  /** The error read out with a field: the first element its aria-describedby names. */
  function errorFor(wrapper: Wrapper, field: ReturnType<typeof input>) {
    const [errorId] = field.attributes('aria-describedby')!.split(' ')
    return wrapper.get(`[id="${errorId}"]`).text()
  }

  async function openForm() {
    vi.mocked(api.getFighter).mockResolvedValue(gokuDetail)
    const wrapper = await mountFighter()
    await wrapper.get('.detail__squad button').trigger('click')
    expect(wrapper.get('dialog').attributes('open')).toBeDefined()
    return wrapper
  }

  it('explains each mistake on submit and moves focus to the first field to fix', async () => {
    const wrapper = await openForm()
    await wrapper.get('dialog form').trigger('submit')
    await flushPromises()

    const nickname = input(wrapper, 'Nickname')
    expect(nickname.attributes('aria-invalid')).toBe('true')
    expect(errorFor(wrapper, nickname)).toBe('Enter a nickname.')
    expect(errorFor(wrapper, input(wrapper, 'Power level'))).toBe('Enter a power level.')
    expect(document.activeElement).toBe(nickname.element)
  })

  it('refuses a power level above the fighter’s max ki', async () => {
    const wrapper = await openForm()
    await input(wrapper, 'Nickname').setValue('Kakarot')
    await input(wrapper, 'Power level').setValue('100 septillion')
    await wrapper.get('dialog form').trigger('submit')
    await flushPromises()

    const power = input(wrapper, 'Power level')
    expect(errorFor(wrapper, power)).toBe('Goku can’t go above 90 septillion.')
    expect(document.activeElement).toBe(power.element)
    expect(useSquadStore().members).toEqual([])
  })

  it('adds the fighter with the scouter reading, then confirms where the button was', async () => {
    const wrapper = await openForm()
    await input(wrapper, 'Nickname').setValue('  Kakarot ')
    await wrapper.get('.recruit__reading').trigger('click')
    expect((input(wrapper, 'Power level').element as HTMLInputElement).value).toBe('60,000,000')

    await wrapper.get('dialog form').trigger('submit')
    await flushPromises()

    expect(useSquadStore().members).toMatchObject([{ fighterId: 1, nickname: 'Kakarot', power: { value: 6e7 } }])
    const status = wrapper.get('.detail__squad-note')
    expect(status.text()).toContain('In your squad as “Kakarot”.')
    expect(document.activeElement).toBe(status.element)
  })

  it('says when the squad is full instead of offering the form', async () => {
    vi.mocked(api.getFighter).mockResolvedValue(gokuDetail)
    const wrapper = await mountFighter()
    const squad = useSquadStore()
    for (const name of ['Vegeta', 'Piccolo', 'Bulma', 'Freezer', 'Zarbon', 'Gohan']) squad.add(fixtureMember(name))
    await flushPromises()

    expect(wrapper.find('.detail__squad button').exists()).toBe(false)
    expect(wrapper.get('.detail__squad-note').text()).toContain('Your squad is full.')
  })
})
