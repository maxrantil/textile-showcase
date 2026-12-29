// ABOUTME: Unit tests for the next/image loader that shares one URL between screens needing the same pixels

import { DEVICE_SIZES, imageLoader } from '../image-loader'

// eslint-disable-next-line @typescript-eslint/no-require-imports
const nextConfig = require('../../../next.config') as {
  images: { deviceSizes: number[] }
}

const BASE = 'https://cdn.sanity.io/images/testproject/testdataset'

const widthFor = (src: string, width: number) =>
  Number(
    new URL(
      imageLoader({ src, width }),
      'https://idaromme.dk'
    ).searchParams.get('w')
  )

describe('imageLoader', () => {
  it('only knows widths the optimizer accepts', () => {
    expect(DEVICE_SIZES).toEqual(nextConfig.images.deviceSizes)
  })

  it('asks the optimizer in the same form as the standard loader', () => {
    const src = `${BASE}/abc-4000x6000.jpg?w=800&q=80`

    expect(imageLoader({ src, width: 640 })).toBe(
      `/_next/image?url=${encodeURIComponent(src)}&w=640&q=75`
    )
    expect(imageLoader({ src, width: 640, quality: 60 })).toMatch(/&q=60$/)
  })

  it('shares one URL between all widths above a requested width', () => {
    const src = `${BASE}/abc-4000x6000.jpg?w=800&q=80`

    expect(widthFor(src, 640)).toBe(640)
    expect(widthFor(src, 750)).toBe(750)
    expect([828, 1080, 1200, 1920, 3840].map((w) => widthFor(src, w))).toEqual([
      828, 828, 828, 828, 828,
    ])
  })

  it('works out the width from a requested height and the shape of the image', () => {
    // 1200 high at 2:3 is 800 wide; at 3:2 it is 1800 wide
    const portrait = `${BASE}/abc-4000x6000.png?h=1200&q=80`
    const landscape = `${BASE}/abc-6000x4000.png?h=1200&q=80`

    expect(widthFor(portrait, 1920)).toBe(828)
    expect(widthFor(landscape, 1200)).toBe(1200)
    expect(widthFor(landscape, 3840)).toBe(1920)
  })

  it('keeps small widths, such as those of thumbnails', () => {
    const src = `${BASE}/abc-4000x6000.png?w=120&h=120&q=75&fit=crop`

    expect(widthFor(src, 64)).toBe(64)
    expect(widthFor(src, 128)).toBe(128)
  })

  it.each([`${BASE}/abc.jpg?h=700`, '/images/placeholder.jpg'])(
    'keeps the asked width when the source width is unknown (%s)',
    (src) => {
      expect(widthFor(src, 1920)).toBe(1920)
    }
  )
})
