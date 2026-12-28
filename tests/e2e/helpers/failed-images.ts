// ABOUTME: Opens a project page in the phone layout with every image request failing
// The error message with its Retry button only exists in the phone layout of a project page

import { expect, Locator, Page } from '@playwright/test'

const OPTIMIZED_IMAGES = /\/_next\/image/
const CDN_IMAGES = /cdn\.sanity\.io\/images/

/**
 * Needs a phone project such as Mobile Chrome: the project page picks its
 * layout by device, not only by the width of the window.
 * Returns the first image block, showing its error message.
 */
export async function openProjectWithFailedImages(
  page: Page
): Promise<Locator> {
  await page.goto('/')
  const href = await page
    .locator('[data-testid="mobile-gallery"] a[href^="/project/"]')
    .first()
    .getAttribute('href')

  await page.route(OPTIMIZED_IMAGES, (route) => route.abort())
  await page.route(CDN_IMAGES, (route) => route.abort())
  await page.goto(href!)

  const imageBlock = page.locator('.mobile-image-block').first()
  await expect(imageBlock.locator('.mobile-image-error')).toContainText(
    'Failed to load image'
  )
  return imageBlock
}

/**
 * Lets image requests through again. The CDN refuses cross-origin requests from
 * any address but https://idaromme.dk (Issue #609), so this asks for the image
 * without an origin and adds the header the CDN sends to that address.
 */
export async function restoreImages(page: Page): Promise<void> {
  await page.unroute(OPTIMIZED_IMAGES)
  await page.unroute(CDN_IMAGES)
  await page.route(CDN_IMAGES, async (route) => {
    const headers = route.request().headers()
    delete headers.origin
    const response = await route.fetch({ headers })
    await route.fulfill({
      response,
      headers: { ...response.headers(), 'access-control-allow-origin': '*' },
    })
  })
}
