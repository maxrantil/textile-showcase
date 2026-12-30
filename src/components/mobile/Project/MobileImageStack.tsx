// ABOUTME: Mobile image gallery stack component combining main image and gallery images
'use client'

import { useMemo } from 'react'
import { getProjectImages, type GalleryImage } from '@/utils/project-images'
import { ImageBlock } from './ImageBlock'
import type { ImageSource } from '@/types/textile'

interface MobileImageStackProps {
  images?: GalleryImage[]
  mainImage: ImageSource
  projectTitle: string
  // 'lead' renders only the main image, 'rest' everything after it
  range?: 'all' | 'lead' | 'rest'
}

export function MobileImageStack({
  images = [],
  mainImage,
  projectTitle,
  range = 'all',
}: MobileImageStackProps) {
  // The cover first, then the gallery, matching the desktop view
  const allImages = useMemo(
    () => getProjectImages(mainImage, images, projectTitle),
    [images, mainImage, projectTitle]
  )

  // Indices stay those of the full list, so alt text and analytics keep counting from the main image
  const visibleImages = allImages
    .map((image, index) => ({ image, index }))
    .filter(({ index }) =>
      range === 'lead' ? index === 0 : range === 'rest' ? index > 0 : true
    )

  if (range !== 'all' && visibleImages.length === 0) {
    return null
  }

  return (
    <div
      className={
        range === 'lead'
          ? 'mobile-image-stack mobile-image-stack-lead'
          : 'mobile-image-stack'
      }
    >
      {visibleImages.map(({ image, index }) => (
        <ImageBlock
          key={`${image._key}-${index}`}
          image={image}
          index={index}
          isFirst={index === 0}
          projectTitle={projectTitle}
        />
      ))}
    </div>
  )
}
