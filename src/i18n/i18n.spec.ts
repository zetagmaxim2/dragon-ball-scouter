import { afterEach, describe, expect, it } from 'vitest'
import { currentLocale, detectLocale, i18n, setLocale } from '.'

describe('detectLocale', () => {
  it.each([
    [['fr-CA', 'en-CA'], 'fr'],
    [['en-US', 'fr'], 'en'],
    [['de-DE', 'fr-FR'], 'fr'],
    [['FR'], 'fr'],
    [['de-DE'], 'en'],
    [[], 'en'],
  ])('picks the first supported language of %j', (preferred, expected) => {
    expect(detectLocale(preferred)).toBe(expected)
  })
})

describe('setLocale', () => {
  afterEach(() => setLocale('en'))

  it('switches the interface language and the page language together', () => {
    setLocale('fr')
    expect(currentLocale()).toBe('fr')
    expect(i18n.global.locale.value).toBe('fr')
    expect(document.documentElement.lang).toBe('fr-CA')

    setLocale('en')
    expect(document.documentElement.lang).toBe('en-CA')
  })
})
