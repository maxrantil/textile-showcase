// ABOUTME: Guards against replacing Sanity packages with null in client builds (Issue #389)
// The embedded Studio at /studio is client code that needs the real packages

type Rule = { test: RegExp; parser?: { exportsPresence?: string } }
type WebpackConfig = {
  externals?: Record<string, unknown>
  module: { rules: Rule[] }
}
type WebpackFn = (
  config: WebpackConfig,
  ctx: { dev: boolean; isServer: boolean }
) => WebpackConfig

// eslint-disable-next-line @typescript-eslint/no-require-imports
const loadedConfig = require('../../next.config') as { webpack: WebpackFn }

const STUDIO_PACKAGES = [
  'sanity',
  'next-sanity',
  '@sanity/ui',
  '@sanity/icons',
  '@sanity/vision',
  '@sanity/types',
]

describe('next.config webpack externals for client production builds', () => {
  const result = loadedConfig.webpack(
    { module: { rules: [] } },
    { dev: false, isServer: false }
  )
  const externals = (result.externals ?? {}) as Record<string, unknown>

  it.each(STUDIO_PACKAGES)(
    'does not replace %s with null (would crash /studio)',
    (pkg) => {
      expect(externals[pkg]).toBeUndefined()
    }
  )
})

// sanity >= 6.25 uses React.captureOwnerStack, which production React does not
// export; webpack fails the build unless that check is relaxed (Issue #570)
describe('next.config missing-export check', () => {
  const relaxedFor = (file: string) =>
    loadedConfig
      .webpack({ module: { rules: [] } }, { dev: false, isServer: false })
      .module.rules.some(
        (r) => r.parser?.exportsPresence === 'warn' && r.test.test(file)
      )

  it('is a warning for the sanity package', () => {
    expect(relaxedFor('/app/node_modules/sanity/lib/index.js')).toBe(true)
  })

  it.each([
    '/app/src/app/layout.tsx',
    '/app/node_modules/next-sanity/dist/index.js',
    '/app/node_modules/@sanity/vision/lib/index.js',
  ])('stays an error for %s', (file) => {
    expect(relaxedFor(file)).toBe(false)
  })
})

export {}
