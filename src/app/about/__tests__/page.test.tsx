// ABOUTME: Tests that the About page shows Ida's photograph once it is published, and is unchanged until then

import { render, screen } from '@testing-library/react'
import AboutPage from '../page'
import { resilientFetch } from '@/sanity/dataFetcher'

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
}))
jest.mock('@/sanity/dataFetcher', () => ({ resilientFetch: jest.fn() }))

const photo = {
  asset: { _ref: 'image-abc-2000x3000-jpg', _type: 'reference' as const },
  alt: 'Ida Romme at her loom',
}

const renderPage = async (page: unknown) => {
  jest.mocked(resilientFetch).mockResolvedValue(page)
  return render(await AboutPage())
}

describe('About page', () => {
  it('puts the photograph before the statement', async () => {
    const { container } = await renderPage({ photo })

    const image = screen.getByRole('img', { name: 'Ida Romme at her loom' })
    const heading = screen.getByRole('heading', { level: 1 })
    expect(
      image.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
    expect(container.querySelector('.about-with-photo')).not.toBeNull()
  })

  it.each([
    ['nothing is published', null],
    ['the entry has no photograph', { photo: null }],
    ['the photograph has no file', { photo: { alt: 'Ida' } }],
  ])('is only text when %s', async (_, page) => {
    const { container } = await renderPage(page)

    expect(screen.queryByRole('img')).toBeNull()
    expect(container.querySelector('.about-with-photo')).toBeNull()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Artist Statement'
    )
  })

  it('does not keep visitors waiting when Sanity is slow', async () => {
    await renderPage(null)

    const options = jest.mocked(resilientFetch).mock.lastCall?.[2]
    expect(options?.retries).toBe(0)
    expect(options?.timeout).toBeLessThanOrEqual(3000)
  })
})
