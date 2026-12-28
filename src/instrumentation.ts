// ABOUTME: Next.js calls register() once when a server starts
// Starts the image cache warmer where WARM_IMAGE_CACHE is set (production, in ecosystem.config.js)

export async function register() {
  if (
    process.env.NEXT_RUNTIME === 'nodejs' &&
    process.env.WARM_IMAGE_CACHE === 'true'
  ) {
    const { startImageCacheWarmer } = await import('@/lib/imageCacheWarmer')
    startImageCacheWarmer(`http://127.0.0.1:${process.env.PORT ?? 3000}`)
  }
}
