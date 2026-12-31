// ABOUTME: Makes every image size the site can show before a visitor asks for it
// Runs in the production server (see src/instrumentation.ts); making a size takes 0.2 to 0.8 seconds on the VPS

import type { ImageSource } from '@/types/textile'
import { queries } from '@/sanity/queries'
import { resilientFetch } from '@/sanity/dataFetcher'
import { DEVICE_SIZES, imageLoader } from '@/utils/image-loader'
import {
  carouselImageSrc,
  desktopGalleryImageSrc,
  fullWidthImageSrc,
  phoneImageSrc,
  thumbnailImageSrc,
} from '@/utils/image-sources'

const START_DELAY_MS = 30_000 // After a deploy, the old process still runs for a while
const INTERVAL_MS = 10 * 60_000 // New images are ready within ten minutes
const IMAGE_TIMEOUT_MS = 30_000

// A 60px thumbnail on 1x and 2x screens
const THUMBNAIL_SIZES = [64, 128]

// The carousel's sizes attribute depends on the window height, so next/image
// also offers the small widths; a portrait in a 768px high window takes 384
const CAROUSEL_SIZES = [384, ...DEVICE_SIZES]

interface ProjectImages {
  image?: ImageSource | null
  gallery?: Array<{ asset?: ImageSource | null }> | null
}

export function listImageUrls(
  projects: ProjectImages[],
  aboutPhoto?: ImageSource | null
): string[] {
  const urls = new Set<string>()
  const add = (src: string, widths: number[]) => {
    if (!src) return
    for (const width of widths) urls.add(imageLoader({ src, width }))
  }

  for (const { image, gallery } of projects) {
    const galleryImages = (gallery ?? []).map(({ asset }) => asset)

    add(desktopGalleryImageSrc(image), DEVICE_SIZES)
    // At the end of the previous project's page
    add(fullWidthImageSrc(image), DEVICE_SIZES)
    // Both project pages show the cover first, then the gallery
    for (const source of [image, ...galleryImages]) {
      add(phoneImageSrc(source), DEVICE_SIZES)
      add(carouselImageSrc(source), CAROUSEL_SIZES)
      add(thumbnailImageSrc(source), THUMBNAIL_SIZES)
    }
  }

  add(fullWidthImageSrc(aboutPhoto), DEVICE_SIZES)

  return [...urls]
}

/**
 * Requests the sizes not in `warmed` from this server, which keeps them in its
 * image cache. One at a time, so visitors keep most of the VPS to themselves.
 * Returns the sizes that are ready now
 */
export async function warmImageCache(
  origin: string,
  warmed: Set<string> = new Set()
): Promise<Set<string>> {
  const projects = await resilientFetch<ProjectImages[]>(
    queries.getAllImages,
    {},
    { cache: false }
  )
  if (!projects) return warmed
  const about = await resilientFetch<{ photo?: ImageSource | null }>(
    queries.getAboutPage,
    {},
    { cache: false }
  )

  const ready = new Set<string>()
  for (const url of listImageUrls(projects, about?.photo)) {
    if (warmed.has(url)) {
      ready.add(url)
      continue
    }
    try {
      const response = await fetch(origin + url, {
        headers: { Accept: 'image/webp,*/*' },
        signal: AbortSignal.timeout(IMAGE_TIMEOUT_MS),
      })
      await response.arrayBuffer()
      if (response.ok) ready.add(url)
    } catch {
      // Tried again at the next interval; until then a visitor's request makes it
    }
  }
  return ready
}

export function startImageCacheWarmer(origin: string): void {
  let warmed = new Set<string>()
  const run = async () => {
    try {
      warmed = await warmImageCache(origin, warmed)
    } catch (error) {
      console.error('Image cache warmer failed:', error)
    }
    setTimeout(run, INTERVAL_MS).unref()
  }
  setTimeout(run, START_DELAY_MS).unref()
}
