// ABOUTME: Idea 3: arranges a project's photographs into rows for a walk down the page

/** Width divided by height, from an asset reference such as image-{id}-4000x6000-png */
export function imageRatio(ref: string | undefined): number {
  const size = ref?.match(/-(\d+)x(\d+)-[a-z0-9]+$/i)
  return size ? Number(size[1]) / Number(size[2]) : 4 / 3
}

/**
 * The first photograph gets its own row, beside the title. After that two
 * upright ones that follow each other share a row; the rest stand alone.
 */
export function walkRows(ratios: number[]): number[][] {
  const rows: number[][] = []
  for (let index = 0; index < ratios.length; index++) {
    const isPair = index > 0 && ratios[index] < 1 && ratios[index + 1] < 1
    rows.push(isPair ? [index, index + 1] : [index])
    if (isPair) index++
  }
  return rows
}
