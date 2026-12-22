// The widget's public contract, tested the way a host page uses it: plain DOM, no Vue.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import goku from '@/test/fixtures/character-1.json'
import './fighter-card'

const fetchMock = vi.fn<typeof fetch>()

function answer(status: number, body: unknown) {
  fetchMock.mockImplementation(async () => new Response(JSON.stringify(body), { status }))
}

/** Adds markup to the page and returns its <fighter-card>. */
function addToPage(html: string) {
  document.body.insertAdjacentHTML('beforeend', html)
  return document.querySelector('fighter-card')!
}

/** Waits for the card to render `selector` inside its Shadow DOM. */
async function inCard(card: Element, selector: string) {
  await vi.waitFor(() => expect(card.shadowRoot?.querySelector(selector)).toBeTruthy())
  return card.shadowRoot!.querySelector<HTMLElement>(selector)!
}

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
})

describe('<fighter-card>', () => {
  it('shows the fighter from the API', async () => {
    answer(200, goku)
    const card = addToPage('<fighter-card fighter-id="1"></fighter-card>')

    expect((await inCard(card, '.fc-name')).textContent).toBe('Goku')
    expect(String(fetchMock.mock.calls[0]![0])).toBe('https://dragonball-api.com/api/characters/1')
  })

  it('tells the page which fighter was selected, with an event that bubbles', async () => {
    answer(200, goku)
    const card = addToPage('<div id="host-list"><fighter-card fighter-id="1"></fighter-card></div>')
    const heard = vi.fn<(event: CustomEvent) => void>()
    document.getElementById('host-list')!.addEventListener('fighter-select', heard)

    ;(await inCard(card, 'button')).click()

    expect(heard).toHaveBeenCalledOnce()
    const event = heard.mock.calls[0]![0]
    expect(event.target).toBe(card)
    expect(event.detail).toEqual({ id: 1, name: 'Goku', race: 'Saiyan' })
  })

  it('shows the selected state the page sets', async () => {
    answer(200, goku)
    const card = addToPage('<fighter-card fighter-id="1"></fighter-card>')
    const button = await inCard(card, 'button')
    expect(button.getAttribute('aria-pressed')).toBe('false')

    card.setAttribute('selected', '')
    await vi.waitFor(() => expect(button.getAttribute('aria-pressed')).toBe('true'))
    card.removeAttribute('selected')
    await vi.waitFor(() => expect(button.getAttribute('aria-pressed')).toBe('false'))
  })

  it('follows the page language when it has no locale attribute', async () => {
    answer(200, goku)
    const card = addToPage('<div lang="fr-CA"><fighter-card fighter-id="1"></fighter-card></div>')

    const reading = await inCard(card, '.fc-reading')
    expect(reading.textContent!.replace(/[\u00a0\u202f]/g, ' ')).toContain('60 000 000')
  })

  it('says so when the fighter does not exist, and offers nothing to select', async () => {
    answer(400, { message: 'Character ID not found', error: 'Bad Request', statusCode: 400 })
    const card = addToPage('<fighter-card fighter-id="9999"></fighter-card>')

    await vi.waitFor(() => expect(card.shadowRoot?.textContent).toContain('No fighter with id 9999.'))
    expect(card.shadowRoot!.querySelector('button')).toBeNull()
  })
})
