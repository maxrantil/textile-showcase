// ABOUTME: Fails when a global stylesheet styles a class that no source file renders (Issue #554)
// A class is used if its name appears as a token in non-test src/ code; `${p}-x` templates render mobile-x and desktop-x

import fs from 'node:fs'
import path from 'node:path'
import postcss from 'postcss'

const root = path.join(__dirname, '../..')

function globalStylesheets(): string[] {
  const files: string[] = []
  const add = (file: string) => {
    if (files.includes(file) || !fs.existsSync(file)) return
    files.push(file)
    const css = fs.readFileSync(file, 'utf8')
    for (const m of css.matchAll(/@import\s+(?:url\()?['"]([^'"]+)['"]/g)) {
      add(path.resolve(path.dirname(file), m[1]))
    }
  }
  add(path.join(root, 'src/app/globals.css'))
  // Read through fs at build time (critical) or loaded by deferred-css-loader at runtime
  add(path.join(root, 'src/styles/critical/critical.css'))
  add(path.join(root, 'src/styles/critical/deferred.css'))
  add(path.join(root, 'public/styles/critical/deferred.css'))
  return files
}

function sourceFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) return sourceFiles(full)
    if (!/\.(tsx?|jsx?|mjs)$/.test(entry.name)) return []
    if (/__tests__|__mocks__|test-utils|\.test\.|\.spec\./.test(full)) return []
    return [full]
  })
}

const tokens = new Set<string>()
const templateSuffixes = new Set<string>()
for (const file of sourceFiles(path.join(root, 'src'))) {
  const code = fs.readFileSync(file, 'utf8')
  for (const m of code.matchAll(/[A-Za-z_][\w-]*/g)) tokens.add(m[0])
  for (const m of code.matchAll(/\}(-[\w-]+)/g)) templateSuffixes.add(m[1])
}

const isRendered = (cls: string) => {
  if (tokens.has(cls)) return true
  const layout = cls.match(/^(mobile|desktop)(-.+)$/)
  return Boolean(layout && templateSuffixes.has(layout[2]))
}

const classesIn = (selector: string) =>
  [
    ...selector
      .replace(/:not\([^)]*\)/g, '')
      .replace(/\[[^\]]*\]/g, '')
      .matchAll(/\.(-?[A-Za-z_][\w-]*)/g),
  ].map((m) => m[1])

describe('global CSS (Issue #554)', () => {
  const stylesheets = globalStylesheets()

  it('finds the global stylesheets', () => {
    expect(stylesheets.length).toBeGreaterThan(20)
  })

  it.each(stylesheets.map((f) => path.relative(root, f)))(
    '%s only styles classes that are rendered',
    (rel) => {
      const unused = new Set<string>()
      postcss
        .parse(fs.readFileSync(path.join(root, rel), 'utf8'))
        .walkRules((rule) => {
          if (
            rule.parent?.type === 'atrule' &&
            /keyframes/i.test((rule.parent as postcss.AtRule).name)
          )
            return
          for (const selector of rule.selectors) {
            for (const cls of classesIn(selector))
              if (!isRendered(cls)) unused.add(cls)
          }
        })
      expect([...unused].sort()).toEqual([])
    }
  )

  it('keeps the two deferred.css copies identical', () => {
    expect(
      fs.readFileSync(
        path.join(root, 'public/styles/critical/deferred.css'),
        'utf8'
      )
    ).toBe(
      fs.readFileSync(
        path.join(root, 'src/styles/critical/deferred.css'),
        'utf8'
      )
    )
  })
})
