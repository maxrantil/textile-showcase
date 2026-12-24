// ABOUTME: Fails when a className uses a Tailwind variant (focus:, hover:, md: ...), which nothing generates (Issue #553)
// Tailwind is installed but not processed (no PostCSS config, no @import "tailwindcss"), so such classes do nothing

import fs from 'node:fs'
import path from 'node:path'

const root = path.join(__dirname, '../..')

function componentFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) return componentFiles(full)
    if (!/\.(tsx|jsx)$/.test(entry.name)) return []
    if (/__tests__|__mocks__|test-utils|\.test\.|\.spec\./.test(full)) return []
    return [full]
  })
}

const VARIANT =
  /(?:^|\s)((?:focus|focus-visible|focus-within|hover|active|disabled|group-hover|peer-focus|dark|sm|md|lg|xl|2xl|motion-safe|motion-reduce):[\w./[\]-]+)/g

function classNameValues(code: string): string[] {
  const values: string[] = []
  for (const m of code.matchAll(/className=(?:"([^"]*)"|'([^']*)'|\{`([^`]*)`\}|\{'([^']*)'\}|\{"([^"]*)"\})/g)) {
    values.push(m[1] ?? m[2] ?? m[3] ?? m[4] ?? m[5] ?? '')
  }
  return values
}

describe('Tailwind variant classes (Issue #553)', () => {
  const files = componentFiles(path.join(root, 'src'))

  it('scans the components', () => {
    expect(files.length).toBeGreaterThan(30)
  })

  it('no className uses a Tailwind variant that is never generated', () => {
    const offenders: string[] = []
    for (const file of files) {
      for (const value of classNameValues(fs.readFileSync(file, 'utf8'))) {
        for (const m of value.matchAll(VARIANT)) {
          offenders.push(`${path.relative(root, file)}: ${m[1]}`)
        }
      }
    }
    expect(offenders).toEqual([])
  })
})
