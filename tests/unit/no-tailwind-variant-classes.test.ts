// ABOUTME: Guards against Tailwind creeping back: no Tailwind packages or config (Issue #558), and no className
// ABOUTME: using a Tailwind variant (focus:, hover:, md: ...) that nothing would generate (Issue #553)
// All styling is plain CSS (src/styles/**, CSS modules); Tailwind was installed but never processed, then removed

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
  for (const m of code.matchAll(
    /className=(?:"([^"]*)"|'([^']*)'|\{`([^`]*)`\}|\{'([^']*)'\}|\{"([^"]*)"\})/g
  )) {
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

describe('Tailwind is not installed (Issue #558)', () => {
  const pkg = JSON.parse(
    fs.readFileSync(path.join(root, 'package.json'), 'utf8')
  ) as {
    dependencies?: Record<string, string>
    devDependencies?: Record<string, string>
  }
  const deps = { ...pkg.dependencies, ...pkg.devDependencies }

  it('package.json lists no Tailwind package', () => {
    expect(Object.keys(deps).filter((name) => /tailwind/i.test(name))).toEqual(
      []
    )
  })

  it('there is no tailwind.config file', () => {
    const configs = fs
      .readdirSync(root)
      .filter((name) => /^tailwind\.config\./.test(name))
    expect(configs).toEqual([])
  })

  it('<body> carries none of the Tailwind utilities that had no CSS', () => {
    const layout = fs.readFileSync(
      path.join(root, 'src/app/layout.tsx'),
      'utf8'
    )
    const body = layout.match(/<body[^>]*>/)?.[0] ?? ''
    expect(body).not.toMatch(/\b(bg-white|font-sans|antialiased)\b/)
  })
})
