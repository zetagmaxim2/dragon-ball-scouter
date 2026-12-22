import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from '@/api'
import { fixtureFighters } from '@/test/fighters'
import { mountWithApp } from '@/test/mountWithApp'
import App from './App.vue'
import { setLocale } from './i18n'

vi.mock('@/api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/api')>()),
  api: { listFighters: vi.fn(), getFighter: vi.fn() },
}))

beforeEach(() => {
  vi.mocked(api.listFighters).mockResolvedValue(fixtureFighters)
})

afterEach(() => {
  document.body.innerHTML = ''
  setLocale('en')
})

describe('focus after navigation', () => {
  it('moves focus to the new page heading', async () => {
    const { router } = await mountWithApp(App)
    await router.push('/no-such-page')
    await flushPromises()
    expect(document.activeElement?.tagName).toBe('H1')
    expect(document.activeElement?.textContent).toBe('Page not found')
  })

  it('leaves focus alone on the first load and when only the query changes', async () => {
    const { router } = await mountWithApp(App)
    expect(document.activeElement).toBe(document.body)

    const searchBox = document.createElement('input')
    document.body.append(searchBox)
    searchBox.focus()
    await router.push('/?q=goku')
    await flushPromises()
    expect(document.activeElement).toBe(searchBox)
  })

  it('has a skip link that moves focus to the main content', async () => {
    const { wrapper } = await mountWithApp(App)
    await wrapper.get('.skip-link').trigger('click')
    expect(document.activeElement?.id).toBe('main')
  })
})

describe('language switch', () => {
  it('switches the interface to French and back', async () => {
    const { wrapper } = await mountWithApp(App)
    await wrapper.get('button[lang="fr"]').trigger('click')

    expect(wrapper.get('h1').text()).toBe('Choisissez vos combattants')
    expect(document.documentElement.lang).toBe('fr-CA')
    expect(document.title).toBe('Combattants – Dragon Ball Scouter')

    await wrapper.get('button[lang="en"]').trigger('click')
    expect(wrapper.get('h1').text()).toBe('Choose your fighters')
  })
})
