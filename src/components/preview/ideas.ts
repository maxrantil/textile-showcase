// ABOUTME: The eight design ideas of the preview build and which of them are switched on
// ABOUTME: Only used when NEXT_PUBLIC_DESIGN_PREVIEW is "true"; the public site never renders any of it

export const DESIGN_PREVIEW = process.env.NEXT_PUBLIC_DESIGN_PREVIEW === 'true'

export const IDEAS_COOKIE = 'design-ideas'

const PROJECT = '/project/composing-tones'

/** `page` is where the idea shows best; stepping to the idea opens it */
export const IDEAS = [
  { id: 1, name: 'A colour pair for every project', page: '/' },
  { id: 2, name: 'Larger type with more character', page: '/' },
  { id: 3, name: 'A walk through the photographs', page: PROJECT },
  { id: 4, name: 'Facts first, then the text', page: `${PROJECT}#facts` },
  {
    id: 5,
    name: 'End on the next project',
    page: `${PROJECT}#next-project`,
  },
  { id: 6, name: 'Close-ups', page: PROJECT },
  { id: 7, name: 'A photograph on About', page: '/about' },
  { id: 8, name: 'A bolder contact page', page: '/contact' },
]

export const ALL_IDEAS = IDEAS.map((idea) => idea.id)

/** Reads "1 5 8"; anything that is not an idea is left out */
export function parseIdeas(value: string | undefined | null): number[] {
  const wanted = new Set((value ?? '').split(/[^0-9]+/).map(Number))
  return ALL_IDEAS.filter((id) => wanted.has(id))
}
