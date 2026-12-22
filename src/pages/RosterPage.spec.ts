import { flushPromises, type VueWrapper } from '@vue/test-utils'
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

async function mountLoaded() {
  vi.mocked(api.listFighters).mockResolvedValue(fixtureFighters)
  const { wrapper } = await mountWithApp(RosterPage)
  await flushPromises()
  return wrapper
}

const cardNames = (wrapper: VueWrapper) => wrapper.findAll('.fc-name').map((name) => name.text())
const readout = (wrapper: VueWrapper) => wrapper.get('.roster__readout').text()

describe('fighter list', () => {
  it('shows placeholders while scanning, then every fighter with portrait, race and ki', async () => {
    let answer!: (fighters: Fighter[]) => void
    vi.mocked(api.listFighters).mockReturnValue(new Promise((resolve) => (answer = resolve)))
    const { wrapper } = await mountWithApp(RosterPage)

    expect(readout(wrapper)).toBe('Scanning for fighters…')
    expect(wrapper.findAll('.fc')).toHaveLength(0)

    answer(fixtureFighters)
    await flushPromises()

    const cards = wrapper.findAll('.fc')
    expect(cards).toHaveLength(58)
    expect(readout(wrapper)).toBe('58 fighters detected')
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

  it('opens the fighter page from a card', async () => {
    vi.mocked(api.listFighters).mockResolvedValue(fixtureFighters)
    const { wrapper, router } = await mountWithApp(RosterPage)
    await flushPromises()

    const goku = wrapper.get('a.fc')
    expect(goku.attributes('href')).toBe('/fighters/1')
    await goku.trigger('click')
    // The fighter page is lazy-loaded: the navigation ends once its code has loaded.
    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('fighter'))
    expect(router.currentRoute.value.params.id).toBe('1')
  })

  it('writes races and power levels the French way', async () => {
    setLocale('fr')
    const wrapper = await mountLoaded()

    const krillin = wrapper.findAll('.fc').find((card) => card.text().includes('Krillin'))!
    expect(krillin.text()).toContain('Humain')
    expect(plainSpaces(wrapper.findAll('.fc')[0]!.text())).toContain('60 000 000')
    expect(readout(wrapper)).toBe('58 combattants détectés')
  })
})

describe('search and race filter', () => {
  it('narrows the list as you type a name', async () => {
    const wrapper = await mountLoaded()
    await wrapper.get('input[type="search"]').setValue('veg')

    expect(cardNames(wrapper)).toEqual(['Vegeta', 'Vegetto'])
    expect(readout(wrapper)).toBe('Showing 2 of 58 fighters')
  })

  it('filters by race with the chips, and combines race with the name', async () => {
    const wrapper = await mountLoaded()
    await wrapper.get('input[type="radio"][value="Namekian"]').setValue(true)
    expect(cardNames(wrapper)).toHaveLength(3)

    await wrapper.get('input[type="radio"][value="Saiyan"]').setValue(true)
    await wrapper.get('input[type="search"]').setValue('go')
    expect(cardNames(wrapper)).toEqual(['Goku', 'Gohan', 'Gotenks', 'Gogeta'])
  })

  it('suggests what to do when nobody matches, and clears both filters', async () => {
    const wrapper = await mountLoaded()
    await wrapper.get('input[type="radio"][value="Android"]').setValue(true)
    await wrapper.get('input[type="search"]').setValue('frieza')

    expect(wrapper.text()).toContain('No fighter matches')
    expect(wrapper.text()).toContain('Freezer')

    await wrapper.get('.roster__empty button').trigger('click')
    expect(cardNames(wrapper)).toHaveLength(58)
    expect((wrapper.get('input[type="search"]').element as HTMLInputElement).value).toBe('')
  })

  it('opens with the search and race given in the URL', async () => {
    vi.mocked(api.listFighters).mockResolvedValue(fixtureFighters)
    const { wrapper } = await mountWithApp(RosterPage, { path: '/?q=go&race=Saiyan' })
    await flushPromises()

    expect(cardNames(wrapper)).toEqual(['Goku', 'Gohan', 'Gotenks', 'Gogeta'])
    expect((wrapper.get('input[type="search"]').element as HTMLInputElement).value).toBe('go')
    expect((wrapper.get('input[value="Saiyan"]').element as HTMLInputElement).checked).toBe(true)
  })

  it('keeps the URL up to date, without adding to the browser history', async () => {
    vi.mocked(api.listFighters).mockResolvedValue(fixtureFighters)
    const { wrapper, router } = await mountWithApp(RosterPage)
    await flushPromises()
    const push = vi.spyOn(router, 'push')

    await wrapper.get('input[type="search"]').setValue('veg ')
    await wrapper.get('input[value="Saiyan"]').setValue(true)
    await flushPromises()
    expect(router.currentRoute.value.query).toEqual({ q: 'veg', race: 'Saiyan' })
    // The trailing space stays in the box while the user types.
    expect((wrapper.get('input[type="search"]').element as HTMLInputElement).value).toBe('veg ')

    await wrapper.get('input[type="search"]').setValue('')
    await wrapper.findAll('input[type="radio"]')[0]!.setValue(true) // all races
    await flushPromises()
    expect(router.currentRoute.value.fullPath).toBe('/')
    expect(push).not.toHaveBeenCalled()
  })

  it('follows a link to another search while the page is open', async () => {
    vi.mocked(api.listFighters).mockResolvedValue(fixtureFighters)
    const { wrapper, router } = await mountWithApp(RosterPage)
    await flushPromises()

    await router.push('/?race=Namekian')
    await flushPromises()
    expect(cardNames(wrapper)).toHaveLength(3)
    expect((wrapper.get('input[value="Namekian"]').element as HTMLInputElement).checked).toBe(true)
  })

  it('announces the number of results once typing pauses', async () => {
    const wrapper = await mountLoaded()
    await wrapper.get('input[type="search"]').setValue('goku')

    await vi.waitFor(() => expect(wrapper.get('[role="status"]').text()).toBe('Showing 1 of 58 fighters'))
  })
})
