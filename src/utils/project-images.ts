// ABOUTME: Builds the image list of a project page: the cover first, then the gallery
// Shared by the desktop carousel and the phone image stack so both show the same images

import type { ImageSource } from '@/types/textile'

export interface GalleryImage {
  _key: string
  asset: ImageSource
  caption?: string
}

export interface ExtendedGalleryImage extends GalleryImage {
  isMainImage: boolean
}

const getAssetRef = (source: ImageSource) => source.asset?._ref || source._ref

export function getProjectImages(
  mainImage: ImageSource | null | undefined,
  galleryImages: GalleryImage[] | null | undefined,
  projectTitle: string
): ExtendedGalleryImage[] {
  const gallery = (galleryImages ?? []).map((img) => ({
    ...img,
    isMainImage: false,
  }))
  if (!mainImage) return gallery

  const mainRef = getAssetRef(mainImage)

  return [
    {
      _key: 'main-image',
      asset: mainImage,
      caption: projectTitle,
      isMainImage: true,
    },
    // The cover may also be in the gallery; it is shown once
    ...gallery.filter(
      (img) => !mainRef || !img.asset || getAssetRef(img.asset) !== mainRef
    ),
  ]
}
