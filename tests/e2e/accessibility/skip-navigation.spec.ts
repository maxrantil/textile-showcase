// ABOUTME: E2E tests for skip navigation link - WCAG 2.4.1 compliance
import { test, expect } from '@playwright/test'
import { setupTestPage } from '../helpers/test-setup'

test.describe('Skip Navigation - WCAG 2.4.1', () => {
  test.beforeEach(async ({ page }) => {
    await setupTestPage(page)
  })

  test('skip link is first focusable element and bypasses navigation', async ({
    page,
  }) => {
    // Navigate to homepage
    await page.goto('/')

    // Tab to first focusable element (should be skip link)
    await page.keyboard.press('Tab')

    // Verify skip link receives focus
    const skipLink = page.locator('a[href="#main-content"]')
    await expect(skipLink).toBeFocused()

    // Verify skip link is visible when focused
    // Skip link uses sr-only class and becomes visible on focus
    await expect(skipLink).toBeVisible()

    // Verify skip link has correct text
    await expect(skipLink).toHaveText('Skip to main content')

    // Activate skip link with Enter
    await page.keyboard.press('Enter')

    // Verify main content receives focus
    // Note: The browser should focus the main element after clicking the skip link
    const mainContent = page.locator('#main-content')
    await expect(mainContent).toBeFocused()
  })

  test('skip link works on all pages', async ({ page }) => {
    const pages = ['/', '/about', '/contact', '/projects']

    for (const pagePath of pages) {
      await page.goto(pagePath)

      // Tab to skip link
      await page.keyboard.press('Tab')

      // Verify skip link is present and focused
      const skipLink = page.locator('a[href="#main-content"]')
      await expect(skipLink).toBeFocused()
      await expect(skipLink).toBeVisible()

      // Verify clicking skip link focuses main content
      await page.keyboard.press('Enter')
      const mainContent = page.locator('#main-content')
      await expect(mainContent).toBeFocused()
    }
  })

  test('skip link has sufficient visibility when focused', async ({ page }) => {
    await page.goto('/')

    // Tab to skip link
    await page.keyboard.press('Tab')

    const skipLink = page.locator('a[href="#main-content"]')
    await expect(skipLink).toBeFocused()

    // Verify skip link has correct text content
    const textContent = await skipLink.textContent()
    expect(textContent).toBe('Skip to main content')

    // Issue #553: toBeVisible() also passes for the 1x1px clipped sr-only box,
    // so check real size, no clipping, a visible background, and that it is on top
    const box = await skipLink.boundingBox()
    expect(box).not.toBeNull()
    expect(box!.width).toBeGreaterThanOrEqual(100)
    expect(box!.height).toBeGreaterThanOrEqual(24)
    expect(box!.y).toBeGreaterThanOrEqual(0)

    const style = await skipLink.evaluate((el) => {
      const cs = window.getComputedStyle(el)
      return { clip: cs.clip, bg: cs.backgroundColor, overflow: cs.overflow }
    })
    expect(style.clip).not.toMatch(/rect\(0(px)?,? 0(px)?/)
    expect(style.bg).not.toBe('rgba(0, 0, 0, 0)')
    expect(style.overflow).not.toBe('hidden')

    const onTop = await skipLink.evaluate((el) => {
      const r = el.getBoundingClientRect()
      const hit = document.elementFromPoint(
        r.left + r.width / 2,
        r.top + r.height / 2
      )
      return hit === el || el.contains(hit)
    })
    expect(onTop).toBe(true)
  })

  test('skip link has proper ARIA attributes', async ({ page }) => {
    await page.goto('/')

    const skipLink = page.locator('a[href="#main-content"]')

    // Verify skip link is properly accessible
    await expect(skipLink).toHaveAttribute('href', '#main-content')

    // Main content should have proper ARIA role
    const mainContent = page.locator('#main-content')
    await expect(mainContent).toHaveAttribute('role', 'main')
  })
})
