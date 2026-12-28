// ABOUTME: E2E tests to verify bundle optimization in real browser environment
// Needs a production build (E2E_BASE_URL); see the analytics-resilience job in e2e-tests.yml
import { test, expect, Page, Response } from '@playwright/test'
import { setupTestPage } from './helpers/test-setup'

// Texts that survive minification, from code only the Studio may load. Chunk
// file names are hashed, so they do not tell what is inside
const STUDIO_ONLY = [
  'data-styled-version', // styled-components, the Studio's interface
  'apicdn.sanity.io', // the Sanity client; public pages get their data from the server
]

const PUBLIC_ROUTES = ['/', '/about', '/contact', 'project page']

// Uncompressed. The largest public page is at about 525 KB; the compressed
// size has its own budget in scripts/route-js-budget.mjs
const MAX_SCRIPT_BYTES = 1024 * 1024

/**
 * Opens a page and returns the source of every script it loads
 */
async function loadScripts(page: Page, path: string): Promise<string[]> {
  const responses: Response[] = []
  page.on('response', (response) => {
    if (response.request().resourceType() === 'script' && response.ok()) {
      responses.push(response)
    }
  })

  const document = await page.goto(path)
  expect(document!.ok()).toBe(true)
  await page.waitForLoadState('networkidle')

  return Promise.all(responses.map((response) => response.text()))
}

test.describe('Bundle Optimization E2E', () => {
  test.skip(
    !process.env.E2E_BASE_URL,
    'Needs a production build - set E2E_BASE_URL; the dev server serves other bundles'
  )

  test.beforeEach(async ({ page }) => {
    await setupTestPage(page)
  })

  for (const route of PUBLIC_ROUTES) {
    test(`${route} loads no Studio code and stays small`, async ({ page }) => {
      let path: string = route
      if (route === 'project page') {
        await page.goto('/')
        const link = page.locator('a[href^="/project/"]').first()
        path = (await link.getAttribute('href'))!
        // Leave the home page, so that only the project page's scripts count
        await page.goto('about:blank')
      }

      const scripts = await loadScripts(page, path)
      expect(scripts.length).toBeGreaterThan(0)

      for (const text of STUDIO_ONLY) {
        expect(scripts.filter((source) => source.includes(text))).toHaveLength(
          0
        )
      }

      const totalBytes = scripts.reduce(
        (sum, source) => sum + Buffer.byteLength(source),
        0
      )
      expect(totalBytes).toBeLessThan(MAX_SCRIPT_BYTES)
    })
  }

  // Also proves that the texts above still identify Studio code
  test('/studio loads the Studio code', async ({ page }) => {
    const scripts = await loadScripts(page, '/studio')

    for (const text of STUDIO_ONLY) {
      expect(
        scripts.filter((source) => source.includes(text)).length
      ).toBeGreaterThan(0)
    }
  })
})
