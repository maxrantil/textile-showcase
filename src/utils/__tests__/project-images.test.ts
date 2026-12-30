// ABOUTME: Tests for the image list of a project page: the cover first, then the gallery
// Covers a gallery that also holds the cover, a missing cover and a missing gallery

import { getProjectImages } from '../project-images'

const ref = (id: string) => `image-${id}-1200x900-jpg`
const cover = { asset: { _ref: ref('cover'), _type: 'reference' as const } }
const galleryImage = (id: string) => ({
  _key: id,
  asset: { _ref: ref(id), _type: 'reference' },
  caption: `Caption ${id}`,
})

const keys = (images: { _key: string }[]) => images.map((img) => img._key)

describe('getProjectImages', () => {
  it('puts the cover before the gallery images', () => {
    const images = getProjectImages(
      cover,
      [galleryImage('a'), galleryImage('b')],
      'Salt'
    )

    expect(keys(images)).toEqual(['main-image', 'a', 'b'])
    expect(images[0]).toMatchObject({
      asset: cover,
      caption: 'Salt',
      isMainImage: true,
    })
    expect(images[1]).toMatchObject({
      caption: 'Caption a',
      isMainImage: false,
    })
  })

  it('does not repeat the cover when the gallery also holds it', () => {
    const images = getProjectImages(
      cover,
      [galleryImage('a'), galleryImage('cover'), galleryImage('b')],
      'Composing Tones'
    )

    expect(keys(images)).toEqual(['main-image', 'a', 'b'])
  })

  it('recognises the cover when a gallery image wraps its reference', () => {
    const images = getProjectImages(
      cover,
      [{ _key: 'wrapped', asset: cover }, galleryImage('a')],
      'Salt'
    )

    expect(keys(images)).toEqual(['main-image', 'a'])
  })

  it('keeps gallery images that have no reference', () => {
    const images = getProjectImages(
      { url: 'cover.jpg' },
      [{ _key: 'a', asset: { url: 'a.jpg' } }],
      'Salt'
    )

    expect(keys(images)).toEqual(['main-image', 'a'])
  })

  it('shows only the cover without a gallery', () => {
    expect(keys(getProjectImages(cover, undefined, 'Salt'))).toEqual([
      'main-image',
    ])
  })

  it('shows the whole gallery without a cover', () => {
    const images = getProjectImages(undefined, [galleryImage('a')], 'Salt')

    expect(keys(images)).toEqual(['a'])
  })
})
