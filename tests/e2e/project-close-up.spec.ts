// ABOUTME: E2E checks that a project photograph can be looked at close up, by mouse, finger and keyboard
// Guards where it opens, how it moves, what it fetches, and that the page behind it stays as it was

import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { setupTestPage } from './helpers/test-setup'
import { HomePage } from './pages/HomePage'

const photograph = (page: Page) =>
  page.getByRole('button', { name: /^Close-up: / }).first()
const dialog = (page: Page) => page.getByRole('dialog', { name: 'Close-up' })
const view = (page: Page) => dialog(page).getByRole('group')
const position = (page: Page) =>
  view(page).evaluate((el) => ({ x: el.scrollLeft, y: el.scrollTop }))

// Close-ups come straight from the CDN; everything else goes through /_next/image
const isLargeFile = (url: string) =>
  url.startsWith('https://cdn.sanity.io/images/')

test.describe('Project close-ups', () => {
  let largeFiles: string[]

  test.beforeEach(async ({ page }) => {
    await setupTestPage(page)
    const home = new HomePage(page)
    await home.goto()
    await home.waitForGallery()
    const path = await home.firstProject.getAttribute('href')

    largeFiles = []
    page.on('request', (request) => {
      if (isLargeFile(request.url())) largeFiles.push(request.url())
    })
    await page.goto(path!)
    await expect(photograph(page).locator('img')).toBeVisible()
    await page.waitForLoadState('networkidle')
  })

  test('opens larger than the screen at the spot that was clicked', async ({
    page,
  }) => {
    expect(largeFiles).toEqual([])
    const box = (await photograph(page).boundingBox())!
    await photograph(page).click({
      position: { x: box.width * 0.6, y: box.height * 0.4 },
    })

    await expect(dialog(page)).toBeVisible()
    const middle = await view(page).evaluate((el) => ({
      x: (el.scrollLeft + el.clientWidth / 2) / el.scrollWidth,
      y: (el.scrollTop + el.clientHeight / 2) / el.scrollHeight,
      larger: el.scrollWidth > el.clientWidth,
    }))
    expect(middle.larger).toBe(true)
    expect(middle.x).toBeCloseTo(0.6, 1)
    expect(middle.y).toBeCloseTo(0.4, 1)
    expect(largeFiles).toHaveLength(1)
  })

  test('moves with the arrow keys, and Escape returns to the photograph', async ({
    page,
  }) => {
    const path = page.url()
    const name = await photograph(page).getAttribute('aria-label')
    await photograph(page).focus()
    await page.keyboard.press('Enter')
    await expect(view(page)).toBeFocused()

    const before = await position(page)
    await page.keyboard.press('ArrowDown')
    await expect
      .poll(async () => (await position(page)).y)
      .toBeGreaterThan(before.y)
    await page.keyboard.press('ArrowRight')
    await expect
      .poll(async () => (await position(page)).x)
      .toBeGreaterThan(before.x)

    await page.keyboard.press('Escape')
    await expect(dialog(page)).toHaveCount(0)
    expect(page.url()).toBe(path)
    // The arrows moved the close-up, not the images behind it
    await expect(photograph(page)).toHaveAttribute('aria-label', name!)
    await expect(photograph(page)).toBeFocused()
  })

  test('moves by dragging with the mouse', async ({ page, isMobile }) => {
    test.skip(isMobile, 'fingers scroll by themselves')
    await photograph(page).click()
    const before = await position(page)

    await page.mouse.move(600, 500)
    await page.mouse.down()
    await page.mouse.move(500, 420, { steps: 4 })
    await page.mouse.up()

    const after = await position(page)
    expect(after.x - before.x).toBeCloseTo(100, -1)
    expect(after.y - before.y).toBeCloseTo(80, -1)
  })

  test('has no accessibility violations and closes with its button', async ({
    page,
  }) => {
    await photograph(page).click()
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    expect(violations).toEqual([])

    await dialog(page).getByRole('button', { name: 'Close' }).click()
    await expect(dialog(page)).toHaveCount(0)
  })
})
