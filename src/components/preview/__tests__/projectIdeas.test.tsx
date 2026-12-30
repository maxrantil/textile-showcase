// ABOUTME: Tests for the project page ideas: rows of photographs, facts and close-up addresses
import { render, screen } from '@testing-library/react'
import type { TextileDesign } from '@/types/textile'
import { closeUpSrc } from '../closeUp'
import { projectFacts } from '../facts'
import { PreviewFacts } from '../PreviewFacts'
import { imageRatio, walkRows } from '../walkRows'

const project: TextileDesign = {
  _id: 'a',
  title: 'Composing Tones',
  slug: { current: 'composing-tones' },
  detailedDescription: 'The long text.',
}

describe('walk through the photographs', () => {
  it('reads proportions from the asset reference', () => {
    expect(imageRatio('image-abc-4000x2000-png')).toBe(2)
    expect(imageRatio(undefined)).toBeCloseTo(4 / 3)
  })

  it('shows every photograph once, in order, and pairs upright neighbours', () => {
    expect(walkRows([0.7, 0.7, 0.7, 1.5, 0.7, 1.5])).toEqual([
      [0],
      [1, 2],
      [3],
      [4],
      [5],
    ])
    expect(walkRows([0.7, 0.7])).toEqual([[0], [1]])
  })
})

describe('facts first', () => {
  it('prefers what is filled in in the Studio over the draft', () => {
    const { facts } = projectFacts('composing-tones', {
      ...project,
      technique: 'From the Studio',
    })
    expect(facts).toContainEqual(['Technique', 'From the Studio'])
    expect(facts.filter(([name]) => name === 'Technique')).toHaveLength(1)
  })

  it('copes with empty Studio fields, which arrive as null', () => {
    const empty = JSON.parse(
      '{"_id":"a","title":"New","materials":null,"dimensions":null}'
    )
    expect(projectFacts('new', empty).facts).toEqual([])
  })

  it('keeps the full text available', () => {
    render(<PreviewFacts project={project} />)
    expect(screen.getByText('The long text.')).toBeInTheDocument()
  })

  it('leaves a project without facts as it is', () => {
    const { container } = render(
      <PreviewFacts
        project={{ _id: 'b', title: 'New', description: 'Coming' }}
      />
    )
    expect(container).toBeEmptyDOMElement()
  })
})

describe('close-ups', () => {
  it('asks for the original behind an optimised address', () => {
    const source =
      'https://cdn.sanity.io/images/p/d/abc-4000x6000.png?h=1200&q=80'
    expect(
      closeUpSrc(
        `/_next/image?url=${encodeURIComponent(source)}&w=828&q=75`,
        'http://localhost'
      )
    ).toBe(
      'https://cdn.sanity.io/images/p/d/abc-4000x6000.png?w=4000&fit=max&q=85&auto=format'
    )
  })

  it('ignores images from anywhere else', () => {
    expect(closeUpSrc('/icon.png', 'http://localhost')).toBeNull()
  })
})
