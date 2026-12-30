// ABOUTME: Idea 1: a page colour and a text colour for every project, chosen by eye from the textile
// ABOUTME: Placeholders until Ida picks the real ones; each pair must reach WCAG AA (4.5:1)

export interface ColourPair {
  page: string
  text: string
}

export const COLOUR_PAIRS: Record<string, ColourPair> = {
  'composing-tones': { page: '#cfe0e6', text: '#5a1730' },
  'embracing-light-through-textile-facades': {
    page: '#b9b79c',
    text: '#2b2417',
  },
  'what-if-the-future-is-made-of-salt': { page: '#a9d3a0', text: '#123d22' },
  'crimson-reed-meets-pine-green': { page: '#1f5a3c', text: '#ffc2bd' },
  'a-vivid-world-of-color-combinations': { page: '#2f4fb5', text: '#f2e93b' },
}

/** The project a link or page address belongs to */
export const slugFromPath = (path: string | null | undefined) =>
  path?.match(/\/project\/([^/?#]+)/)?.[1]
