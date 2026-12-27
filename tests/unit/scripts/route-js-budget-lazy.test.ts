// ABOUTME: Tests how scripts/route-js-budget.mjs measures the chunks public pages load lazily
// ABOUTME: Uses a small fake .next folder; the script itself is run against a real build in CI

import { spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const script = pathToFileURL(
  path.join(process.cwd(), 'scripts/route-js-budget.mjs')
).href

type Manifest = Record<string, { files: string[] }>

// Random bytes do not compress, so a file's gzip size is close to its size here.
function measure(
  manifest: Manifest | null,
  sizesKb: Record<string, number>,
  alreadyLoaded: string[] = []
) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'route-js-'))
  try {
    for (const [file, kb] of Object.entries(sizesKb)) {
      fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true })
      fs.writeFileSync(path.join(dir, file), randomBytes(kb * 1024))
    }
    if (manifest)
      fs.writeFileSync(
        path.join(dir, 'react-loadable-manifest.json'),
        JSON.stringify(manifest)
      )
    const { stdout, stderr, status } = spawnSync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        `import { measureLazyChunks } from ${JSON.stringify(script)}
         const [dir, loaded] = JSON.parse(process.env.INPUT)
         console.log(JSON.stringify(measureLazyChunks(dir, new Set(loaded))))`,
      ],
      {
        env: { ...process.env, INPUT: JSON.stringify([dir, alreadyLoaded]) },
        encoding: 'utf8',
        timeout: 20_000,
      }
    )
    return {
      status,
      stderr,
      result: status === 0 ? JSON.parse(stdout) : undefined,
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}

const vitals = 'static/chunks/1.js'
const studio = 'static/chunks/2.js'
const manifest: Manifest = {
  'lib/web-vitals.ts -> web-vitals': { files: [vitals] },
  'app/studio/[[...tool]]/page.tsx -> next-sanity/studio': { files: [studio] },
  '../node_modules/sanity/lib/index.js -> ./x.js': { files: [studio] },
}

describe('route-js-budget lazily loaded chunks', () => {
  it('counts chunks our own code loads lazily, without the Studio', () => {
    const { result } = measure(manifest, { [vitals]: 3, [studio]: 500 })
    expect(result.files).toEqual([vitals])
    expect(result.gzip / 1024).toBeCloseTo(3, 0)
    expect(result.ok).toBe(true)
  })

  it('fails when a lazily loaded chunk grows past the budget', () => {
    const { result } = measure(manifest, { [vitals]: 30, [studio]: 1 })
    expect(result.gzip / 1024).toBeGreaterThan(29)
    expect(result.ok).toBe(false)
  })

  it('counts a chunk once and leaves out styles and what a route already loads', () => {
    const shared = 'static/chunks/3.js'
    const { result } = measure(
      {
        ...manifest,
        'components/A.tsx -> ./B': {
          files: [vitals, shared, 'static/css/a.css'],
        },
      },
      { [vitals]: 3, [shared]: 40, [studio]: 1, 'static/css/a.css': 40 },
      [shared]
    )
    expect(result.files).toEqual([vitals])
  })

  it('refuses a build it cannot read instead of passing it', () => {
    expect(measure(null, {}).stderr).toMatch(/react-loadable-manifest/)
    // Our own imports, the Studio's at least, are always listed
    const unknown = { 'some-other-format': { files: [vitals] } }
    expect(measure({ '../x -> y': { files: [vitals] } }, {}).status).toBe(1)
    expect(measure(unknown, {}).status).toBe(1)
    // Listed but not on disk
    expect(measure(manifest, { [studio]: 1 }).status).toBe(1)
  })
})
