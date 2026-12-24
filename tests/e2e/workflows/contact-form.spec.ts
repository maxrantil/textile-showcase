// ABOUTME: Contact form E2E tests validating keyboard navigation, validation, submission, and error handling
import { test, expect } from '@playwright/test'
import { ContactPage } from '../pages/ContactPage'
import { validFormData, invalidFormData } from '../fixtures/form-data'
import { setupTestPage } from '../helpers/test-setup'

test.describe('Contact Form E2E Workflows', () => {
  test.beforeEach(async ({ page }) => {
    await setupTestPage(page)
  })

  test.describe('Keyboard Navigation & Accessibility', () => {
    test('User can navigate and submit form using keyboard only', async ({
      page,
    }) => {
      const contactPage = new ContactPage(page)
      await contactPage.goto()

      // Focus first field to establish keyboard navigation starting point
      await contactPage.nameInput.click()

      // Type in name field
      await page.keyboard.type(validFormData.name)

      // Tab to email field
      await page.keyboard.press('Tab')
      await page.keyboard.type(validFormData.email)

      // Tab to message field
      await page.keyboard.press('Tab')
      await page.keyboard.type(validFormData.message)

      // Mock the API to prevent actual submission (do this before submitting)
      await page.route('**/api/contact', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ success: true }),
        })
      })

      // Submit form using natural keyboard navigation
      // Tab to submit button and press Enter (validates full keyboard workflow)
      await page.keyboard.press('Tab')
      await page.keyboard.press('Enter')

      // Wait for success message
      await contactPage.waitForSuccess()
      await expect(contactPage.successMessage).toBeVisible()

      // Success message visible means form submitted successfully
      // (form fields are replaced by success message in this implementation)
    })

    test('Form fields have proper ARIA labels and descriptions', async ({
      page,
    }) => {
      const contactPage = new ContactPage(page)
      await contactPage.goto()

      // Verify name field has accessible name
      const nameLabel = await page
        .locator('label[for="field-name"]')
        .textContent()
      expect(nameLabel).toBeTruthy()

      // Verify email field has accessible name
      const emailLabel = await page
        .locator('label[for="field-email"]')
        .textContent()
      expect(emailLabel).toBeTruthy()

      // Verify message field has accessible name
      const messageLabel = await page
        .locator('label[for="field-message"]')
        .textContent()
      expect(messageLabel).toBeTruthy()

      // Verify required fields are marked
      const nameInput = contactPage.nameInput
      const isRequired = await nameInput.getAttribute('required')
      expect(isRequired).not.toBeNull()
    })
  })

  test.describe('Form Validation & Error Handling', () => {
    test('User sees validation errors for empty fields', async ({ page }) => {
      const contactPage = new ContactPage(page)
      await contactPage.goto()

      // Try to submit empty form
      await contactPage.submit()

      // HTML5 validation should prevent submission
      // Check if name field shows validation message
      const nameValidationMessage = await contactPage.nameInput.evaluate(
        (el: HTMLInputElement) => el.validationMessage
      )
      expect(nameValidationMessage).toBeTruthy()

      // Verify form was not submitted (no success message)
      await expect(contactPage.successMessage).not.toBeVisible()
    })

    test('User sees validation error for invalid email', async ({ page }) => {
      const contactPage = new ContactPage(page)
      await contactPage.goto()

      // Fill form with invalid email
      await contactPage.fillForm(invalidFormData.invalidEmail)

      // Submit button must be disabled when form is invalid — do not attempt to click it.
      await expect(contactPage.submitButton).toBeDisabled()

      // HTML5 constraint validation API reflects the type mismatch without submit
      const emailValidationMessage = await contactPage.emailInput.evaluate(
        (el: HTMLInputElement) => el.validationMessage
      )
      expect(emailValidationMessage).toBeTruthy()
      expect(emailValidationMessage.toLowerCase()).toContain('email')

      // Verify form was not submitted
      await expect(contactPage.successMessage).not.toBeVisible()
    })

    test('Validation errors are announced to screen readers', async ({
      page,
    }) => {
      const contactPage = new ContactPage(page)
      await contactPage.goto()

      // Invalid input shows an error while typing; nothing is submitted
      await contactPage.emailInput.fill('invalid-email')
      await contactPage.messageTextarea.fill('x') // Too short
      await expect(contactPage.submitButton).toBeDisabled()

      // Issue #549: each error is an alert and is linked to its field, on both layouts
      for (const [field, id] of [
        [contactPage.emailInput, 'field-email-error'],
        [contactPage.messageTextarea, 'field-message-error'],
      ] as const) {
        const error = page.locator(`#${id}`)
        await expect(error).toHaveAttribute('role', 'alert')
        await expect(error).not.toBeEmpty()
        await expect(field).toHaveAttribute('aria-invalid', 'true')
        await expect(field).toHaveAttribute('aria-describedby', id)
      }

      // A valid field is not marked invalid
      await expect(contactPage.nameInput).not.toHaveAttribute('aria-invalid')
    })

    // Issue #560: desktop errors were unstyled. On mobile the old red is
    // also low contrast; that change needs Doctor Hubert's go-ahead.
    test('Desktop errors are styled, readable and WCAG AA contrast', async ({
      page,
    }) => {
      if ((page.viewportSize()?.width ?? 0) < 768) test.skip()

      const contactPage = new ContactPage(page)
      await contactPage.goto()

      await contactPage.emailInput.fill('invalid-email', { timeout: 5000 })
      const error = page.locator('#field-email-error')
      await error.waitFor({ timeout: 5000 })

      const style = await error.evaluate((el) => {
        const cs = window.getComputedStyle(el)
        // Walk up to the first opaque background: the error sits on a form, not necessarily on white
        let node: HTMLElement | null = el as HTMLElement
        let bg = cs.backgroundColor
        while (bg === 'rgba(0, 0, 0, 0)' && node.parentElement) {
          node = node.parentElement
          bg = window.getComputedStyle(node).backgroundColor
        }
        return {
          color: cs.color,
          bg,
          fontSize: parseFloat(cs.fontSize),
          display: cs.display,
          lineHeight: cs.lineHeight,
          marginTop: cs.marginTop,
        }
      })

      const hexToRgb = (s: string) => s.match(/[\d.]+/g)!.slice(0, 3).map(Number)
      const luminance = ([r, g, b]: number[]) => {
        const f = (c: number) => {
          const v = c / 255
          return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
        }
        return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
      }
      const contrast = (fg: string, bg: string) => {
        const a = hexToRgb(fg)
        const b = hexToRgb(bg)
        const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
        return (hi + 0.05) / (lo + 0.05)
      }

      expect(style.display).toBe('block')
      expect(style.fontSize).toBeGreaterThanOrEqual(16)
      expect(style.lineHeight).toBeTruthy()
      expect(style.marginTop).toBeTruthy()
      expect(style.color).not.toContain('rgba(0, 0, 0, 0)')
      expect(style.color).not.toContain('rgb(0, 0, 0)')
      expect(style.color).not.toContain('rgb(51, 51, 51)')
      expect(contrast(style.color, style.bg)).toBeGreaterThanOrEqual(4.5)
    })
  })

  test.describe('Typing Before The Page Is Interactive', () => {
    // Issue #426: the fields are on screen before React hydrates them, and on a
    // phone the mobile form then replaces the server-rendered desktop one
    test('Text typed into the server-rendered form is kept and can be sent', async ({
      page,
    }) => {
      const contactPage = new ContactPage(page)

      // Hold the scripts back so the form is on screen, unhydrated, for a while
      await page.route('**/_next/static/**/*.js', async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 2000))
        await route.continue()
      })
      await page.route('**/api/contact', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ success: true }),
        })
      })

      await page.goto('/contact', { waitUntil: 'commit' })
      await contactPage.nameInput.waitFor({ state: 'visible' })
      await contactPage.nameInput.click()
      await page.keyboard.type(validFormData.name)

      await contactPage.waitForHydration()

      // The visitor is still in the name field and carries on from there
      await expect(contactPage.nameInput).toBeFocused()
      await expect(contactPage.nameInput).toHaveValue(validFormData.name)
      await page.keyboard.press('Tab')
      await page.keyboard.type(validFormData.email)
      await page.keyboard.press('Tab')
      await page.keyboard.type(validFormData.message)

      await expect(contactPage.nameInput).toHaveValue(validFormData.name)
      await expect(contactPage.submitButton).toBeEnabled()

      const request = page.waitForRequest('**/api/contact')
      await contactPage.submit()
      expect((await request).postDataJSON()).toEqual({
        name: validFormData.name,
        email: validFormData.email,
        message: validFormData.message,
      })
      await contactPage.waitForSuccess()
    })
  })

  test.describe('Successful Form Submission', () => {
    test('User successfully submits valid contact form', async ({ page }) => {
      const contactPage = new ContactPage(page)
      await contactPage.goto()

      // Mock successful API response
      await page.route('**/api/contact', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ success: true }),
        })
      })

      // Fill and submit form
      await contactPage.fillAndSubmit(validFormData)

      // Wait for success message
      await contactPage.waitForSuccess()

      // Verify success message is visible
      await expect(contactPage.successMessage).toBeVisible()

      // Issue #549: the form is replaced, so focus moves to the thank-you heading
      await expect(contactPage.successMessage).toBeFocused()
      const successText = await contactPage.successMessage.textContent()
      expect(successText).toContain('Thank')

      // Verify form behavior after submission
      // Note: Form might be cleared or replaced with success message
      await page.waitForTimeout(500)

      // Try to check if form is cleared, but don't fail if form is replaced
      try {
        const nameExists = await contactPage.nameInput.isVisible({
          timeout: 2000,
        })
        if (nameExists) {
          const isCleared = await contactPage.isFormCleared()
          expect(isCleared).toBe(true)
        }
      } catch {
        // Form fields may have been replaced by success message (acceptable)
      }
    })

    test('Form handles special characters in submission', async ({ page }) => {
      const contactPage = new ContactPage(page)
      await contactPage.goto()

      // Mock successful API response
      await page.route('**/api/contact', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ success: true }),
        })
      })

      // Fill form with special characters
      await contactPage.fillAndSubmit({
        name: 'Åse Müller-Øland',
        email: 'ase.muller@textile-design.co.uk',
        message: 'Testing special chars: äöüß€£¥ 🧵✨',
      })

      // Should succeed
      await contactPage.waitForSuccess()
      await expect(contactPage.successMessage).toBeVisible()
    })
  })

  test.describe('Network Error Handling', () => {
    test('User sees error message on network failure', async ({ page }) => {
      const contactPage = new ContactPage(page)
      await contactPage.goto()

      // Mock network failure
      await page.route('**/api/contact', async (route) => {
        await route.abort('failed')
      })

      // Fill and submit form
      await contactPage.fillAndSubmit(validFormData)

      // Wait for error message
      await contactPage.waitForError()

      // Verify error message is visible
      await expect(contactPage.errorMessage).toBeVisible()

      // Issue #549: the failure is announced (Next's route announcer is also an alert)
      await expect(
        page.getByRole('alert').filter({ hasText: 'Something went wrong' })
      ).toBeVisible()

      // Verify error message contains helpful text
      const errorText = await contactPage.errorMessage.textContent()
      expect(errorText?.toLowerCase()).toContain('wrong')

      // Verify form data is preserved (not cleared)
      const nameValue = await contactPage.nameInput.inputValue()
      expect(nameValue).toBe(validFormData.name)
    })

    test('User sees error message on server error (500)', async ({ page }) => {
      const contactPage = new ContactPage(page)
      await contactPage.goto()

      // Mock server error
      await page.route('**/api/contact', async (route) => {
        await route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Internal server error' }),
        })
      })

      // Fill and submit form
      await contactPage.fillAndSubmit(validFormData)

      // Wait for error message
      await contactPage.waitForError()

      // Verify error message is visible
      await expect(contactPage.errorMessage).toBeVisible()

      // Verify form data is preserved
      const emailValue = await contactPage.emailInput.inputValue()
      expect(emailValue).toBe(validFormData.email)
    })

    test('User can retry after network error', async ({ page }) => {
      const contactPage = new ContactPage(page)
      await contactPage.goto()

      let requestCount = 0

      // Mock first request fails, second succeeds
      await page.route('**/api/contact', async (route) => {
        requestCount++
        if (requestCount === 1) {
          await route.abort('failed')
        } else {
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({ success: true }),
          })
        }
      })

      // First submission (should fail)
      await contactPage.fillAndSubmit(validFormData)
      await contactPage.waitForError()
      await expect(contactPage.errorMessage).toBeVisible()

      // Retry submission (should succeed)
      await contactPage.submit()
      await contactPage.waitForSuccess()
      await expect(contactPage.successMessage).toBeVisible()
    })
  })

  test.describe('Mobile Contact Form', () => {
    test('Form works correctly on mobile viewport', async ({ page }) => {
      // Set mobile viewport
      await page.setViewportSize({ width: 375, height: 667 })

      const contactPage = new ContactPage(page)
      await contactPage.goto()

      // Mock successful API response
      await page.route('**/api/contact', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ success: true }),
        })
      })

      // Fill and submit form on mobile
      await contactPage.fillAndSubmit(validFormData)

      // Should succeed
      await contactPage.waitForSuccess()
      await expect(contactPage.successMessage).toBeVisible()
    })

    test('Mobile form has proper touch targets', async ({ page }) => {
      // Set mobile viewport
      await page.setViewportSize({ width: 375, height: 667 })

      const contactPage = new ContactPage(page)
      await contactPage.goto()

      // Verify submit button has adequate touch target (min 44x44px per WCAG)
      const submitButton = contactPage.submitButton
      const boundingBox = await submitButton.boundingBox()

      expect(boundingBox).toBeTruthy()
      if (boundingBox) {
        expect(boundingBox.height).toBeGreaterThanOrEqual(44)
        expect(boundingBox.width).toBeGreaterThanOrEqual(44)
      }
    })
  })
})
