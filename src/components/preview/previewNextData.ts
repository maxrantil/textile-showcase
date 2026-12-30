// ABOUTME: Idea 5: the project after this one in gallery order, with its photograph; the last leads to the first
import type { TextileDesign } from '@/types/textile'

export async function getPreviewNext(
  slug: string
): Promise<TextileDesign | undefined> {
  const [{ queries }, { resilientFetch }] = await Promise.all([
    import('@/sanity/queries'),
    import('@/sanity/dataFetcher'),
  ])
  const designs = await resilientFetch<TextileDesign[]>(
    queries.getDesignsForHome,
    {},
    { retries: 3, timeout: 8000, cache: true, cacheTTL: 300000 }
  )
  if (!designs || designs.length < 2) return undefined
  const index = designs.findIndex((design) => design.slug?.current === slug)
  if (index === -1) return undefined
  return designs[(index + 1) % designs.length]
}
