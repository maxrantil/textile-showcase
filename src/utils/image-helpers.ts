// ABOUTME: Lightweight image URL generation without full Sanity dependencies
// Optimized for bundle size while maintaining compatibility with Sanity images

import type { ImageSource } from '@/types/textile'

// Sanity CDN configuration
const SANITY_PROJECT_ID = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
const SANITY_DATASET = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production'

if (!SANITY_PROJECT_ID) {
  throw new Error(
    'NEXT_PUBLIC_SANITY_PROJECT_ID is required but not configured in environment variables'
  )
}

/**
 * Generate optimized image URL from Sanity asset reference
 * Lightweight alternative to @sanity/image-url for better bundle size
 */
export function getOptimizedImageUrl(
  source: ImageSource | string | null | undefined,
  options: {
    width?: number
    height?: number
    quality?: number
    format?: 'webp' | 'avif' | 'jpg' | 'png' | 'auto'
    fit?: 'crop' | 'fillmax' | 'fill' | 'clip' | 'scale' | 'max'
  } = {}
): string {
  // Missing source (e.g. a project without gallery images)
  if (!source) {
    return ''
  }

  // Handle direct URL strings
  if (typeof source === 'string') {
    return source
  }

  // Extract asset reference
  const assetRef = source._ref || source.asset?._ref
  if (!assetRef) {
    return ''
  }

  // Parse asset reference (format: image-{id}-{width}x{height}-{format})
  const [, id, dimensions, format] = assetRef.split('-')
  if (!id) {
    return ''
  }

  // Build Sanity CDN URL
  const baseUrl = `https://cdn.sanity.io/images/${SANITY_PROJECT_ID}/${SANITY_DATASET}/${id}-${dimensions}.${format}`

  // Add optimization parameters
  const params = new URLSearchParams()

  if (options.width) params.set('w', options.width.toString())
  if (options.height) params.set('h', options.height.toString())
  if (options.quality) params.set('q', options.quality.toString())
  if (
    options.format &&
    options.format !== 'auto' &&
    options.format !== format
  ) {
    params.set('fm', options.format)
  }
  if (options.fit) params.set('fit', options.fit)

  const queryString = params.toString()
  return queryString ? `${baseUrl}?${queryString}` : baseUrl
}

// 1200px covers a phone's full width at 3x. JPEG, because every browser shows
// it; originals can be PNGs of over 30 MB. fit=max never enlarges
const SIMPLE_IMAGE_PARAMS = 'w=1200&q=80&fit=max&fm=jpg'

/**
 * Generate one fixed image URL for a plain <img>, without srcset
 * Used for iOS Lockdown Mode, and after Retry on a failed project image
 */
export function getSimpleImageUrl(
  source: ImageSource | string | null | undefined
): string {
  if (!source) {
    return ''
  }

  if (typeof source === 'string') {
    return source
  }

  const assetRef = source._ref || source.asset?._ref
  if (!assetRef) {
    return ''
  }

  const [, id, dimensions, format] = assetRef.split('-')
  if (!id) {
    return ''
  }

  return `https://cdn.sanity.io/images/${SANITY_PROJECT_ID}/${SANITY_DATASET}/${id}-${dimensions}.${format}?${SIMPLE_IMAGE_PARAMS}`
}

/**
 * Generate responsive image URLs for different screen sizes
 * Returns object with different sizes for srcSet
 */
export function getResponsiveImageUrls(
  source: ImageSource | string,
  sizes: number[] = [640, 768, 1024, 1280, 1920]
): { [key: number]: string } {
  const urls: { [key: number]: string } = {}

  for (const size of sizes) {
    urls[size] = getOptimizedImageUrl(source, {
      width: size,
      quality: 85,
      format: 'webp',
    })
  }

  return urls
}

/**
 * Generate srcSet string for responsive images
 */
export function generateSrcSet(
  source: ImageSource | string,
  sizes: number[] = [640, 768, 1024, 1280, 1920]
): string {
  const urls = getResponsiveImageUrls(source, sizes)
  return sizes.map((size) => `${urls[size]} ${size}w`).join(', ')
}

/**
 * The original's width and height in pixels, read from the dimensions Sanity
 * encodes in an asset reference (image-<id>-<width>x<height>-<format>).
 * Returns null when the source has no reference or the reference has no dimensions.
 */
export function getImageSize(
  source: ImageSource
): { width: number; height: number } | null {
  const ref = source.asset?._ref || source._ref
  const match = ref?.match(/-(\d+)x(\d+)-[a-z0-9]+$/i)
  if (!match) return null

  const width = Number(match[1])
  const height = Number(match[2])
  return width > 0 && height > 0 ? { width, height } : null
}

/** Width divided by height; null when the source does not carry its dimensions */
export function getImageAspectRatio(source: ImageSource): number | null {
  const size = getImageSize(source)
  return size && size.width / size.height
}
