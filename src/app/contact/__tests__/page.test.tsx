// ABOUTME: Tests for the contact page - direct contact details come before the form

import React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ContactPage from '../page'

jest.mock('@/components/adaptive/Forms', () => ({
  __esModule: true,
  default: ({
    onSuccess,
    onError,
  }: {
    onSuccess?: () => void
    onError?: (error: string) => void
  }) => (
    <form data-testid="contact-form">
      <input id="field-name" aria-label="Name" />
      <button type="button" onClick={() => onSuccess?.()}>
        mock send ok
      </button>
      <button type="button" onClick={() => onError?.('Failed to send message')}>
        mock send fails
      </button>
    </form>
  ),
}))

jest.mock('@/components/shared/EmailReveal/EmailRevealButton', () => ({
  EmailRevealButton: () => (
    <button data-testid="email-reveal">Show email</button>
  ),
}))

jest.mock('@/components/KeyboardScrollHandler', () => ({
  __esModule: true,
  default: () => null,
}))

describe('ContactPage', () => {
  it('should_render_email_reveal_and_instagram_before_the_form', () => {
    render(<ContactPage />)

    const reveal = screen.getByTestId('email-reveal')
    const instagram = screen.getByRole('link', { name: /instagram/i })
    const form = screen.getByTestId('contact-form')

    expect(instagram).toHaveAttribute(
      'href',
      'https://www.instagram.com/idaromme'
    )
    expect(
      reveal.compareDocumentPosition(form) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
    expect(
      instagram.compareDocumentPosition(form) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
  })

  it('should_keep_a_single_page_heading', () => {
    render(<ContactPage />)

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Contact'
    )
  })

  // Issue #482: the form is where personal data is collected
  it('links to the privacy notice next to the form', () => {
    render(<ContactPage />)

    const link = screen.getByRole('link', { name: /privacy/i })
    expect(link).toHaveAttribute('href', '/privacy')
    expect(link).toHaveClass('nordic-link-inline')
    expect(
      screen.getByTestId('contact-form').compareDocumentPosition(link) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
  })

  // Issue #549: the form is replaced on success, so focus would drop to <body>
  // and nothing would be announced
  describe('submission results', () => {
    beforeEach(() => {
      jest.spyOn(console, 'log').mockImplementation(() => {})
      jest.spyOn(console, 'error').mockImplementation(() => {})
    })

    afterEach(() => {
      jest.restoreAllMocks()
    })

    it('moves focus to the thank-you heading after a successful send', async () => {
      const user = userEvent.setup()
      render(<ContactPage />)

      await user.click(screen.getByRole('button', { name: 'mock send ok' }))

      const heading = screen.getByRole('heading', { name: 'Thank You' })
      expect(heading).toHaveFocus()
      expect(heading).toHaveAttribute('tabindex', '-1')
    })

    it('returns focus to the name field after "Send Another Message"', async () => {
      const user = userEvent.setup()
      render(<ContactPage />)

      await user.click(screen.getByRole('button', { name: 'mock send ok' }))
      await user.click(
        screen.getByRole('button', { name: 'Send Another Message' })
      )

      expect(screen.getByRole('textbox', { name: 'Name' })).toHaveFocus()
    })

    it('announces a failed send as an alert', async () => {
      const user = userEvent.setup()
      render(<ContactPage />)

      expect(screen.queryByRole('alert')).not.toBeInTheDocument()

      await user.click(screen.getByRole('button', { name: 'mock send fails' }))

      expect(screen.getByRole('alert')).toHaveTextContent(
        'Something went wrong'
      )
    })
  })
})
