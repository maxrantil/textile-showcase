// ABOUTME: Fails if a production dependency in package-lock.json resolves domutils <= 4.0.2 (Issue #540)
// GHSA-42h4-gpjh-8xhf and GHSA-67qx-9g9r-35qr: fixed only in 4.1.x, once excepted in .github/audit-exceptions.json

// eslint-disable-next-line @typescript-eslint/no-require-imports
const lock = require('../../package-lock.json') as {
  packages: Record<string, { version?: string; dev?: boolean }>
}

function isVulnerable(version: string): boolean {
  const [major, minor, patch] = version.split('.').map((part) => parseInt(part))
  if (major !== 4) return major < 4
  return minor === 0 && patch <= 2
}

describe('domutils in production dependencies', () => {
  const productionCopies = Object.entries(lock.packages)
    .filter(
      ([path, entry]) =>
        /(^|\/)node_modules\/domutils$/.test(path) && !entry.dev
    )
    .map(([path, entry]) => `${path}@${entry.version}`)

  it('resolves no domutils <= 4.0.2 outside dev-only packages', () => {
    const vulnerable = productionCopies.filter((copy) =>
      isVulnerable(copy.split('@').pop() as string)
    )
    expect(vulnerable).toEqual([])
  })
})
