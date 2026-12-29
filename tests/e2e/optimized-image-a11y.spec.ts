// ABOUTME: Accessibility tests for OptimizedImage component ensuring WCAG 2.1 AA compliance

import { test, expect, Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { setupTestPage } from './helpers/test-setup'
import { openProjectWithFailedImages } from './helpers/failed-images'

// Helper function: Get gallery selector based on viewport size
// Mobile (<768px) uses mobile-gallery, Desktop (>=768px) uses desktop-gallery
// Both galleries are in the SSR HTML simultaneously; CSS media queries control visibility (Issue #348)
async function getGallerySelector(page: Page): Promise<string> {
  const viewport = page.viewportSize()
  if (!viewport) {
    throw new Error('Viewport size not set')
  }
  return viewport.width < 768
    ? '[data-testid="mobile-gallery"]'
    : '[data-testid="desktop-gallery"]'
}

test.describe('OptimizedImage Accessibility', () => {
  test.beforeEach(async ({ page }) => {
    await setupTestPage(page)
    // Setup error logging
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        console.error('Browser console error:', msg.text())
      }
    })
  })

  test.describe('Automated Accessibility Scans', () => {
    test('Homepage should not have any automatically detectable accessibility issues', async ({
      page,
    }) => {
      await page.goto('/')
      await page.waitForLoadState('networkidle')

      const accessibilityScanResults = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa'])
        .analyze()

      expect(accessibilityScanResults.violations).toEqual([])
    })

    test('Gallery images should not have accessibility violations', async ({
      page,
    }) => {
      await page.goto('/')
      await page.waitForLoadState('networkidle')

      const accessibilityScanResults = await new AxeBuilder({ page })
        .include('[data-testid^="gallery-item-"], .desktop-gallery-item')
        .withTags(['wcag2a', 'wcag2aa'])
        .analyze()

      expect(accessibilityScanResults.violations).toEqual([])
    })

    test('Project page images should not have accessibility violations', async ({
      page,
    }) => {
      await page.goto('/')
      await page.waitForLoadState('networkidle')

      // Wait for gallery to fully load (skeleton to disappear)
      await page.waitForSelector('[data-testid="gallery-loading-skeleton"]', {
        state: 'detached',
        timeout: 10000,
      })

      // Navigate to first project — scoped to visible gallery to avoid strict mode violation
      // Both galleries are in SSR HTML; CSS media queries hide the non-applicable one (Issue #348)
      const gallerySelector = await getGallerySelector(page)
      const firstProject = page
        .locator(gallerySelector)
        .locator('[data-testid^="gallery-item-"]')
        .first()
      await firstProject.click()

      await page.waitForLoadState('networkidle')

      const accessibilityScanResults = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa'])
        .analyze()

      expect(accessibilityScanResults.violations).toEqual([])
    })
  })

  test.describe('Image Alt Text Requirements', () => {
    test('All images should have proper alt text', async ({ page }) => {
      await page.goto('/')
      await page.waitForLoadState('networkidle')

      const images = page.locator('img')
      const imageCount = await images.count()
      expect(imageCount).toBeGreaterThan(0)

      // Check all images for alt attribute
      for (let i = 0; i < imageCount; i++) {
        const image = images.nth(i)
        const altText = await image.getAttribute('alt')

        // Alt attribute must exist
        expect(altText).not.toBeNull()

        // Alt text should be meaningful (> 0 characters)
        // Exception: decorative images can have empty alt=""
        if (altText !== null) {
          // Either has meaningful text or is explicitly marked decorative
          const isDecorativeSvg = await image.evaluate(
            (el) => el.tagName === 'svg'
          )
          const hasAriaHidden = await image.getAttribute('aria-hidden')

          if (!isDecorativeSvg && hasAriaHidden !== 'true') {
            expect(altText.length).toBeGreaterThan(0)
          }
        }
      }
    })
  })

  test.describe('Keyboard Navigation Accessibility', () => {
    test('Clickable images should have proper ARIA attributes', async ({
      page,
    }) => {
      await page.goto('/')
      await page.waitForLoadState('networkidle')

      // Wait for gallery items to be visible — scoped to visible gallery to avoid strict mode violation
      // Both galleries are in SSR HTML; CSS media queries hide the non-applicable one (Issue #348)
      const gallerySelector = await getGallerySelector(page)
      await page
        .locator(gallerySelector)
        .locator('[data-testid^="gallery-item-"]')
        .first()
        .waitFor({ state: 'visible' })

      // Gallery items are semantic <a> links (Issue #259 lockdown-mode fix)
      // Both MobileGallery and DesktopGallery use <Link> which renders as <a>
      // Scope to visible gallery to avoid duplicate matches causing strict mode violation
      const galleryLinks = page
        .locator(gallerySelector)
        .locator('[data-testid^="gallery-item-"]')
      const linkCount = await galleryLinks.count()

      expect(linkCount).toBeGreaterThan(0)

      // Check first 3 gallery links for proper accessibility attributes
      const linksToCheck = Math.min(linkCount, 3)
      for (let i = 0; i < linksToCheck; i++) {
        const link = galleryLinks.nth(i)

        // Should be a semantic <a> tag (natively keyboard accessible, no tabIndex needed)
        const tagName = await link.evaluate((el) => el.tagName.toLowerCase())
        expect(tagName).toBe('a')

        // Should have href pointing to a project page
        const href = await link.getAttribute('href')
        expect(href).toMatch(/^\/project\//)

        // Should have aria-label or aria-labelledby for screen readers
        const ariaLabel = await link.getAttribute('aria-label')
        const ariaLabelledBy = await link.getAttribute('aria-labelledby')

        expect(ariaLabel !== null || ariaLabelledBy !== null).toBe(true)

        // If has aria-label, should not be empty
        if (ariaLabel !== null) {
          expect(ariaLabel.length).toBeGreaterThan(0)
        }
      }
    })

    test('Tab navigation works correctly through images', async ({ page }) => {
      await page.goto('/')
      await page.waitForLoadState('networkidle')

      // Each Tab must land on another element, told apart by its position in
      // the document. Without focus the active element is the body: ''
      const focusedPath = () =>
        page.evaluate(() => {
          const path: number[] = []
          for (
            let el = document.activeElement;
            el && el !== document.body;
            el = el.parentElement
          ) {
            path.push([...el.parentElement!.children].indexOf(el))
          }
          return path.join('.')
        })

      await page.keyboard.press('Tab')
      const initialFocus = await focusedPath()
      expect(initialFocus).not.toBe('')

      await page.keyboard.press('Tab')
      const secondFocus = await focusedPath()
      expect(secondFocus).not.toBe('')
      expect(secondFocus).not.toBe(initialFocus)
    })

    test('Enter key opens the project of a focused gallery image', async ({
      page,
    }) => {
      await page.goto('/')
      await page.waitForLoadState('networkidle')

      // Find first gallery item link scoped to visible gallery
      // Both galleries are in SSR HTML; CSS hides the non-applicable one — scope avoids strict mode violation
      const gallerySelector = await getGallerySelector(page)
      const galleryLink = page
        .locator(gallerySelector)
        .locator('[data-testid^="gallery-item-"]')
        .first()
      await expect(galleryLink).toBeVisible({ timeout: 5000 })

      // Focus the link
      await galleryLink.focus()

      // Press Enter key (activates <a> link navigation natively)
      await page.keyboard.press('Enter')

      await expect(page).toHaveURL(/\/project\//, { timeout: 10000 })
    })
  })

  test.describe('Focus Management', () => {
    test('Focus indicators are visible', async ({ page }) => {
      await page.goto('/')
      await page.waitForLoadState('networkidle')

      // Tab to first focusable element
      await page.keyboard.press('Tab')
      await page.waitForTimeout(200)

      // Check if focus outline is visible
      const focusVisible = await page.evaluate(() => {
        const el = document.activeElement
        if (!el) return false

        const styles = window.getComputedStyle(el)

        // Check for outline, box-shadow, or border changes
        const hasOutline =
          styles.outlineWidth !== '0px' && styles.outlineStyle !== 'none'
        const hasBoxShadow = styles.boxShadow !== 'none'
        const hasBorder =
          styles.borderWidth !== '0px' && styles.borderStyle !== 'none'

        return hasOutline || hasBoxShadow || hasBorder
      })

      // Focus should be visually indicated
      expect(focusVisible).toBe(true)
    })

    test('Focus is not trapped in gallery', async ({ page }) => {
      await page.goto('/')
      await page.waitForLoadState('networkidle')

      // From the last gallery item, Tab must leave the gallery
      const gallery = page.locator(await getGallerySelector(page))
      const lastItem = gallery.locator('[data-testid^="gallery-item-"]').last()
      await lastItem.focus()
      await expect(lastItem).toBeFocused()

      await page.keyboard.press('Tab')

      expect(
        await gallery.evaluate((el) => el.contains(document.activeElement))
      ).toBe(false)
    })
  })

  test.describe('Color Contrast Requirements', () => {
    for (const { name, selector } of [
      { name: 'Error message', selector: 'span' },
      { name: 'Retry button', selector: 'button' },
    ]) {
      test(`${name} has sufficient contrast`, async ({ page, isMobile }) => {
        test.skip(!isMobile, 'Only the phone layout has an error message')

        await openProjectWithFailedImages(page)
        // The message lies over the failed image. axe cannot measure text over
        // an image, so leave only the plain placeholder color behind it
        await page.addStyleTag({
          content: '.mobile-image { display: none !important }',
        })

        const results = await new AxeBuilder({ page })
          .include(`.mobile-image-error ${selector}`)
          .withRules(['color-contrast'])
          .analyze()

        expect(results.violations).toEqual([])
        // Not measurable counts as "incomplete", not as a violation
        expect(results.passes).toHaveLength(1)
      })
    }
  })

  test.describe('Touch Target Requirements', () => {
    test('Retry button is easy to tap and clear of the error text', async ({
      page,
      isMobile,
    }) => {
      test.skip(!isMobile, 'Only the phone layout has an error message')

      const imageBlock = await openProjectWithFailedImages(page)
      const message = imageBlock.locator('.mobile-image-error')
      const text = (await message.locator('span').boundingBox())!
      const button = (await message.locator('button').boundingBox())!
      const container = (await imageBlock
        .locator('.mobile-image-container')
        .boundingBox())!
      const box = (await message.boundingBox())!

      expect(button.width).toBeGreaterThanOrEqual(44)
      expect(button.height).toBeGreaterThanOrEqual(44)
      expect(button.y - (text.y + text.height)).toBeGreaterThanOrEqual(8)
      // The taller message still fits inside the image it covers
      expect(box.y).toBeGreaterThanOrEqual(container.y)
      expect(box.y + box.height).toBeLessThanOrEqual(
        container.y + container.height
      )
    })
  })

  test.describe('Responsive Design Accessibility', () => {
    test('Mobile viewport maintains accessibility', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 })

      await page.goto('/')
      await page.waitForLoadState('networkidle')

      // Run accessibility scan on mobile viewport
      const accessibilityScanResults = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa'])
        .analyze()

      expect(accessibilityScanResults.violations).toEqual([])
    })

    test('Tablet viewport maintains accessibility', async ({ page }) => {
      await page.setViewportSize({ width: 768, height: 1024 })

      await page.goto('/')
      await page.waitForLoadState('networkidle')

      // Run accessibility scan on tablet viewport
      const accessibilityScanResults = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa'])
        .analyze()

      expect(accessibilityScanResults.violations).toEqual([])
    })
  })
})
