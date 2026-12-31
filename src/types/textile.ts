// ABOUTME: Lightweight type definitions for textile designs without Sanity dependencies
// Extracted from Sanity types to enable better tree shaking and reduce bundle size

// Core textile design interface without Sanity-specific fields
export interface TextileDesign {
  _id: string
  title: string
  oneLine?: string // Turns on facts first on the project page
  description?: string
  detailedDescription?: string
  slug?: {
    current: string
  }
  images?: TextileImage[]
  image?: ImageSource // Main image for backwards compatibility
  gallery?: Array<{
    _key: string
    asset: ImageSource
    caption?: string
  }>
  category?: string
  materials?: string
  techniques?: string[]
  technique?: string // Singular for backwards compatibility
  year?: number
  dimensions?:
    | {
        width?: number
        height?: number
        unit?: string
      }
    | string
  featured?: boolean
  order?: number
  exhibitions?: string
  credits?: string
  availability?: string
  careInstructions?: string
}

// What a project page knows of its neighbours
export interface AdjacentProject {
  slug: string
  title: string
}

export interface NextProject extends AdjacentProject {
  year?: number
  image?: ImageSource | null
}

// Lightweight image interface
export interface TextileImage {
  _key: string
  asset: {
    _ref: string
    _type: 'reference'
  }
  alt?: string
  caption?: string
  hotspot?: {
    x: number
    y: number
    height: number
    width: number
  }
  crop?: {
    top: number
    bottom: number
    left: number
    right: number
  }
}

// Simple image source type (compatible with Sanity but standalone)
export interface ImageSource {
  _ref?: string
  _type?: string
  asset?: {
    _ref: string
    _type: 'reference'
  }
  url?: string
  alt?: string
  hotspot?: {
    x: number
    y: number
    height: number
    width: number
  }
  crop?: {
    top: number
    bottom: number
    left: number
    right: number
  }
}

// Gallery navigation types
export interface GalleryNavigation {
  currentIndex: number
  totalItems: number
  canGoNext: boolean
  canGoPrevious: boolean
  goToNext: () => void
  goToPrevious: () => void
  goToIndex: (index: number) => void
}
