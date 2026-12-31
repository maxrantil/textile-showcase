// ABOUTME: Tests for the photograph on the About page: description, shape, focus point and the plain JPEG fallback

import { fireEvent, render, screen } from '@testing-library/react'
import { AboutPhoto } from '../AboutPhoto'

const photo = {
  asset: { _ref: 'image-abc-2000x3000-jpg', _type: 'reference' as const },
  alt: 'Ida Romme at her loom',
}

describe('AboutPhoto', () => {
  it('has its description and its own shape, and loads at once', () => {
    render(<AboutPhoto photo={photo} />)

    const image = screen.getByRole('img', { name: 'Ida Romme at her loom' })
    expect(image).toHaveAttribute('width', '2000')
    expect(image).toHaveAttribute('height', '3000')
    expect(image).not.toHaveAttribute('loading', 'lazy')
  })

  it('names Ida when the description is missing', () => {
    render(<AboutPhoto photo={{ ...photo, alt: undefined }} />)

    expect(screen.getByRole('img', { name: 'Ida Romme' })).toBeVisible()
  })

  it('keeps the focus point set in the Studio in view', () => {
    render(
      <AboutPhoto
        photo={{ ...photo, hotspot: { x: 0.25, y: 0.4, width: 1, height: 1 } }}
      />
    )

    expect(screen.getByRole('img')).toHaveStyle({ objectPosition: '25% 40%' })
  })

  it('shows a plain JPEG when the optimized photograph fails', () => {
    render(<AboutPhoto photo={photo} />)

    fireEvent.error(screen.getByRole('img'))

    const src = screen.getByRole('img').getAttribute('src')
    expect(src).toContain('cdn.sanity.io')
    expect(src).toContain('fm=jpg')
  })
})
