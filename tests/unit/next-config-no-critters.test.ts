// ABOUTME: Guards against re-adding optimizeCss/critters, which Next only runs for Pages Router pages (Issue #537)
// Every page here is App Router, so they changed no HTML and only kept vulnerable domutils in production

// eslint-disable-next-line @typescript-eslint/no-require-imports
const loadedConfig = require('../../next.config') as {
  experimental?: Record<string, unknown>
}
// eslint-disable-next-line @typescript-eslint/no-require-imports
const pkg = require('../../package.json') as {
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
}

describe('critical CSS inlining (critters)', () => {
  it('leaves experimental.optimizeCss off', () => {
    expect(loadedConfig.experimental?.optimizeCss).toBeUndefined()
  })

  it('does not depend on critters', () => {
    expect(pkg.dependencies?.critters).toBeUndefined()
    expect(pkg.devDependencies?.critters).toBeUndefined()
  })
})
