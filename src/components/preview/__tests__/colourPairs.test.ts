// ABOUTME: Tests that every colour pair is readable and that project addresses are recognised
import { COLOUR_PAIRS, slugFromPath } from '../colourPairs'

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255
    return channel <= 0.03928
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

describe('colour pairs', () => {
  it.each(Object.entries(COLOUR_PAIRS))('%s is readable', (_, pair) => {
    const [dark, light] = [luminance(pair.page), luminance(pair.text)].sort(
      (a, b) => a - b
    )
    expect((light + 0.05) / (dark + 0.05)).toBeGreaterThanOrEqual(4.5)
  })

  it('finds the project in an address', () => {
    expect(slugFromPath('/project/composing-tones#facts')).toBe(
      'composing-tones'
    )
    expect(slugFromPath('/about')).toBeUndefined()
  })
})
