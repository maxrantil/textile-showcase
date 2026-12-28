// ABOUTME: Smoke test to validate basic E2E test functionality and application health
import { test, expect } from '@playwright/test'
import { setupTestPage } from '../helpers/test-setup'

test.describe('Smoke Tests - Basic Application Health', () => {
  test.beforeEach(async ({ page }) => {
    await setupTestPage(page)
  })

  test('Homepage loads successfully', async ({ page }) => {
    await page.goto('/')

    // Check that the page loads
    await expect(page).toHaveTitle(/textile/i)

    // Look for main content
    const main = page.locator('main')
    await expect(main).toBeVisible()

    console.log('✅ Homepage loads successfully')
  })

  test('Contact page loads successfully', async ({ page }) => {
    await page.goto('/contact')

    // Check that the contact page loads
    const pageContent = page.locator('body')
    await expect(pageContent).toBeVisible()

    // Look for form elements
    await expect(page.locator('form').first()).toBeVisible()

    console.log('✅ Contact page loads successfully')
  })

  test('Basic navigation works', async ({ page }) => {
    await page.goto('/')

    // Test basic keyboard navigation: focus leaves the body
    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => document.activeElement?.tagName)).not.toBe(
      'BODY'
    )

    // The name in the header leads home, on every layout
    await page.goto('/contact')
    await page.locator('header a[href="/"]').first().click()
    await expect(page).toHaveURL('/')

    console.log('✅ Basic navigation works')
  })

  test('Page responds to viewport changes', async ({ page }) => {
    await page.goto('/')

    const desktopGallery = page.locator('[data-testid="desktop-gallery"]')
    const mobileGallery = page.locator('[data-testid="mobile-gallery"]')

    // Test desktop viewport
    await page.setViewportSize({ width: 1920, height: 1080 })
    await expect(desktopGallery).toBeVisible()
    await expect(mobileGallery).toBeHidden()

    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })
    await expect(mobileGallery).toBeVisible()
    await expect(desktopGallery).toBeHidden()

    console.log('✅ Responsive design works')
  })

  test('No critical JavaScript errors', async ({ page }) => {
    const errors: string[] = []

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text())
      }
    })

    page.on('pageerror', (error) => {
      errors.push(error.message)
    })

    await page.goto('/')
    await page.waitForTimeout(2000)

    // Filter out known non-critical errors
    const criticalErrors = errors.filter(
      (error) =>
        !error.includes('favicon') &&
        !error.includes('404') &&
        !error.includes('Failed to load resource')
    )

    // Log errors BEFORE assertion so they appear in CI output
    if (criticalErrors.length > 0) {
      console.log('❌ JavaScript errors found:')
      criticalErrors.forEach((error, index) => {
        console.log(`  ${index + 1}. ${error}`)
      })
      console.log(`Total critical errors: ${criticalErrors.length}`)
    } else {
      console.log('✅ No critical JavaScript errors')
    }

    expect(criticalErrors.length).toBe(0)
  })
})
