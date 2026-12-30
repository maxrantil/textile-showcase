// ABOUTME: The design ideas kept in the preview build (4 to 7 of eight) and which of them are switched on
// ABOUTME: Only used when NEXT_PUBLIC_DESIGN_PREVIEW is "true"; the public site never renders any of it

export const DESIGN_PREVIEW = process.env.NEXT_PUBLIC_DESIGN_PREVIEW === 'true'

export const IDEAS_COOKIE = 'design-ideas'

const PROJECT = '/project/composing-tones'

/** `page` is where the idea shows best; stepping to the idea opens it */
export const IDEAS = [
  { id: 4, name: 'Facts first, then the text', page: `${PROJECT}#facts` },
  {
    id: 5,
    name: 'End on the next project',
    page: `${PROJECT}#next-project`,
  },
  { id: 6, name: 'Close-ups', page: PROJECT },
  { id: 7, name: 'A photograph on About', page: '/about' },
]

export const ALL_IDEAS = IDEAS.map((idea) => idea.id)

/** Reads "1 5 8"; anything that is not an idea is left out */
export function parseIdeas(value: string | undefined | null): number[] {
  const wanted = new Set((value ?? '').split(/[^0-9]+/).map(Number))
  return ALL_IDEAS.filter((id) => wanted.has(id))
}
