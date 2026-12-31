// ABOUTME: Writes a project's dimensions as text; the Studio saves text, older data can hold width and height
// Shared by the facts and by the layout of projects without "In one line"

import type { TextileDesign } from '@/types/textile'

export const formatDimensions = (
  dimensions: NonNullable<TextileDesign['dimensions']>
): string => {
  if (typeof dimensions === 'string') return dimensions

  const { width, height, unit = '' } = dimensions
  return `${width}${unit} × ${height}${unit}`
}
