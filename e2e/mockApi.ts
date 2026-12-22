// Answers the Dragon Ball API's requests from the same fixtures as the unit tests.
import { readFileSync } from 'node:fs'
import type { Page } from '@playwright/test'

interface Character {
  id: number
}

const fixture = (name: string) => JSON.parse(readFileSync(new URL(`../src/test/fixtures/${name}`, import.meta.url), 'utf8'))
const characters: { items: Character[] } = fixture('characters.json')
const goku = fixture('character-1.json')

/** A 1×1 transparent PNG, for every portrait. */
const PIXEL = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64',
)

const CORS = { 'Access-Control-Allow-Origin': '*' }

export async function mockApi(page: Page) {
  await page.route('https://dragonball-api.com/**', async (route) => {
    const { pathname } = new URL(route.request().url())
    if (!pathname.startsWith('/api/')) {
      return route.fulfill({ headers: CORS, contentType: 'image/png', body: PIXEL })
    }
    if (pathname === '/api/characters') {
      return route.fulfill({ headers: CORS, json: characters })
    }
    const id = Number(/^\/api\/characters\/(\d+)$/.exec(pathname)?.[1])
    if (id === 1) return route.fulfill({ headers: CORS, json: goku })
    const character = characters.items.find((item) => item.id === id)
    if (character) {
      return route.fulfill({ headers: CORS, json: { ...character, originPlanet: null, transformations: [] } })
    }
    // What the real API answers for an unknown id.
    return route.fulfill({
      status: 400,
      headers: CORS,
      json: { message: 'Character ID not found', error: 'Bad Request', statusCode: 400 },
    })
  })
}
