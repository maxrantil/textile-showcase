// ABOUTME: Fails if Jest's DOM is older than jsdom 29 or any parse5 in package-lock.json is < 8.1.1 (Issue #542)
// GHSA-wp8c-jm64-5g84: parse5 >=7.0.0 <8.1.1; jest-environment-jsdom 30.5.2 pins jsdom 26, which pulls parse5 7

// eslint-disable-next-line @typescript-eslint/no-require-imports
const lockfile = require('../../package-lock.json') as {
  packages: Record<string, { version?: string }>
}

function isVulnerableParse5(version: string): boolean {
  const [major, minor, patch] = version.split('.').map((part) => parseInt(part))
  if (major !== 8) return major === 7
  return minor === 0 || (minor === 1 && patch < 1)
}

describe('Jest jsdom test environment', () => {
  it('runs tests in jsdom 29 or later', () => {
    const match = navigator.userAgent.match(/jsdom\/(\d+)\./)
    expect(match).not.toBeNull()
    expect(parseInt((match as RegExpMatchArray)[1])).toBeGreaterThanOrEqual(29)
  })

  it('resolves no parse5 affected by GHSA-wp8c-jm64-5g84, dev dependencies included', () => {
    const vulnerable = Object.entries(lockfile.packages)
      .filter(([path]) => /(^|\/)node_modules\/parse5$/.test(path))
      .map(([path, entry]) => `${path}@${entry.version}`)
      .filter((copy) => isVulnerableParse5(copy.split('@').pop() as string))
    expect(vulnerable).toEqual([])
  })
})
