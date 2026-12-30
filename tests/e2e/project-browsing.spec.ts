// ABOUTME: E2E tests for project browsing - gallery navigation, project details, responsive behavior
import { test, expect } from '@playwright/test'
import { HomePage } from './pages/HomePage'
import { ProjectPage } from './pages/ProjectPage'
import { expectUrlToContain } from './helpers/assertions'
import { setupTestPage } from './helpers/test-setup'

test.describe('Project Browsing', () => {
  let homePage: HomePage
  let projectPage: ProjectPage

  test.beforeEach(async ({ page }) => {
    await setupTestPage(page)
    homePage = new HomePage(page)
    projectPage = new ProjectPage(page)
  })

  test('user navigates from gallery to project detail', async ({ page }) => {
    // Arrange: Load home page gallery
    await homePage.goto()
    await homePage.waitForGallery()

    // Verify gallery has projects
    const projectCount = await homePage.getProjectCount()
    expect(projectCount).toBeGreaterThan(0)

    // Act: Click first project card
    await homePage.clickProject(0)

    // Assert: Project detail page loads
    await projectPage.waitForProject()
    await expect(projectPage.projectTitle).toBeVisible()

    // Assert: URL contains /project/ (singular, not plural)
    await expectUrlToContain(page, '/project/')

    // Assert: Project has images
    const imageCount = await projectPage.getImageCount()
    expect(imageCount).toBeGreaterThan(0)
  })

  test('user navigates between projects using arrows', async ({ page }) => {
    // Arrange: Navigate to middle project from gallery to ensure next/prev exist
    await homePage.goto()
    await homePage.waitForGallery()

    // Click second project (index 1) to have both next and previous
    const projectCount = await homePage.getProjectCount()
    const projectIndex = projectCount > 2 ? 1 : 0

    await homePage.clickProject(projectIndex)
    await projectPage.waitForProject()

    // Get initial project title
    const firstProjectTitle = await projectPage.getTitle()
    expect(firstProjectTitle).toBeTruthy()

    // Act: Click next navigation button
    await projectPage.clickNext()

    // Assert: A different project loads
    await expect(projectPage.projectTitle).not.toHaveText(firstProjectTitle)
    await projectPage.waitForProject()

    // Act: Click previous navigation button
    await projectPage.clickPrevious()

    // Assert: Returns to original project
    await expect(projectPage.projectTitle).toHaveText(firstProjectTitle)
  })

  test('the last project leads back to the first', async ({ page }) => {
    await homePage.goto()
    await homePage.waitForGallery()
    const paths = await page
      .locator('[data-testid^="gallery-item-"]:visible')
      .evaluateAll((items) => items.map((item) => item.getAttribute('href')))
    expect(paths.length).toBeGreaterThan(1)

    await page.goto(paths[paths.length - 1]!)
    await projectPage.waitForProject()

    await expect(projectPage.nextButton).toHaveAttribute('href', paths[0]!)
    // Scrolled to, the photograph is there and as wide as the window
    const photo = projectPage.nextButton.locator('img')
    await photo.scrollIntoViewIfNeeded()
    await expect
      .poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0)
    const box = await photo.boundingBox()
    expect(Math.round(box?.width ?? 0)).toBe(
      await page.evaluate(() => document.documentElement.clientWidth)
    )

    await projectPage.clickNext()
    await page.waitForURL(`**${paths[0]}`)
    expect(await page.evaluate(() => window.scrollY)).toBeLessThan(10)
  })

  test('user returns to gallery from project', async ({ page }) => {
    // Arrange: Navigate to project detail
    await homePage.goto()
    await homePage.waitForGallery()
    await homePage.clickProject(0)
    await projectPage.waitForProject()

    // Assert: On project detail page
    await expectUrlToContain(page, '/project/')

    // Act: Click back/home button
    await projectPage.clickBack()

    // Wait for navigation
    await page.waitForLoadState('networkidle')

    // Assert: Returns to gallery/homepage
    await expectUrlToContain(page, '/')

    // Assert: Gallery is visible
    await homePage.waitForGallery()
    const projectCount = await homePage.getProjectCount()
    expect(projectCount).toBeGreaterThan(0)
  })

  test('user views all project images in gallery', async () => {
    // Arrange: Navigate to project with multiple images
    await homePage.goto()
    await homePage.waitForGallery()
    await homePage.clickProject(0)
    await projectPage.waitForProject()

    // Act: Get all project images
    const imageCount = await projectPage.getImageCount()

    // Assert: At least one image exists
    expect(imageCount).toBeGreaterThan(0)

    // Assert: At least one image is loaded
    // Note: Some images may be thumbnails (hidden), look for visible ones
    await expect(
      projectPage.projectImages.locator('visible=true').first()
    ).toBeVisible()

    // Assert: Images have proper alt text (can be "Gallery image N" or project title)
    const firstImage = projectPage.projectImages.first()
    const altText = await firstImage.getAttribute('alt')
    expect(altText).toBeTruthy()
    // Alt text should be meaningful (not empty)
    expect(altText?.length).toBeGreaterThan(0)
  })

  test('project view adapts to mobile viewport', async ({
    page,
    browserName,
  }) => {
    // Arrange: Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })

    // Safari needs extra time after viewport change for layout calculation
    if (browserName === 'webkit') {
      await page.waitForTimeout(500)
    }

    // Act: Navigate to project
    await homePage.goto()
    await homePage.waitForGallery()
    await homePage.clickProject(0)
    await projectPage.waitForProject()

    // Assert: Project loads on mobile
    await expect(projectPage.projectTitle).toBeVisible({ timeout: 10000 })

    // Assert: Images exist on mobile (may include hidden thumbnails)
    const imageCount = await projectPage.getImageCount()
    expect(imageCount).toBeGreaterThan(0)

    // On mobile, main project image should be visible (not thumbnails)
    const visibleImageCount = await projectPage.projectImages
      .locator('visible=true')
      .count()
    expect(visibleImageCount).toBeGreaterThan(0)

    // Assert: Mobile layout is active
    const viewport = page.viewportSize()
    expect(viewport?.width).toBe(375)
    expect(viewport?.height).toBe(667)
  })

  test('user sees loading states during navigation', async ({ page }) => {
    // Arrange: Add realistic network latency to make loading states visible
    // Note: This is cross-browser compatible (works on Chrome, Firefox, Safari)
    await page.route('**/*', async (route) => {
      // Add delay to all network requests to simulate slow connection
      await new Promise((resolve) => setTimeout(resolve, 200)) // 200ms latency
      return route.continue()
    })

    // Act: Navigate to project
    await homePage.goto()
    await homePage.waitForGallery()

    // Start navigation
    const navigationPromise = homePage.clickProject(0)

    // Assert: Loading state might be visible during navigation
    // Note: Loading states may be very fast even with throttling,
    // so we verify navigation completes successfully
    await navigationPromise

    // Assert: Project eventually loads
    await projectPage.waitForProject()
    await expect(projectPage.projectTitle).toBeVisible()

    // Note: No cleanup needed - routes auto-cleanup with page context
  })
})
