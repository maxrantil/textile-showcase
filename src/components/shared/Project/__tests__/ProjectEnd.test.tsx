// ABOUTME: Tests for the end of a project page: the next project's photograph and the links below it
// The links are plain anchors, so they also work before the page's JavaScript has loaded

import { fireEvent, render, screen } from '@testing-library/react'
import { ProjectEnd } from '../ProjectEnd'
import { UmamiEvents } from '@/utils/analytics'

const mockPrefetch = jest.fn()
jest.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: mockPrefetch }),
}))
jest.mock('@/utils/analytics')

const next = {
  slug: 'salt',
  title: 'What If the Future is Made of SALT?',
  year: 2022,
  image: {
    asset: { _ref: 'image-abc-3000x2000-jpg', _type: 'reference' as const },
  },
}
const previous = { slug: 'tones', title: 'Composing Tones' }

// jsdom cannot follow links; this keeps it from complaining about them
const click = (element: HTMLElement) => {
  element.addEventListener('click', (event) => event.preventDefault())
  fireEvent.click(element)
}

beforeEach(() => jest.clearAllMocks())

describe('ProjectEnd', () => {
  it('links the photograph, full title and year to the next project', () => {
    render(<ProjectEnd layout="desktop" nextProject={next} />)

    const link = screen.getByRole('link', {
      name: 'Next: What If the Future is Made of SALT?, 2022',
    })
    expect(link).toHaveAttribute('href', '/project/salt')
    expect(link.querySelector('img')).toHaveAttribute('alt', '')
  })

  it('loads the photograph only when the visitor gets near it', () => {
    const { container } = render(
      <ProjectEnd layout="desktop" nextProject={next} />
    )

    expect(container.querySelector('img')).toHaveAttribute('loading', 'lazy')
  })

  it('leaves out the year and photograph a project does not have', () => {
    const { container } = render(
      <ProjectEnd
        layout="mobile"
        nextProject={{ slug: 'a', title: 'Piece', image: null }}
      />
    )

    expect(screen.getByRole('link', { name: 'Next: Piece' })).toBeVisible()
    expect(container.querySelector('img')).toBeNull()
  })

  it('shows a plain JPEG when the optimized photograph fails', () => {
    const { container } = render(
      <ProjectEnd layout="mobile" nextProject={next} />
    )

    fireEvent.error(container.querySelector('img')!)

    const src = container.querySelector('img')!.getAttribute('src')
    expect(src).toContain('cdn.sanity.io')
    expect(src).toContain('fm=jpg')
  })

  it('links to all work, and to the previous project when there is one', () => {
    const { rerender } = render(
      <ProjectEnd
        layout="desktop"
        nextProject={next}
        previousProject={previous}
      />
    )
    expect(screen.getByRole('link', { name: 'All work' })).toHaveAttribute(
      'href',
      '/'
    )
    expect(
      screen.getByRole('link', { name: 'Previous: Composing Tones' })
    ).toHaveAttribute('href', '/project/tones')

    rerender(<ProjectEnd layout="desktop" />)
    expect(screen.getAllByRole('link')).toHaveLength(1)
  })

  it.each(['desktop', 'mobile'] as const)(
    'keeps counting clicks under the names used so far (%s)',
    (layout) => {
      render(
        <ProjectEnd
          layout={layout}
          nextProject={next}
          previousProject={previous}
        />
      )
      click(screen.getByRole('link', { name: /^Next/ }))
      click(screen.getByRole('link', { name: /^Previous/ }))
      click(screen.getByRole('link', { name: 'All work' }))

      const event = `${layout}-project-navigation`
      expect(UmamiEvents.trackEvent).toHaveBeenCalledWith(event, {
        direction: 'next',
        project: 'salt',
      })
      expect(UmamiEvents.trackEvent).toHaveBeenCalledWith(event, {
        direction: 'previous',
        project: 'tones',
      })
      expect(UmamiEvents.backToGallery).toHaveBeenCalledTimes(1)
    }
  )

  it('fetches both neighbouring pages ahead of a click', () => {
    Object.defineProperty(document, 'readyState', {
      configurable: true,
      value: 'complete',
    })
    render(
      <ProjectEnd
        layout="desktop"
        nextProject={next}
        previousProject={previous}
      />
    )

    expect(mockPrefetch.mock.calls.map(([path]) => path)).toEqual([
      '/project/tones',
      '/project/salt',
    ])
  })
})
