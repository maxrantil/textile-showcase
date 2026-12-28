// ABOUTME: Global E2E test setup utilities for Playwright tests
// Provides standardized page setup with mocked external dependencies

import { Page } from '@playwright/test'
import { mockAnalyticsRequests } from './analytics-mock'

/**
 * Standard test setup applied to all E2E tests
 * Mocks external dependencies for test isolation and reliability
 *
 * Benefits:
 * - Eliminates external network dependencies (faster, more reliable)
 * - Prevents Safari/WebKit TLS handshake issues on Ubuntu CI (Issue #209)
 * - Makes tests deterministic (no flaky network failures)
 * - Reduces CI execution time
 *
 * @param page - Playwright Page object
 */
export async function setupTestPage(page: Page): Promise<void> {
  // Mock analytics to prevent external network dependencies
  // This solves Safari/WebKit TLS handshake failures on Ubuntu GitHub Actions
  await mockAnalyticsRequests(page)

  await keepLocalhostOnHttp(page)

  // Future: Add other global mocks here (external fonts, third-party APIs, etc.)
}

/**
 * WebKit applies the CSP directive upgrade-insecure-requests to localhost too
 * (Chromium and Firefox do not), so every stylesheet and script would be asked
 * for over https and fail. Leaves the directive out of pages from localhost;
 * pages from any other host are untouched (Issue #608).
 */
async function keepLocalhostOnHttp(page: Page): Promise<void> {
  if (page.context().browser()?.browserType().name() !== 'webkit') return

  await page.route(/^http:\/\/localhost[:/]/, async (route) => {
    if (route.request().resourceType() !== 'document') return route.fallback()

    const response = await route.fetch()
    const headers = response.headers()
    const csp = headers['content-security-policy']
    if (csp) {
      headers['content-security-policy'] = csp.replace(
        /;?\s*upgrade-insecure-requests/,
        ''
      )
    }
    await route.fulfill({ response, headers })
  })
}
