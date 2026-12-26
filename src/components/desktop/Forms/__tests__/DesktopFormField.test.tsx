// ABOUTME: Tests that the desktop form field announces its error like the mobile one (Issue #549)

import React from 'react'
import { render, screen } from '@testing-library/react'
import { DesktopFormField } from '../DesktopFormField'

describe('DesktopFormField', () => {
  it('announces its error and links it to the input', () => {
    render(
      <DesktopFormField
        label="Email"
        type="email"
        error="Please enter a valid email"
      />
    )

    const field = screen.getByRole('textbox', { name: /email/i })
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Please enter a valid email'
    )
    expect(field).toHaveAttribute('aria-invalid', 'true')
    expect(field).toHaveAccessibleDescription('Please enter a valid email')
  })
})
