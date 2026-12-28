// ABOUTME: Checks that a phone project page asks for its lead image exactly as the gallery did
// The same candidate URLs mean a tap on the gallery shows the picture from the browser cache

import React from 'react'
import { render } from '@testing-library/react'
import MobileGalleryItem from '@/components/mobile/Gallery/MobileGalleryItem'
import { ImageBlock } from '@/components/mobile/Project/ImageBlock'
import type { TextileDesign } from '@/types/textile'

const design = {
  _id: 'design-1',
  title: 'Test Design',
  slug: { current: 'test-design' },
  image: {
    _type: 'image',
    asset: { _ref: 'image-abc123-4000x6000-jpg', _type: 'reference' },
  },
} as TextileDesign

describe('phone lead image', () => {
  it.each([0, 1])('has the gallery image srcset (item %i)', (index) => {
    const gallery = render(
      <MobileGalleryItem design={design} isPriority={index === 0} />
    ).container.querySelector('img')
    const project = render(
      <ImageBlock
        image={{ _key: 'main-image', asset: design.image!, isMainImage: true }}
        index={0}
        isFirst
        projectTitle={design.title}
      />
    ).container.querySelector('img')

    expect(gallery?.srcset).toContain('/_next/image')
    expect(project?.srcset).toBe(gallery?.srcset)
  })
})
