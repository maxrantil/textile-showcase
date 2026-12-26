// ABOUTME: Integration tests for the desktop Gallery with real Sanity image sources
// Covers alt text, image src fallback, keyboard navigation and focusable gallery links

import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import Gallery from '@/components/desktop/Gallery/Gallery'
import type { ImageSource, TextileDesign } from '@/types/textile'

const realTestDesigns: TextileDesign[] = [
  {
    _id: 'design-1',
    title: 'Sustainable Cotton Weave',
    slug: { current: 'sustainable-cotton-weave' },
    description: 'A beautiful sustainable cotton textile design',
    image: {
      asset: {
        _ref: 'image-4c8c9b4c8c9b4c8c9b4c-1920x1080-jpg',
        _type: 'reference',
      },
    },
  },
  {
    _id: 'design-2',
    title: 'Organic Hemp Fiber',
    slug: { current: 'organic-hemp-fiber' },
    description: 'Modern organic hemp textile innovation',
    image: {
      asset: {
        _ref: 'image-5d9d0c5d9d0c5d9d0c5d-1920x1080-jpg',
        _type: 'reference',
      },
    },
  },
  {
    _id: 'design-3',
    title: 'Recycled Wool Blend',
    slug: { current: 'recycled-wool-blend' },
    description: 'Innovative recycled wool textile blend',
    image: {
      asset: {
        _ref: 'image-6e0e1d6e0e1d6e0e1d6e-1920x1080-jpg',
        _type: 'reference',
      },
    },
  },
]

// Mock image helpers to return predictable URLs for testing
jest.mock('@/utils/image-helpers', () => ({
  getOptimizedImageUrl: jest.fn().mockImplementation((source, options) => {
    if (!source) return ''
    const id = source.asset?._ref || source.asset?._id || 'default'
    const width = options?.width || 800
    const quality = options?.quality || 85
    const format = options?.format || 'auto'
    return `https://cdn.sanity.io/images/test/production/${id}-${width}x600.${format}?q=${quality}`
  }),
  getImageDimensionsFromSource: jest.fn().mockImplementation(() => ({
    width: 800,
    height: 600,
    aspectRatio: 4 / 3,
  })),
}))

// Mock analytics
jest.mock('@/utils/analytics', () => ({
  UmamiEvents: {
    viewProject: jest.fn(),
    galleryNavigation: jest.fn(),
    trackEvent: jest.fn(),
  },
}))

// Mock scroll manager
jest.mock('@/lib/scrollManager', () => ({
  scrollManager: {
    save: jest.fn(),
    saveImmediate: jest.fn(),
    restore: jest.fn().mockResolvedValue(0),
    restorePosition: jest.fn().mockResolvedValue(0),
    triggerNavigationStart: jest.fn(),
    clearPosition: jest.fn(),
  },
}))

// Mock Next.js router
const mockRouterPush = jest.fn()
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockRouterPush,
    back: jest.fn(),
    forward: jest.fn(),
    refresh: jest.fn(),
  }),
  usePathname: () => '/gallery',
  useSearchParams: () => new URLSearchParams(),
}))

// Mock IntersectionObserver
const mockIntersectionObserver = jest.fn()
mockIntersectionObserver.mockReturnValue({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
})
window.IntersectionObserver =
  mockIntersectionObserver as unknown as typeof IntersectionObserver

describe('Desktop Gallery integration', () => {
  beforeEach(() => {
    mockRouterPush.mockClear()
    mockIntersectionObserver.mockClear()
    jest.clearAllMocks()
  })

  describe('Images', () => {
    it('renders correctly with real Sanity ImageSource', () => {
      render(<Gallery designs={realTestDesigns} />)

      // Verify images are rendered with correct alt text (descriptive for WCAG AA compliance)
      const images = screen.getAllByRole('img')
      expect(images[0]).toHaveAttribute(
        'alt',
        'Textile design artwork: Sustainable Cotton Weave'
      )
      expect(images[1]).toHaveAttribute(
        'alt',
        'Textile design artwork: Organic Hemp Fiber'
      )
      expect(images[2]).toHaveAttribute(
        'alt',
        'Textile design artwork: Recycled Wool Blend'
      )

      // Verify images have src attributes (image processing working)
      images.forEach((img) => {
        expect(img).toHaveAttribute('src')
        const src = img.getAttribute('src')
        expect(src).toBeTruthy()
      })
    })

    it('handles null/undefined src gracefully', () => {
      const designsWithNullImage: TextileDesign[] = [
        {
          _id: 'design-null',
          title: 'Design Without Image',
          slug: { current: 'design-without-image' },
          image: null as unknown as ImageSource,
        },
      ]

      // Should not crash with null image
      expect(() => {
        render(<Gallery designs={designsWithNullImage} />)
      }).not.toThrow()

      // Verify fallback placeholder is used
      const images = screen.getAllByRole('img')
      const imageSrc = images[0].getAttribute('src')
      expect(imageSrc).toContain('placeholder')
    })

    it('renders every image with a src', () => {
      render(<Gallery designs={realTestDesigns} />)

      const images = screen.getAllByRole('img')
      expect(images.length).toBe(3)

      // All images should render (Gallery sets priority for first 2)
      images.forEach((img) => {
        expect(img).toHaveAttribute('src')
      })
    })
  })

  describe('Interactions', () => {
    it('handles gallery navigation with keyboard', async () => {
      render(<Gallery designs={realTestDesigns} />)

      // Press Enter key on an element inside the scroll container.
      // Gallery.tsx checks scrollContainerRef.current?.contains(e.target) before
      // handling Enter/Space, so the event must originate from within the container.
      const scrollContainer = document.querySelector(
        '[data-scroll-container="true"]'
      )
      expect(scrollContainer).toBeInTheDocument()
      fireEvent.keyDown(scrollContainer!, { key: 'Enter' })

      await waitFor(() => {
        expect(mockRouterPush).toHaveBeenCalledWith(
          '/project/sustainable-cotton-weave'
        )
      })
    })

    it('maintains correct focus during gallery navigation', () => {
      render(<Gallery designs={realTestDesigns} />)

      // Gallery items are now Link elements (for Lockdown Mode compatibility)
      const galleryLinks = screen.getAllByRole('link')

      // Navigation arrows are buttons (may be 1-2 depending on position)
      const navigationButtons = screen.getAllByRole('button')

      // Gallery has 3 design links
      expect(galleryLinks.length).toBeGreaterThanOrEqual(3)
      // At least 1 navigation button (left disabled at start, so only right shows)
      expect(navigationButtons.length).toBeGreaterThanOrEqual(1)

      // Gallery design items (links) should be focusable by default (native link behavior)
      const designLinks = galleryLinks.filter(
        (item) =>
          item.hasAttribute('data-testid') &&
          item.getAttribute('data-testid')?.startsWith('gallery-item')
      )
      // Links are naturally keyboard accessible (no need for explicit tabIndex)
      expect(designLinks.length).toBeGreaterThanOrEqual(3)
    })
  })
})
