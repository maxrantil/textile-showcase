// ABOUTME: Idea 4: a one-line description and facts per project, drafted from the texts already on the site
// ABOUTME: Drafts for Ida to check; fields filled in in the Studio come first

import type { TextileDesign } from '@/types/textile'

interface Draft {
  line: string
  facts: [name: string, value: string][]
}

const DRAFTS: Record<string, Draft> = {
  'composing-tones': {
    line: 'Room dividers knitted from the music of the trio Hvalfugl.',
    facts: [
      ['Materials', 'Steel and silk thread, cardboard'],
      ['Technique', 'STOLL industrial knitting, laser cutting, yarn mending'],
      [
        'Colours',
        'Pink and orange for the guitar, blue and golden brown for the bass, grey and mint for the piano',
      ],
    ],
  },
  'embracing-light-through-textile-facades': {
    line: 'Textiles set into wooden constructions, made to play with light.',
    facts: [
      ['Materials', 'Embedded textile, wood'],
      ['Light', 'Sunlight by day, lit up at night'],
    ],
  },
  'what-if-the-future-is-made-of-salt': {
    line: 'A knitted garment with salt crystals grown into it.',
    facts: [
      ['Materials', 'Knitted panels, salt crystals'],
      ['Technique', 'Knitting, crystal growing'],
      ['Form', 'Unisex garment in greens'],
    ],
  },
  'a-vivid-world-of-color-combinations': {
    line: 'Pleated knitwear made on vintage Stoll machines.',
    facts: [['Technique', 'Pleating on analog knitting machines']],
  },
}

export function projectFacts(slug: string | undefined, project: TextileDesign) {
  const draft = slug ? DRAFTS[slug] : undefined
  const { dimensions } = project
  const fromStudio: [string, string | null | undefined][] = [
    ['Materials', project.materials?.join(', ')],
    ['Technique', project.technique],
    [
      'Dimensions',
      dimensions && typeof dimensions === 'object'
        ? `${dimensions.width} × ${dimensions.height} ${dimensions.unit ?? ''}`.trim()
        : dimensions,
    ],
    ['Shown at', project.exhibitions],
    ['Credits', project.credits],
  ]
  const facts = new Map(draft?.facts)
  for (const [name, value] of fromStudio) {
    if (value) facts.set(name, value)
  }
  return { line: draft?.line, facts: [...facts] }
}
