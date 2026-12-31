// ABOUTME: Tests for the image cache warmer: it asks for what visitors will ask for, once and one at a time

import { listImageUrls, warmImageCache } from '../imageCacheWarmer'
import { resilientFetch } from '@/sanity/dataFetcher'
import { queries } from '@/sanity/queries'

jest.mock('@/sanity/dataFetcher', () => ({ resilientFetch: jest.fn() }))

const source = (id: string) => ({
  asset: { _ref: `image-${id}-4000x6000-jpg`, _type: 'reference' as const },
})
const projects = [
  { image: source('cover'), gallery: [{ asset: source('first') }] },
]
const ORIGIN = 'http://127.0.0.1:3001'
// jsdom has no Response
const respond = (ok = true) => ({
  ok,
  arrayBuffer: async () => new ArrayBuffer(0),
})

describe('image cache warmer', () => {
  const fetchMock = jest.fn()

  beforeEach(() => {
    global.fetch = fetchMock
    fetchMock.mockReset().mockImplementation(async () => respond())
    jest.mocked(resilientFetch).mockResolvedValue(projects)
  })

  it('lists each image size once', () => {
    const urls = listImageUrls(projects)

    expect(new Set(urls).size).toBe(urls.length)
    const widths = (id: string, query: string) =>
      urls
        .map((url) => new URL(url, ORIGIN).searchParams)
        .filter((params) => params.get('url')?.includes(`${id}-`))
        .filter((params) => params.get('url')?.includes(query))
        .map((params) => Number(params.get('w')))

    // Phone gallery and phone project page
    expect(widths('cover', 'w=800')).toEqual([640, 750, 828])
    expect(widths('first', 'w=800')).toEqual([640, 750, 828])
    // Desktop gallery, desktop project page and its thumbnails (1x and 2x)
    expect(widths('cover', 'h=700')).toEqual([640])
    // 384 is what a portrait takes in a 768px high window
    for (const id of ['cover', 'first']) {
      expect(widths(id, 'h=1200')).toEqual([384, 640, 750, 828])
      expect(widths(id, 'w=120&')).toEqual([64, 128])
    }
    // Across the window at the end of the previous project's page
    expect(widths('cover', 'w=1920')).toEqual([640, 750, 828, 1080, 1200, 1920])
    expect(widths('first', 'w=1920')).toEqual([])
  })

  it('includes the cover in the desktop sizes of a project without gallery', () => {
    const urls = listImageUrls([{ image: source('cover'), gallery: null }])

    expect(urls.some((url) => url.includes('h%3D1200'))).toBe(true)
  })

  it('includes the photograph on the About page', async () => {
    jest
      .mocked(resilientFetch)
      .mockImplementation(async (query) =>
        query === queries.getAboutPage ? { photo: source('ida') } : projects
      )
    await warmImageCache(ORIGIN)

    const asked = fetchMock.mock.calls.map(([url]) => url as string)
    expect(asked.filter((url) => url.includes('ida-'))).toHaveLength(6)
    expect(asked).toHaveLength(listImageUrls(projects).length + 6)
  })

  it('asks this server for every size as a browser does, one at a time', async () => {
    let active = 0
    let most = 0
    fetchMock.mockImplementation(async () => {
      most = Math.max(most, ++active)
      await new Promise((resolve) => setTimeout(resolve, 1))
      active--
      return respond()
    })
    await warmImageCache(ORIGIN)

    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual(
      listImageUrls(projects).map((url) => ORIGIN + url)
    )
    expect(fetchMock.mock.calls[0][1].headers.Accept).toContain('image/webp')
    expect(most).toBe(1)
  })

  it('goes on after an image that fails, and tries it again the next time', async () => {
    const [failing] = listImageUrls(projects)
    fetchMock.mockRejectedValueOnce(new Error('timeout'))
    const warmed = await warmImageCache(ORIGIN)
    expect(fetchMock).toHaveBeenCalledTimes(listImageUrls(projects).length)

    fetchMock.mockClear()
    await warmImageCache(ORIGIN, warmed)
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([ORIGIN + failing])
  })

  it('counts an error response as a failure', async () => {
    fetchMock.mockImplementation(async () => respond(false))

    expect((await warmImageCache(ORIGIN)).size).toBe(0)
  })

  it('keeps what it knows when Sanity does not answer', async () => {
    jest.mocked(resilientFetch).mockResolvedValue(null)
    const warmed = new Set(['/_next/image?a'])

    expect(await warmImageCache(ORIGIN, warmed)).toBe(warmed)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('forgets images that are no longer on the site', async () => {
    const warmed = await warmImageCache(ORIGIN, new Set(['/_next/image?old']))

    expect(warmed.has('/_next/image?old')).toBe(false)
  })
})
