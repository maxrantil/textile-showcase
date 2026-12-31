// ABOUTME: Server-side fetch of the photograph published for the About page in the Studio
// Kept out of page.tsx, like the project page's data, so the page imports nothing from Sanity

import { resilientFetch } from '@/sanity/dataFetcher'
import { queries } from '@/sanity/queries'
import type { ImageSource } from '@/types/textile'

// The statement does not depend on the photograph, so one short try: when
// Sanity is slow, the page is shown without it
export async function getAboutPhoto(): Promise<ImageSource | null> {
  const page = await resilientFetch<{ photo?: ImageSource | null }>(
    queries.getAboutPage,
    {},
    { retries: 0, timeout: 3000, cacheTTL: 300000 }
  )
  return page?.photo?.asset ? page.photo : null
}
