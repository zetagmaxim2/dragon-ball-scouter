import { expect, test } from '@playwright/test'
import { mockApi } from './mockApi'

test.beforeEach(async ({ page }) => {
  await mockApi(page)
})

test('find a fighter, add them to the squad, and keep the squad after a reload', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('status')).toHaveText('58 fighters detected') // what screen readers hear

  await page.getByLabel('Search by name').fill('gok')
  await expect(page).toHaveURL(/\?q=gok$/)
  await page.getByRole('link', { name: /Goku/ }).click()

  await expect(page.getByRole('heading', { level: 1, name: 'Goku' })).toBeVisible()
  await expect(page.locator('.form')).toHaveCount(6) // transformations

  await page.getByRole('button', { name: 'Add to squad' }).click()
  const form = page.getByRole('dialog', { name: 'Add Goku to your squad' })
  const submit = form.getByRole('button', { name: 'Add to squad' })
  await submit.click()
  await expect(form.getByText('Enter a nickname.')).toBeVisible()
  await expect(form.getByLabel('Nickname')).toBeFocused()

  await form.getByLabel('Nickname').fill('Kakarot')
  await form.getByLabel('Power level').fill('100 septillion')
  await submit.click()
  await expect(form.getByText('Goku can’t go above 90 septillion.')).toBeVisible()

  await form.getByRole('button', { name: /Use the scouter reading/ }).click()
  await submit.click()
  await expect(form).toBeHidden()
  await expect(page.getByText('In your squad as “Kakarot”.')).toBeFocused()

  await page.getByRole('link', { name: /My squad/ }).click()
  await expect(page).toHaveURL(/\/squad$/)
  await page.reload()
  await expect(page.locator('.slot__nickname')).toHaveText(['Kakarot'])
  await expect(page.locator('.squad__total dd')).toHaveText('60,000,000')
})

test('a search is in the URL: it can be shared, and Back returns to it', async ({ page }) => {
  await page.goto('/?race=Namekian')
  await expect(page.getByRole('radio', { name: /Namekian/ })).toBeChecked()
  await expect(page.locator('a.fc')).toHaveCount(3)

  await page.locator('a.fc').first().click()
  await expect(page).toHaveURL(/\/fighters\/\d+$/)
  await page.goBack()
  await expect(page).toHaveURL(/\/\?race=Namekian$/)
  await expect(page.locator('a.fc')).toHaveCount(3)
})

// The API's portraits share no framing: without this, some cards show a sword or a hand, not a face.
test('every face is on the same line of its card', async ({ page }) => {
  await page.goto('/')
  const cards = page.locator('a.fc')
  await expect(cards).toHaveCount(58)

  const faceLines = await cards.evaluateAll((all) =>
    all.map((card) => {
      const picture = card.querySelector('img')!
      const box = picture.getBoundingClientRect()
      const face = box.top + (box.height * parseFloat(picture.style.getPropertyValue('--fc-face-y'))) / 100
      return Math.round(((face - card.getBoundingClientRect().top) / card.clientHeight) * 100)
    }),
  )
  expect(new Set(faceLines)).toEqual(new Set([20])) // % from the top
})

// Pictures rise above their box. Nail's lies over this link, and used to catch its clicks.
test('the way back to the list works under a tall picture', async ({ page }) => {
  await page.goto('/fighters/29')
  await expect(page.getByRole('heading', { level: 1, name: 'Nail' })).toBeVisible()
  await page.getByRole('link', { name: 'All fighters' }).click()
  await expect(page).toHaveURL('/')
})

test('an unknown fighter gets a clear message', async ({ page }) => {
  await page.goto('/fighters/9999')
  await expect(page.getByRole('heading', { level: 1, name: 'Fighter not found' })).toBeVisible()
})
