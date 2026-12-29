// ABOUTME: Fetches the previous and next project pages ahead of a click on their buttons
// The buttons navigate with router.push, so unlike a <Link> they prefetch nothing themselves

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export function usePrefetchProjects(...slugs: (string | undefined)[]) {
  const router = useRouter()
  const paths = slugs
    .filter(Boolean)
    .map((slug) => `/project/${slug}`)
    .join(' ')

  useEffect(() => {
    if (!paths) return
    const prefetch = () => {
      for (const path of paths.split(' ')) {
        // The whole page; the default prefetch stops at a loading.tsx, which we do not have
        router.prefetch(path, { kind: 'full' })
      }
    }

    // After the page's own images, so it never competes with the first one
    if (document.readyState === 'complete') {
      prefetch()
      return
    }
    window.addEventListener('load', prefetch, { once: true })
    return () => window.removeEventListener('load', prefetch)
  }, [router, paths])
}
