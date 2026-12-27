#!/usr/bin/env node
// ABOUTME: Enforces JavaScript budgets against a production build: per route, and for chunks loaded lazily
// Starts `next start`, loads each route and sums gzipped size of the module scripts its HTML references;
// lazily loaded chunks come from the build's list of dynamic imports

import { spawn } from 'node:child_process'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import zlib from 'node:zlib'

const require = createRequire(import.meta.url)

const PORT = Number(process.env.BUDGET_PORT || 3999)
const BASE = `http://127.0.0.1:${PORT}`
const NEXT_DIR = path.join(process.cwd(), '.next')

/** Gzipped first-load JS allowed per public route */
const BUDGET_GZIP_KB = Number(process.env.ROUTE_JS_BUDGET_KB || 250)

/** Gzipped JS all public pages together may load lazily, after the route's own scripts */
const LAZY_BUDGET_GZIP_KB = Number(process.env.LAZY_JS_BUDGET_KB || 10)

// Content routes visitors load. /studio (Sanity Studio) is intentionally excluded.
const ROUTES = ['/', '/about', '/contact', '/projects', '/project/budget-check']

const SCRIPT_TAG = /<script\b[^>]*>/gi
const SRC_ATTR = /\bsrc="([^"]+\.js)"/i

/** Module scripts referenced by the HTML; nomodule polyfills are skipped by modern browsers */
function scriptsIn(html) {
  const files = new Set()
  for (const tag of html.match(SCRIPT_TAG) || []) {
    if (/\bnomodule\b/i.test(tag)) continue
    const src = tag.match(SRC_ATTR)?.[1]
    if (src?.startsWith('/_next/')) files.add(src.replace(/^\/_next\//, ''))
  }
  return [...files]
}

function measure(files, nextDir = NEXT_DIR) {
  let raw = 0
  let gzip = 0
  for (const file of files) {
    const fullPath = path.join(nextDir, file)
    if (!fs.existsSync(fullPath)) continue
    const content = fs.readFileSync(fullPath)
    raw += content.length
    gzip += zlib.gzipSync(content, { level: 9 }).length
  }
  return { raw, gzip }
}

/**
 * Chunks our own code loads with a dynamic import, leaving out the Studio and files a route already loads.
 * A chunk that a package in node_modules loads lazily by itself is not included: the build does not say
 * which pages it belongs to, and nearly all of them are the Studio's.
 */
export function measureLazyChunks(nextDir, loadedFiles) {
  // Keys look like "lib/web-vitals.ts -> web-vitals", relative to src/
  const manifest = JSON.parse(
    fs.readFileSync(path.join(nextDir, 'react-loadable-manifest.json'), 'utf8')
  )
  const own = Object.keys(manifest).filter(
    (key) => key.includes(' -> ') && !key.startsWith('../')
  )
  if (own.length === 0) {
    throw new Error(
      'No dynamic imports from src/ in react-loadable-manifest.json; has its format changed?'
    )
  }
  const files = new Set()
  for (const key of own) {
    if (key.startsWith('app/studio/')) continue
    for (const file of manifest[key].files) {
      if (file.endsWith('.js') && !loadedFiles.has(file)) files.add(file)
    }
  }
  for (const file of files) {
    if (!fs.existsSync(path.join(nextDir, file))) {
      throw new Error(`Lazily loaded chunk not found: ${file}`)
    }
  }
  const { raw, gzip } = measure([...files], nextDir)
  return {
    files: [...files],
    raw,
    gzip,
    ok: gzip / 1024 <= LAZY_BUDGET_GZIP_KB,
  }
}

async function waitForServer(timeoutMs = 60_000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${BASE}/robots.txt`)
      if (res.ok) return
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 500))
  }
  throw new Error(`next start did not respond on port ${PORT}`)
}

async function main() {
  if (!fs.existsSync(path.join(NEXT_DIR, 'BUILD_ID'))) {
    console.error('❌ No production build found. Run `npm run build` first.')
    process.exit(1)
  }

  const server = spawn(
    process.execPath,
    [require.resolve('next/dist/bin/next'), 'start', '-p', String(PORT)],
    { stdio: 'ignore', env: { ...process.env, NODE_ENV: 'production' } }
  )

  let failed = false
  let largest = { route: '', gzipKb: 0 }
  const loadedFiles = new Set()
  try {
    await waitForServer()
    console.log(`📦 Route JS budget: ${BUDGET_GZIP_KB}KB gzip per route\n`)

    for (const route of ROUTES) {
      const html = await (await fetch(`${BASE}${route}`)).text()
      const files = scriptsIn(html)
      for (const file of files) loadedFiles.add(file)
      const { raw, gzip } = measure(files)
      const gzipKb = gzip / 1024
      if (gzipKb > largest.gzipKb) largest = { route, gzipKb }
      const ok = gzipKb <= BUDGET_GZIP_KB
      if (!ok) failed = true
      console.log(
        `${ok ? '✅' : '❌'} ${route.padEnd(24)} ${String(files.length).padStart(3)} scripts  ` +
          `${(raw / 1024).toFixed(0).padStart(5)}KB raw  ${gzipKb.toFixed(0).padStart(4)}KB gzip`
      )
    }
  } finally {
    server.kill()
  }

  const lazy = measureLazyChunks(NEXT_DIR, loadedFiles)
  if (!lazy.ok) failed = true
  const lazyKb = (lazy.gzip / 1024).toFixed(1)
  console.log(
    `\n${lazy.ok ? '✅' : '❌'} Loaded lazily: ${lazy.files.length} chunks, ` +
      `${lazyKb}KB gzip (budget ${LAZY_BUDGET_GZIP_KB}KB)`
  )

  // Shown in the performance summary comment on the PR
  if (process.env.GITHUB_OUTPUT) {
    fs.appendFileSync(
      process.env.GITHUB_OUTPUT,
      `largest-route=${largest.route} ${largest.gzipKb.toFixed(0)}KB of ${BUDGET_GZIP_KB}KB\n` +
        `lazy=${lazyKb}KB of ${LAZY_BUDGET_GZIP_KB}KB\n`
    )
  }

  if (failed) {
    console.error('\n❌ JavaScript budget exceeded')
    process.exit(1)
  }
  console.log('\n✅ All JavaScript within budget')
}

// Only when run as a script, so the tests can import measureLazyChunks
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main().catch((error) => {
    console.error(error)
    process.exit(1)
  })
}
