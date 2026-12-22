import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { createMemoryHistory } from 'vue-router'
import App from './App.vue'
import { i18n, setLocale } from './i18n'
import { createAppRouter } from './router'

async function mountApp(path = '/') {
  const router = createAppRouter(createMemoryHistory())
  await router.push(path)
  const wrapper = mount(App, { global: { plugins: [i18n, router] }, attachTo: document.body })
  return { wrapper, router }
}

afterEach(() => {
  document.body.innerHTML = ''
  setLocale('en')
})

describe('focus after navigation', () => {
  it('moves focus to the new page heading', async () => {
    const { router } = await mountApp('/')
    await router.push('/no-such-page')
    await flushPromises()
    expect(document.activeElement?.tagName).toBe('H1')
    expect(document.activeElement?.textContent).toBe('Page not found')
  })

  it('leaves focus alone on the first load and when only the query changes', async () => {
    const { router } = await mountApp('/')
    expect(document.activeElement).toBe(document.body)

    const searchBox = document.createElement('input')
    document.body.append(searchBox)
    searchBox.focus()
    await router.push('/?q=goku')
    await flushPromises()
    expect(document.activeElement).toBe(searchBox)
  })

  it('has a skip link that moves focus to the main content', async () => {
    const { wrapper } = await mountApp('/')
    await wrapper.get('.skip-link').trigger('click')
    expect(document.activeElement?.id).toBe('main')
  })
})

describe('language switch', () => {
  it('switches the interface to French and back', async () => {
    const { wrapper } = await mountApp('/')
    await wrapper.get('button[lang="fr"]').trigger('click')

    expect(wrapper.get('h1').text()).toBe('Choisissez vos combattants')
    expect(document.documentElement.lang).toBe('fr-CA')
    expect(document.title).toBe('Combattants – Dragon Ball Scouter')

    await wrapper.get('button[lang="en"]').trigger('click')
    expect(wrapper.get('h1').text()).toBe('Choose your fighters')
  })
})
