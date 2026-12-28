// ABOUTME: Preload links for the gallery images on screen at arrival
// Rendered by every page that shows the galleries, so each preload matches the request its <img> makes

import type { TextileDesign } from '@/types/textile'
import {
  DESKTOP_EAGER_IMAGE_COUNT,
  DESKTOP_GALLERY_MEDIA,
  MOBILE_GALLERY_MEDIA,
  desktopGalleryImage,
  getGalleryImageSource,
  mobileGalleryImage,
} from '@/utils/gallery-images'

interface GalleryImagePreloadsProps {
  designs: TextileDesign[]
}

export function GalleryImagePreloads({ designs }: GalleryImagePreloadsProps) {
  // Issue #363: the phone LCP image, with the exact srcset and sizes of its
  // <img> in MobileGalleryItem so the preloaded response is reused
  const phoneImage =
    getGalleryImageSource(designs[0]) && mobileGalleryImage(designs[0])

  // Issue #429: both galleries are in the HTML and CSS shows one of them. Each
  // preload is scoped to the layout that shows its image, so a viewport never
  // downloads the hidden gallery's images.
  const desktopImages = designs
    .slice(0, DESKTOP_EAGER_IMAGE_COUNT)
    .map((design) => ({ id: design._id, ...desktopGalleryImage(design) }))

  return (
    <>
      {/* No crossOrigin: the <img> is fetched without CORS and the CDN allows no
          origin, so a CORS preload fails and the image is fetched a second time. */}
      {phoneImage && (
        <link
          rel="preload"
          as="image"
          imageSrcSet={phoneImage.srcSet}
          imageSizes={phoneImage.sizes}
          media={MOBILE_GALLERY_MEDIA}
          fetchPriority="high"
        />
      )}

      {/* Issue #429: the two desktop images on screen at arrival, with the exact
          srcset and sizes of their <img> so the preloaded response is reused */}
      {desktopImages.map((image) => (
        <link
          key={image.id}
          rel="preload"
          as="image"
          imageSrcSet={image.srcSet}
          imageSizes={image.sizes}
          media={DESKTOP_GALLERY_MEDIA}
          fetchPriority="high"
        />
      ))}
    </>
  )
}
