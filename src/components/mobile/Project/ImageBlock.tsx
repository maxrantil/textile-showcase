// ABOUTME: Project image component with lazy loading and iOS lockdown mode detection
'use client'
import React, { useState, useSyncExternalStore } from 'react'
import Image from 'next/image'
import { getImageAspectRatio } from '@/utils/image-helpers'
import { imageLoader } from '@/utils/image-loader'
import { phoneImageSrc } from '@/utils/image-sources'
import { CloseUp } from '@/components/shared/Project/CloseUp'
import { LockdownImage } from '@/components/ui/LockdownImage'
import { UmamiEvents } from '@/utils/analytics'
import type { ImageSource } from '@/types/textile'

// Pixels; about 1 MB at most, for visitors on mobile data
const CLOSE_UP_WIDTH = 2400

interface ImageBlockProps {
  image: {
    _key: string
    asset: ImageSource
    caption?: string
    isMainImage: boolean
  }
  index: number
  isFirst: boolean
  projectTitle: string
}

// Simple lockdown mode detection
const isLockdownMode = () => {
  if (typeof window === 'undefined') return false

  try {
    const isIOS = /iPad|iPhone|iPod/.test(window.navigator.userAgent)
    const hasIntersectionObserver =
      typeof window.IntersectionObserver !== 'undefined'
    const hasWebGL = !!window.WebGLRenderingContext

    return isIOS && (!hasIntersectionObserver || !hasWebGL)
  } catch {
    return false
  }
}

// Lockdown mode cannot change while the page is open, so there is nothing to subscribe to
const subscribeNoop = () => () => {}

export const ImageBlock = React.memo(function ImageBlock({
  image,
  index,
  isFirst,
  projectTitle,
}: ImageBlockProps) {
  const [imageLoaded, setImageLoaded] = useState(false)
  const [imageError, setImageError] = useState(false)
  const [forceLockdownMode, setUseLockdownMode] = useState(false)

  // Detect lockdown mode on the client; false during SSR and hydration
  const detectedLockdownMode = useSyncExternalStore(
    subscribeNoop,
    isLockdownMode,
    () => false
  )
  const useLockdownMode = detectedLockdownMode || forceLockdownMode

  // Don't render if no asset
  if (!image?.asset) {
    return null
  }

  // Hold the image's own proportions while it loads; 4:3 when the reference has no dimensions
  const aspectRatio = getImageAspectRatio(image.asset) ?? 4 / 3

  const handleImageLoad = () => {
    setImageLoaded(true)
    // Track image view
    UmamiEvents.projectImageView(projectTitle, index + 1)
  }

  const handleImageError = () => {
    setImageError(true)

    // If error occurs and not already in lockdown mode, try switching
    if (!useLockdownMode && isLockdownMode()) {
      console.log(
        '🔒 Image failed, switching to lockdown mode for project image'
      )
      setUseLockdownMode(true)
      setImageError(false)
    }
  }

  const alt = image.caption || `${projectTitle} - Image ${index + 1}`

  return (
    <div className="mobile-image-block">
      <div
        className="mobile-image-container"
        style={{ aspectRatio }}
        aria-busy={!useLockdownMode && !imageLoaded && !imageError}
      >
        {useLockdownMode ? (
          // Lockdown mode - use simple image
          <LockdownImage
            src={image.asset}
            alt={alt}
            className="mobile-image loaded"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />
        ) : (
          // Normal mode - use Next.js Image
          <>
            {/* Close-ups need WebP, which Lockdown Mode refuses, so the plain image above has none */}
            <CloseUp
              source={image.asset}
              alt={alt}
              width={CLOSE_UP_WIDTH}
              disabled={imageError}
              className="close-up-button-fill"
            >
              <Image
                loader={imageLoader}
                src={phoneImageSrc(image.asset)}
                alt={alt}
                fill
                sizes="(max-width: 768px) 100vw, 800px"
                className={`mobile-image ${imageLoaded ? 'loaded' : ''}`}
                loading={isFirst ? 'eager' : 'lazy'}
                onLoad={handleImageLoad}
                onError={handleImageError}
              />
            </CloseUp>

            {imageError && (
              <div className="mobile-image-error">
                <span>Failed to load image {index + 1}</span>
                <button
                  onClick={() => {
                    setImageError(false)
                    setImageLoaded(false)
                    setUseLockdownMode(true) // Try lockdown mode
                  }}
                  style={{
                    display: 'block',
                    minWidth: '44px',
                    minHeight: '44px',
                    margin: '12px auto 0',
                    padding: '8px 16px',
                    fontSize: '14px',
                    background: 'white',
                    color: '#333',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                  }}
                >
                  Retry
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {image.caption && !image.isMainImage && (
        <p className="mobile-image-caption">{image.caption}</p>
      )}

      {/* Debug indicator */}
      {process.env.NODE_ENV === 'development' && useLockdownMode && (
        <div
          style={{
            position: 'absolute',
            top: '4px',
            right: '4px',
            background: 'red',
            color: 'white',
            fontSize: '10px',
            padding: '2px 4px',
            borderRadius: '2px',
            zIndex: 10,
          }}
        >
          LOCKDOWN
        </div>
      )}
    </div>
  )
})
