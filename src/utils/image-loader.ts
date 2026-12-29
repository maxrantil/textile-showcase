// ABOUTME: next/image loader that gives every screen needing the same pixels the same /_next/image URL
// Each distinct URL is encoded and cached separately, and the first visitor to ask for it waits for that

const DEFAULT_QUALITY = 75

// images.deviceSizes in next.config.ts; the optimizer refuses other widths
export const DEVICE_SIZES = [640, 750, 828, 1080, 1200, 1920, 2048, 3840]

interface ImageLoaderParams {
  src: string
  width: number
  quality?: number
}

/**
 * The width of the image the CDN sends for a source URL: its w parameter, or
 * its h parameter times the shape Sanity encodes in the file name
 */
function getSourceWidth(src: string): number {
  if (!src.startsWith('https://cdn.sanity.io/images/')) return Infinity

  const url = new URL(src)
  const width = Number(url.searchParams.get('w')) || Infinity
  const height = Number(url.searchParams.get('h')) || Infinity
  const match = url.pathname.match(/-(\d+)x(\d+)\.[a-z0-9]+$/i)
  if (!match) return width

  return Math.min(width, height * (Number(match[1]) / Number(match[2])))
}

/**
 * The optimizer never enlarges, so all widths above the source's own give the
 * same picture. They share the URL of the first of them
 */
export function imageLoader({
  src,
  width,
  quality,
}: ImageLoaderParams): string {
  const sourceWidth = getSourceWidth(src)
  const fullWidth = DEVICE_SIZES.find((size) => size >= sourceWidth) ?? width

  return `/_next/image?url=${encodeURIComponent(src)}&w=${Math.min(width, fullWidth)}&q=${quality ?? DEFAULT_QUALITY}`
}
