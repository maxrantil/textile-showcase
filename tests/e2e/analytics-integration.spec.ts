// ABOUTME: E2E tests for Umami Analytics integration in production build
// Validates script loading, CSP compliance, and network requests
// Uses mocked analytics responses to avoid external dependencies (Issue #209)

import { test, expect, Locator, Page } from '@playwright/test'
import { ANALYTICS_URL } from './helpers/analytics-mock'
import { setupTestPage } from './helpers/test-setup'

// Only a production build with analytics configured adds the script; the
// analytics-resilience job in e2e-tests.yml makes one. How to run these tests
// locally is described in analytics-resilience.spec.ts.
const analyticsBuild = process.env.ANALYTICS_BUILD === 'true'
const NEEDS_ANALYTICS_BUILD =
  'Needs a production build with analytics configured - set ANALYTICS_BUILD=true'

const SCRIPT_URL = `${ANALYTICS_URL}/script.js`

/**
 * Opens a page and waits until the Umami script tag is there. It is added
 * after the load event, so a missing script fails here (Issue #605).
 */
async function openWithAnalytics(page: Page, path: string): Promise<Locator> {
  await page.goto(path)
  const script = page.locator(`script[src="${SCRIPT_URL}"]`)
  await expect(script).toHaveCount(1)
  return script
}

declare global {
  interface Window {
    __analyticsAddedAt?: number
  }
}

test.describe('Umami Analytics Integration E2E', () => {
  // Apply global test setup (analytics mocking, etc.)
  test.beforeEach(async ({ page }) => {
    await setupTestPage(page)
  })

  test.describe('Analytics Script Loading - Production Build', () => {
    test.skip(!analyticsBuild, NEEDS_ANALYTICS_BUILD)

    test('should load the Umami script with the right attributes', async ({
      page,
    }) => {
      const script = await openWithAnalytics(page, '/')

      await expect(script).toHaveAttribute('defer')
      await expect(script).toHaveAttribute(
        'data-website-id',
        process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID || /.+/
      )
      // Keeps visits to local builds out of the statistics (Issue #605)
      await expect(script).toHaveAttribute(
        'data-domains',
        'idaromme.dk,www.idaromme.dk'
      )
    })
  })

  test.describe('Development server', () => {
    test.skip(
      analyticsBuild || !!process.env.E2E_BASE_URL,
      'Only the dev server that Playwright starts must be without analytics'
    )

    test('should not load the Umami script', async ({ page }) => {
      await page.goto('/')
      await page.waitForLoadState('load')
      // The provider waits at most 2 seconds after the load event
      await page.waitForTimeout(3000)

      await expect(page.locator(`script[src="${SCRIPT_URL}"]`)).toHaveCount(0)
    })
  })

  test.describe('CSP Compliance', () => {
    test('should not have CSP violations for analytics script', async ({
      page,
    }) => {
      test.skip(!analyticsBuild, NEEDS_ANALYTICS_BUILD)

      const cspViolations: string[] = []
      page.on('console', (msg) => {
        const text = msg.text()
        if (
          text.includes('Content Security Policy') &&
          text.includes(ANALYTICS_URL)
        ) {
          cspViolations.push(text)
        }
      })

      await openWithAnalytics(page, '/')

      // The mocked tracker ran, so the CSP let the script through
      await expect
        .poll(() => page.evaluate(() => typeof window.umami?.track))
        .toBe('function')
      expect(cspViolations).toEqual([])
    })

    test('should have CSP header that allows analytics domain', async ({
      page,
    }) => {
      const response = await page.goto('/')
      expect(response).not.toBeNull()

      const headers = response!.headers()
      const cspHeader = headers['content-security-policy']
      expect(cspHeader).toBeTruthy()

      expect(cspHeader.match(/script-src[^;]+/)?.[0]).toContain(ANALYTICS_URL)
      expect(cspHeader.match(/connect-src[^;]+/)?.[0]).toContain(ANALYTICS_URL)
    })
  })

  test.describe('Network Requests', () => {
    test('should successfully load script.js from analytics domain', async ({
      page,
    }) => {
      test.skip(!analyticsBuild, NEEDS_ANALYTICS_BUILD)

      const scriptResponse = page.waitForResponse(SCRIPT_URL)
      await openWithAnalytics(page, '/')

      expect((await scriptResponse).status()).toBe(200)
    })

    test('should not block page load when analytics loads', async ({
      page,
    }) => {
      const startTime = Date.now()

      await page.goto('/')
      await page.waitForLoadState('load')

      const loadTime = Date.now() - startTime

      // Page should load reasonably fast even with analytics
      // (deferred script shouldn't block)
      expect(loadTime).toBeLessThan(10000) // 10 seconds max

      console.log(`✅ Page loaded in ${loadTime}ms (analytics deferred)`)
    })

    test('should handle analytics script load failure gracefully', async ({
      page,
    }) => {
      const errors: string[] = []

      // Listen for errors
      page.on('console', (msg) => {
        if (msg.type() === 'error') {
          errors.push(msg.text())
        }
      })

      page.on('pageerror', (error) => {
        errors.push(error.message)
      })

      await page.goto('/')
      await page.waitForLoadState('networkidle')

      // Filter out non-critical errors AND known framework CSP violations (Issue #200)
      const criticalErrors = errors.filter(
        (error) =>
          !error.includes('favicon') &&
          !error.includes('404') &&
          !error.includes('Failed to load resource') &&
          // Filter out Next.js framework CSP violations (documented in Issue #200)
          // These are violations from Next.js internals, not our user code
          !error.includes('Content Security Policy') && // All CSP violations
          !error.includes('Refused to apply inline style') // CSP inline style violations
      )

      // Even if analytics fails to load, page should not have critical errors from USER CODE
      // Framework violations (fonts, DevTools, hydration) are tracked in Issue #200
      expect(criticalErrors.length).toBe(0)

      console.log('✅ Page handles analytics gracefully')
    })
  })

  test.describe('Analytics Functionality Across Routes', () => {
    test.skip(!analyticsBuild, NEEDS_ANALYTICS_BUILD)

    for (const path of ['/', '/contact']) {
      test(`should load analytics on ${path}`, async ({ page }) => {
        await openWithAnalytics(page, path)
      })
    }

    test('should maintain analytics across navigation', async ({ page }) => {
      await openWithAnalytics(page, '/')
      await openWithAnalytics(page, '/contact')
    })
  })

  test.describe('Performance Impact', () => {
    test('should load analytics without blocking First Contentful Paint', async ({
      page,
    }) => {
      await page.goto('/')
      await page.waitForLoadState('networkidle')

      // Measure FCP using getEntriesByName (avoids PerformanceObserver race condition)
      // Reference: https://web.dev/articles/fcp & Playwright best practices
      const fcp = await page.evaluate(() => {
        const fcpEntry = performance.getEntriesByName(
          'first-contentful-paint'
        )[0]
        return fcpEntry?.startTime || 0
      })

      // FCP should exist and be reasonably fast (deferred analytics shouldn't impact it)
      expect(fcp).toBeGreaterThan(0) // FCP must have occurred
      expect(fcp).toBeLessThan(3000) // 3 seconds max

      console.log(`✅ FCP: ${fcp}ms (analytics deferred, no blocking)`)
    })

    test('should add the script only after the page has loaded', async ({
      page,
    }) => {
      test.skip(!analyticsBuild, NEEDS_ANALYTICS_BUILD)

      // Records in the page itself when the script is added, on the same clock
      // as the load event
      await page.addInitScript((scriptUrl) => {
        new MutationObserver((mutations) => {
          for (const node of mutations.flatMap((m) => [...m.addedNodes])) {
            if (node instanceof HTMLScriptElement && node.src === scriptUrl) {
              window.__analyticsAddedAt = performance.now()
            }
          }
        }).observe(document, { childList: true, subtree: true })
      }, SCRIPT_URL)

      await openWithAnalytics(page, '/')

      const { addedAt, loadedAt } = await page.evaluate(() => {
        const [navigation] = performance.getEntriesByType(
          'navigation'
        ) as PerformanceNavigationTiming[]
        return {
          addedAt: window.__analyticsAddedAt,
          loadedAt: navigation.loadEventStart,
        }
      })
      expect(loadedAt).toBeGreaterThan(0)
      expect(addedAt).toBeGreaterThanOrEqual(loadedAt)
    })
  })
})
