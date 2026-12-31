// ABOUTME: Tests for facts first: a project with "In one line" filled in shows that line and its facts before the text
// Projects without the line keep the layout covered by MobileProjectDetails.test.tsx

import { render, screen } from '@testing-library/react'
import { ProjectDetails } from '../ProjectDetails'
import type { TextileDesign } from '@/types/textile'

const project: TextileDesign = {
  _id: 'a',
  title: 'Composing Tones',
  year: 2025,
  oneLine: 'Room dividers knitted from music.',
  description: 'The short text.',
  detailedDescription: 'The long text.',
}

describe.each(['desktop', 'mobile'] as const)(
  'ProjectDetails, facts first (%s)',
  (classPrefix) => {
    const show = (changes: Partial<TextileDesign> = {}) =>
      render(
        <ProjectDetails
          project={{ ...project, ...changes }}
          classPrefix={classPrefix}
        />
      )

    it('shows the line, then the facts, then the full text', () => {
      const { container } = show({ materials: 'Steel and silk thread' })

      const text = container.textContent!
      const order = [
        'Room dividers knitted from music.',
        'Steel and silk thread',
        'Read the full text',
        'The short text.',
        'The long text.',
      ].map((part) => text.indexOf(part))
      expect(order).not.toContain(-1)
      expect(order).toEqual([...order].sort((a, b) => a - b))
    })

    it('keeps the full text in the page, closed until it is asked for', () => {
      show()

      const details = screen.getByText('Read the full text').closest('details')!
      expect(details.open).toBe(false)
      expect(details).toContainElement(screen.getByText('The short text.'))
      expect(details).toContainElement(screen.getByText('The long text.'))
      // Once each
      expect(screen.getAllByText('The long text.')).toHaveLength(1)
    })

    it('has no "Read the full text" when there is no text', () => {
      show({ description: undefined, detailedDescription: undefined })

      expect(screen.queryByText('Read the full text')).not.toBeInTheDocument()
    })

    it('shows no list when no fact is filled in; empty fields arrive as null', () => {
      show(
        JSON.parse(
          '{"materials":null,"technique":null,"dimensions":null,"exhibitions":null,"credits":null,"availability":null}'
        )
      )

      expect(document.querySelector('dl')).toBeNull()
    })

    it('leaves a project without the line as it is, whatever facts it has', () => {
      show({ oneLine: undefined, technique: 'Pleating' })

      expect(screen.getByText('Details')).toBeInTheDocument()
      expect(screen.queryByText('Read the full text')).not.toBeInTheDocument()
      expect(document.querySelector('dl')).toBeNull()
    })
  }
)

describe('ProjectDetails facts', () => {
  it('lists every field that is filled in, in a fixed order', () => {
    render(
      <ProjectDetails
        classPrefix="desktop"
        project={{
          ...project,
          availability: 'Sold',
          credits: 'Photographs by Jane Doe',
          exhibitions: '3daysofdesign 2025',
          dimensions: { width: 100, height: 150, unit: 'cm' },
          technique: 'Knitting',
          materials: 'Silk',
          careInstructions: 'Dust it',
        }}
      />
    )

    const terms = [...document.querySelectorAll('dt')].map((term) => [
      term.textContent,
      term.nextElementSibling?.textContent,
    ])
    expect(terms).toEqual([
      ['Materials', 'Silk'],
      ['Technique', 'Knitting'],
      ['Dimensions', '100cm × 150cm'],
      ['Exhibitions', '3daysofdesign 2025'],
      ['Credits', 'Photographs by Jane Doe'],
      ['Availability', 'Sold'],
    ])
    // Shown once, not again under the older headings
    expect(screen.queryByText('Details')).not.toBeInTheDocument()
    expect(screen.queryByText('Additional Information')).not.toBeInTheDocument()
    expect(screen.getByText('Dust it')).toBeInTheDocument()
  })
})
