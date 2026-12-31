// ABOUTME: The photograph on the About page, beside the statement on wide screens and above it on phones
// Styles in styles/shared/about-photo.css
'use client'

import { useState } from 'react'
import Image from 'next/image'
import type { ImageSource } from '@/types/textile'
import { getImageSize, getSimpleImageUrl } from '@/utils/image-helpers'
import { imageLoader } from '@/utils/image-loader'
import { fullWidthImageSrc } from '@/utils/image-sources'

// Used when an asset reference carries no dimensions
const FALLBACK_SIZE = { width: 1600, height: 2000 }

export function AboutPhoto({ photo }: { photo: ImageSource }) {
  // iOS Lockdown Mode refuses some formats the optimizer sends; JPEG always works
  const [useSimpleImage, setUseSimpleImage] = useState(false)
  const { width, height } = getImageSize(photo) ?? FALLBACK_SIZE
  const { hotspot } = photo

  return (
    <Image
      loader={useSimpleImage ? undefined : imageLoader}
      unoptimized={useSimpleImage}
      src={useSimpleImage ? getSimpleImageUrl(photo) : fullWidthImageSrc(photo)}
      alt={photo.alt || 'Ida Romme'}
      width={width}
      height={height}
      // Beside the text it fills half the window at full height, so a wide
      // photograph is drawn wider than the half that shows
      sizes={`(min-width: 900px) max(50vw, calc(100vh * ${(width / height).toFixed(4)})), 100vw`}
      loading="eager"
      fetchPriority="high"
      className="about-photo"
      style={
        hotspot && {
          objectPosition: `${hotspot.x * 100}% ${hotspot.y * 100}%`,
        }
      }
      onError={() => setUseSimpleImage(true)}
    />
  )
}
