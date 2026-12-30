// ABOUTME: Idea 6: finds the largest useful version of a photograph shown on the page

const MAX_WIDTH = 4000

/** The Sanity CDN address behind a photograph's own or /_next/image address, up to 4000px wide */
export function closeUpSrc(src: string, origin: string): string | null {
  const shown = new URL(src, origin)
  const source =
    shown.pathname === '/_next/image' ? shown.searchParams.get('url') : src
  if (!source?.startsWith('https://cdn.sanity.io/images/')) return null

  const { pathname } = new URL(source)
  return `https://cdn.sanity.io${pathname}?w=${MAX_WIDTH}&fit=max&q=85&auto=format`
}
