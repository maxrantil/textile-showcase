// ABOUTME: The source URL of every image the gallery and project pages show through /_next/image
// Also read by the image cache warmer, which has to ask for exactly what visitors will ask for

import type { ImageSource } from '@/types/textile'
import { getOptimizedImageUrl } from '@/utils/image-helpers'

type Source = ImageSource | null | undefined

// Phone gallery and phone project page: the same picture, so the same URL
export const phoneImageSrc = (source: Source) =>
  getOptimizedImageUrl(source, {
    width: 800, // Mobile screen optimal
    quality: 80, // Balance quality/size
    format: 'auto',
  })

export const desktopGalleryImageSrc = (source: Source) =>
  getOptimizedImageUrl(source, {
    height: 700,
    quality: 75,
    format: 'webp',
    fit: 'crop',
  })

// The desktop project image is shown up to the window height minus header and controls
export const carouselImageSrc = (source: Source) =>
  getOptimizedImageUrl(source, {
    height: 1200,
    quality: 80,
    format: 'auto',
  })

// Across the whole window; fit=max never enlarges
export const fullWidthImageSrc = (source: Source) =>
  getOptimizedImageUrl(source, {
    width: 1920,
    quality: 80,
    format: 'auto',
    fit: 'max',
  })

export const thumbnailImageSrc = (source: Source) =>
  getOptimizedImageUrl(source, {
    width: 120,
    height: 120,
    quality: 75,
    format: 'auto',
    fit: 'crop',
  })
