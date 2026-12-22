// The built widget, on its plain HTML demo page (no Vue on the page).
import { expect, test } from '@playwright/test'
import { mockApi } from './mockApi'

test.beforeEach(async ({ page }) => {
  await mockApi(page)
  await page.goto('/widget-demo.html')
})

test('shows fighters and tells the page which one was selected', async ({ page }) => {
  // Playwright's locators see inside open shadow roots.
  const goku = page.locator('fighter-card[fighter-id="1"]').getByRole('button')
  await expect(goku).toContainText('Goku')
  await expect(goku).toHaveAttribute('aria-pressed', 'false')

  await goku.click()
  await expect(goku).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#events li').first()).toHaveText('fighter-select: id 1, Goku (Saiyan)')

  await page.locator('fighter-card[fighter-id="2"]').getByRole('button').click()
  await expect(goku).toHaveAttribute('aria-pressed', 'false')
})

test('speaks French when asked to', async ({ page }) => {
  await expect(page.locator('fighter-card[locale="fr"] .fc-race')).toHaveText('Race de Freezer')
})

test('takes the page’s theme through CSS custom properties', async ({ page }) => {
  const themed = page.locator('.light-theme fighter-card').first()
  await expect(themed.locator('.fc-plate')).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  await expect(themed.locator('.fc-name')).toHaveCSS('font-family', 'Georgia, serif')
  await expect(themed).toHaveCSS('width', '176px') // --fighter-card-width: 11rem
})
