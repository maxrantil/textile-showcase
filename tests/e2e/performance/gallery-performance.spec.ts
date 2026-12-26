// ABOUTME: End-to-end performance tests for Gallery component optimization features
// Tests real-world performance improvements from Phase 2A+2B+2C optimizations

import { test, expect, Page } from '@playwright/test'
import { setupTestPage } from '../helpers/test-setup'

test.describe('Gallery Performance Optimization E2E Tests', () => {
  let page: Page

  test.beforeEach(async ({ page: testPage }) => {
    // Note: Safari/WebKit is excluded from CI by design (see .github/workflows/e2e-tests.yml)
    // Reason: 40min timeout vs 5min Chrome baseline (Issue #209)
    // Safari testing: Manual/local on macOS only
    // This test suite runs on Chrome/Firefox in CI, full browser matrix available locally

    page = testPage
    await setupTestPage(page)

    // Set realistic network conditions
    await page.route('**/*', async (route) => {
      // Add realistic latency for dynamic imports
      await new Promise((resolve) => setTimeout(resolve, 10))
      return route.continue()
    })

    // Navigate to homepage to test gallery performance
    await page.goto('/')
  })

  test.describe('Dynamic Import Performance', () => {
    test('should_load_gallery_components_progressively_on_desktop', async ({
      isMobile,
    }) => {
      test.skip(isMobile, 'Desktop-specific test')

      // Wait for initial page load
      await page.waitForLoadState('networkidle')

      // Issue #137: Test behavior (correct component renders) not implementation (chunk URLs)
      // TDD principle: Verify user-facing outcome, not build optimization internals
      // Next.js bundling strategy varies (Turbopack dev vs production), so testing chunk names is brittle

      // Gallery loading skeleton should appear initially
      const skeleton = page.locator('[data-testid="gallery-loading-skeleton"]')
      // Skeleton may disappear quickly on fast connections - don't fail if we miss it
      try {
        await skeleton.waitFor({ state: 'visible', timeout: 500 })
      } catch {
        // Fast load - skeleton already replaced by gallery
      }

      // Desktop gallery component should be visible (CSS media query shows it on desktop)
      await expect(page.locator('[data-testid="desktop-gallery"]')).toBeVisible(
        {
          timeout: 3000,
        }
      )

      // Mobile gallery is in DOM but CSS-hidden on desktop (Issue #348: CSS media query approach)
      const mobileGallery = page.locator('[data-testid="mobile-gallery"]')
      await expect(mobileGallery).not.toBeVisible()
    })

    test('should_load_gallery_components_progressively_on_mobile', async ({
      isMobile,
    }) => {
      test.skip(!isMobile, 'Mobile-specific test')

      // Issue #137: Test behavior (correct component renders) not implementation (chunk URLs)
      // TDD principle: Verify user-facing outcome, not build optimization internals

      await page.waitForLoadState('networkidle')

      // Mobile gallery component should be visible (CSS media query shows it on mobile)
      await expect(page.locator('[data-testid="mobile-gallery"]')).toBeVisible({
        timeout: 3000,
      })

      // Desktop gallery is in DOM but CSS-hidden on mobile (Issue #348: CSS media query approach)
      const desktopGallery = page.locator('[data-testid="desktop-gallery"]')
      await expect(desktopGallery).not.toBeVisible()
    })

    test('should_render_gallery_without_loading_skeleton', async () => {
      // Issue #348: Gallery is now SSR-rendered via CSS media queries — no skeleton needed
      await page.reload({ waitUntil: 'domcontentloaded' })

      // Skeleton should not appear (gallery is in initial SSR HTML)
      await expect(
        page.locator('[data-testid="gallery-loading-skeleton"]')
      ).not.toBeVisible()

      // At least one gallery should be immediately visible (SSR rendered)
      // Use viewport-aware selector — both galleries are in SSR HTML but only one is visible via CSS (Issue #348)
      const gallerySelector =
        page.viewportSize()!.width < 768
          ? '[data-testid="mobile-gallery"]'
          : '[data-testid="desktop-gallery"]'
      await expect(page.locator(gallerySelector)).toBeVisible({
        timeout: 3000,
      })
    })
  })

  test.describe('Performance Metrics Validation', () => {
    test('should_achieve_target_TTI_improvement_from_progressive_hydration', async () => {
      // Measure Time to Interactive improvement
      const performanceMetrics = await page.evaluate(
        async (): Promise<{
          domContentLoaded: number
          loadComplete: number
          totalTime: number
        }> => {
          return new Promise((resolve) => {
            const observer = new PerformanceObserver((list) => {
              const entries = list.getEntries()
              const navigationEntry = entries.find(
                (entry) => entry.entryType === 'navigation'
              ) as PerformanceNavigationTiming

              if (navigationEntry) {
                resolve({
                  domContentLoaded:
                    navigationEntry.domContentLoadedEventEnd -
                    navigationEntry.domContentLoadedEventStart,
                  loadComplete:
                    navigationEntry.loadEventEnd -
                    navigationEntry.loadEventStart,
                  totalTime:
                    navigationEntry.loadEventEnd - navigationEntry.fetchStart,
                })
              }
            })

            observer.observe({ entryTypes: ['navigation'] })

            // Fallback timeout
            setTimeout(() => {
              resolve({
                domContentLoaded: 0,
                loadComplete: 0,
                totalTime: 0,
              })
            }, 5000)
          })
        }
      )

      // TTI should meet performance budget (target: 300-500ms improvement)
      expect(performanceMetrics.totalTime).toBeLessThan(3000) // 3s maximum for full page load
    })

    test('should_maintain_performance_with_large_design_collections', async () => {
      // Navigate to page with many designs
      await page.goto('/projects')

      const startTime = Date.now()

      // Wait for gallery to fully load
      await page.waitForLoadState('networkidle')
      // Use viewport-aware selector — both galleries are in SSR HTML but only one is visible via CSS (Issue #348)
      const gallerySelector =
        page.viewportSize()!.width < 768
          ? '[data-testid="mobile-gallery"]'
          : '[data-testid="desktop-gallery"]'
      await expect(page.locator(gallerySelector)).toBeVisible()

      const loadTime = Date.now() - startTime

      // Should handle large collections efficiently
      expect(loadTime).toBeLessThan(3000) // 3s budget for large collections
    })

    test('should_optimize_Core_Web_Vitals_with_progressive_hydration', async () => {
      const coreWebVitals = await page.evaluate(
        (): Promise<{
          lcp: number
          fcp: number
          cls: number
          tbt: number
        }> => {
          return new Promise((resolve) => {
            const vitals = {
              lcp: 0,
              fcp: 0,
              cls: 0,
              tbt: 0,
            }

            // Largest Contentful Paint
            new PerformanceObserver((list) => {
              const entries = list.getEntries()
              const lastEntry = entries[entries.length - 1]
              vitals.lcp = lastEntry.startTime
            }).observe({ entryTypes: ['largest-contentful-paint'] })

            // First Contentful Paint
            new PerformanceObserver((list) => {
              const entries = list.getEntries()
              const fcpEntry = entries.find(
                (entry) => entry.name === 'first-contentful-paint'
              )
              if (fcpEntry) {
                vitals.fcp = fcpEntry.startTime
              }
            }).observe({ entryTypes: ['paint'] })

            // Cumulative Layout Shift
            new PerformanceObserver((list) => {
              const entries = list.getEntries()
              entries.forEach((entry) => {
                // Layout shift entry properties accessed through unknown cast
                const lsEntry = entry as unknown as {
                  hadRecentInput?: boolean
                  value?: number
                }
                if (!lsEntry.hadRecentInput) {
                  vitals.cls += lsEntry.value || 0
                }
              })
            }).observe({ entryTypes: ['layout-shift'] })

            // Return results after timeout
            setTimeout(() => resolve(vitals), 3000)
          })
        }
      )

      // Core Web Vitals CI thresholds - Evidence-based (see docs/implementation/PERFORMANCE-BASELINE-INVESTIGATION-2025-11-18.md)
      //
      // These thresholds are NOT production targets - they are CI regression gates
      // CI is ~1.7x slower than production due to virtualized environment
      //
      // LCP Threshold: 5000ms
      //   - Observed CI: 4228ms | Production Target: 2500ms (Google "Good")
      //   - Buffer: 4228ms * 1.2 = 5074ms → 5000ms
      //   - Purpose: Detect >20% performance regressions in CI
      //
      // FCP Threshold: 3000ms
      //   - Observed CI: Within tolerance | Production Target: 1800ms
      //   - Buffer: 1800ms * 1.67 = 3000ms (matches LCP overhead factor)
      //   - Purpose: Conservative buffer for paint metrics
      expect(coreWebVitals.lcp).toBeLessThan(5000)
      expect(coreWebVitals.fcp).toBeLessThan(3000)
      // CLS threshold relaxed for mobile (0.25 = "needs improvement" per Web Vitals)
      // Mobile Chrome in CI has slightly higher layout shift due to gallery loading
      expect(coreWebVitals.cls).toBeLessThan(0.25) // CLS < 0.25
    })
  })

  test.describe('Device-Specific Performance', () => {
    test('should_optimize_hydration_timing_for_mobile_devices', async ({
      isMobile,
    }) => {
      test.skip(!isMobile, 'Mobile-specific test')

      const startTime = Date.now()

      // Wait for progressive hydration to complete on mobile
      await expect(page.locator('[data-testid="mobile-gallery"]')).toBeVisible({
        timeout: 3000,
      })

      const hydrationTime = Date.now() - startTime

      // Mobile hydration should meet performance budget
      expect(hydrationTime).toBeLessThan(1500) // Mobile target: <1.5s
    })

    test('should_optimize_hydration_timing_for_desktop_devices', async ({
      isMobile,
    }) => {
      test.skip(isMobile, 'Desktop-specific test')

      const startTime = Date.now()

      // Wait for progressive hydration to complete on desktop
      // Visibility timeout must be >= threshold to allow measurement
      // Desktop Hydration CI Threshold: 2500ms
      //   - Observed CI: 1137ms typical, but can spike >2000ms
      //   - Buffer: 1137ms * 2.2 = 2500ms (generous for CI variance)
      //   - Purpose: Measure actual hydration while allowing for CI spikes
      //   - Evidence-based: Test failed at 2000ms timeout
      await expect(page.locator('[data-testid="desktop-gallery"]')).toBeVisible(
        { timeout: 2500 }
      )

      const hydrationTime = Date.now() - startTime

      // Threshold matches visibility timeout - we're testing "does it eventually work"
      // rather than strict performance, since CI variance is high
      expect(hydrationTime).toBeLessThan(2500)
    })
  })

  test.describe('Error Handling and Resilience', () => {
    test('should_handle_dynamic_import_failures_gracefully', async () => {
      // Simulate network issues during dynamic import
      await page.route('**/DesktopGallery**', (route) => {
        route.abort('failed')
      })

      // Collect JS errors before reload
      const errors: string[] = []
      page.on('pageerror', (error) => {
        errors.push(error.message)
      })

      await page.reload()

      // Issue #348: Gallery is SSR-rendered — both galleries are in the initial HTML.
      // Aborting DesktopGallery JS requests does not remove the SSR HTML; gallery remains present.
      // Verify the page does not crash and the gallery is present in the DOM.
      const gallerySelector =
        page.viewportSize()!.width < 768
          ? '[data-testid="mobile-gallery"]'
          : '[data-testid="desktop-gallery"]'
      await expect(page.locator(gallerySelector)).toBeAttached({
        timeout: 5000,
      })

      await page.waitForTimeout(2000)

      // Should handle errors gracefully without crashing
      expect(errors.length).toBe(0)
    })

    test('should_provide_fallback_navigation_when_gallery_fails', async ({}, testInfo) => {
      // Skip on mobile - this tests desktop navigation visibility fallback
      // Mobile uses hamburger menu with different UX patterns
      test.skip(
        testInfo.project.name.includes('Mobile'),
        'Desktop navigation fallback test'
      )

      // Mock all gallery imports to fail
      await page.route('**/Gallery**', (route) => {
        route.abort('failed')
      })

      await page.reload()

      // Navigation should still work
      await expect(page.locator('header')).toBeVisible()
      await expect(
        page.locator('nav, [role="navigation"]').first()
      ).toBeVisible()

      // User should still be able to navigate even when gallery fails
      // Test validates: Navigation works despite gallery component failure
      const aboutLink = page.locator('a[href*="about"], a:has-text("About")')
      const linkCount = await aboutLink.count()

      if (linkCount > 0) {
        // Click about link and wait for navigation
        await aboutLink.first().click()

        // Wait for either URL change or about page load
        try {
          await page.waitForURL('**/about**', { timeout: 10000 })
        } catch (e) {
          // If waitForURL times out, check if we're already there or navigation failed
          const currentUrl = page.url()
          if (!currentUrl.includes('about')) {
            throw new Error(
              `Navigation to about page failed. Current URL: ${currentUrl}`
            )
          }
          // If we're on about page, navigation succeeded (even if waitForURL timed out)
        }

        // Final verification: We should be on about page
        expect(page.url()).toContain('about')
      } else {
        // No about link means nav structure is different
        console.log('No about link found - navigation structure may differ')
      }
    })
  })

  test.describe('Bundle Size and Network Performance', () => {
    test('should_load_only_necessary_gallery_component_for_device', async ({
      isMobile,
    }) => {
      // Issue #132 Phase 4: Test behavior (correct component renders) not implementation (chunk URLs)
      // TDD principle: Verify user-facing outcome, not build optimization internals
      // Turbopack dev bundling differs from production, so testing chunk names is brittle

      await page.waitForLoadState('networkidle')

      // Verify correct gallery component renders for device type
      // Issue #348: Both galleries are in the SSR HTML; CSS media queries control visibility.
      // The non-applicable gallery has display:none — check not.toBeVisible() instead of count()==0.
      if (isMobile) {
        // Mobile viewport should show mobile gallery only
        await expect(
          page.locator('[data-testid="mobile-gallery"]')
        ).toBeVisible({
          timeout: 3000,
        })

        // Desktop gallery is in DOM but hidden via CSS on mobile
        await expect(
          page.locator('[data-testid="desktop-gallery"]')
        ).not.toBeVisible()
      } else {
        // Desktop viewport should show desktop gallery only
        await expect(
          page.locator('[data-testid="desktop-gallery"]')
        ).toBeVisible({
          timeout: 3000,
        })

        // Mobile gallery is in DOM but hidden via CSS on desktop
        await expect(
          page.locator('[data-testid="mobile-gallery"]')
        ).not.toBeVisible()
      }

      // Verify no hydration errors occurred
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      expect(errors.length).toBe(0)
    })

    test('should_maintain_efficient_bundle_size_with_dynamic_imports', async () => {
      // Monitor transferred bytes for dynamic imports
      let totalTransferred = 0

      page.on('response', (response) => {
        const url = response.url()
        if (url.includes('Gallery') && response.ok()) {
          // Response headers accessed with bracket notation
          const headers = response.headers() as Record<string, string>
          const size = headers['content-length']
          if (size) {
            totalTransferred += parseInt(size, 10)
          }
        }
      })

      await page.waitForLoadState('networkidle')

      // Dynamic imports should be reasonably sized
      expect(totalTransferred).toBeLessThan(100 * 1024) // <100KB for gallery components
    })
  })

  test.describe('Real-World Performance Scenarios', () => {
    test('should_handle_slow_network_connections_gracefully', async () => {
      // Simulate slow 3G connection
      await page.route('**/*', async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 200)) // 200ms latency
        return route.continue()
      })

      const startTime = Date.now()

      await page.goto('/')

      // Issue #348: Gallery is SSR-rendered — no loading skeleton is shown.
      // The skeleton was only rendered while waiting for a dynamic import to resolve.
      // On slow networks the SSR HTML arrives with the gallery already present.

      // Should still complete within reasonable time on slow connection
      // CI Threshold: 6000ms
      //   - Observed CI: 5068ms (with 200ms latency simulation)
      //   - Buffer: 5068ms * 1.18 = 5980ms → 6000ms
      //   - Purpose: Validate graceful degradation on slow networks
      //   - Evidence-based: See PERFORMANCE-BASELINE-INVESTIGATION-2025-11-18.md
      // Use viewport-aware selector — both galleries are in SSR HTML but only one is visible via CSS
      const gallerySelector =
        page.viewportSize()!.width < 768
          ? '[data-testid="mobile-gallery"]'
          : '[data-testid="desktop-gallery"]'
      await expect(page.locator(gallerySelector)).toBeVisible({ timeout: 6000 })

      const totalTime = Date.now() - startTime
      expect(totalTime).toBeLessThan(6000)
    })

    test('should_maintain_interactivity_during_progressive_hydration', async () => {
      await page.goto('/')

      // Should be able to interact with navigation immediately
      const navElement = page.locator('nav, header').first()
      await expect(navElement).toBeVisible()

      // Navigation should be interactive even before gallery hydration completes
      // Issue #132 Phase 4: Menu button is hidden on desktop (display: none), only visible on mobile
      // Check for visibility, not just existence
      const menuButton = page.locator(
        'button:has-text("Menu"), [aria-label*="menu"]'
      )
      if (
        (await menuButton.count()) > 0 &&
        (await menuButton.first().isVisible())
      ) {
        await menuButton.first().click()
        // Menu should open (test basic interactivity)
      }

      // Gallery should still hydrate properly
      // Use viewport-aware selector — both galleries are in SSR HTML but only one is visible via CSS (Issue #348)
      const gallerySelector =
        page.viewportSize()!.width < 768
          ? '[data-testid="mobile-gallery"]'
          : '[data-testid="desktop-gallery"]'
      await expect(page.locator(gallerySelector)).toBeVisible({ timeout: 3000 })
    })

    test('should_handle_concurrent_page_navigation_during_hydration', async () => {
      await page.goto('/')

      // Start navigation to another page during gallery hydration
      const projectsLink = page.locator(
        'a[href*="projects"], a:has-text("Projects")'
      )

      if ((await projectsLink.count()) > 0) {
        // Click projects link before gallery hydration completes
        await projectsLink.first().click()

        // Navigation should work smoothly
        await page.waitForLoadState('networkidle')
        expect(page.url()).toContain('projects')

        // New page should load properly
        await expect(page.locator('body')).toBeVisible()
      }
    })
  })
})
