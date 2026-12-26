// ABOUTME: Checks that the production smoke tests wait for conditions, not fixed sleeps
// ABOUTME: and run in parallel against production with GET requests only (Issue #524, #529)

import fs from 'node:fs'
import path from 'node:path'

const specText = fs.readFileSync(
  path.join(process.cwd(), 'tests/e2e/production-smoke.spec.ts'),
  'utf8'
)
const workflowText = fs.readFileSync(
  path.join(process.cwd(), '.github/workflows/production-deploy.yml'),
  'utf8'
)

// Code only: comments may mention what the spec deliberately avoids
const specCode = specText
  .split('\n')
  .filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l))
  .join('\n')

const smokeCommand = workflowText
  .split('\n')
  .find((l) =>
    l.includes('npx playwright test tests/e2e/production-smoke.spec.ts')
  )

describe('production smoke tests (Issue #524)', () => {
  it('has no fixed sleeps', () => {
    expect(specCode).not.toMatch(/waitForTimeout\s*\(/)
  })

  it('waits for the analytics script response and tag instead', () => {
    expect(specCode).toMatch(/waitForResponse\s*\(/)
    expect(specCode).toMatch(/toBeAttached\s*\(/)
  })

  it('only sends GET requests to production (never POST to /api/contact)', () => {
    expect(specCode).not.toMatch(/\.(post|put|patch|delete|fetch)\s*\(/)
    expect(specCode).not.toMatch(/method:\s*['"](POST|PUT|PATCH|DELETE)/i)
    expect(specCode).not.toMatch(/api\/contact/)
  })

  it('runs in the deploy workflow with 3 workers', () => {
    expect(smokeCommand).toBeDefined()
    expect(smokeCommand).toMatch(/--workers=3\b/)
  })

  it('still runs in Chrome and Firefox', () => {
    expect(smokeCommand).toContain('--project="Desktop Chrome"')
    expect(smokeCommand).toContain('--project="Desktop Firefox"')
  })
})

// The smoke step, from its name to the next step
const smokeStep = (() => {
  const lines = workflowText.split('\n')
  const start = lines.findIndex((l) =>
    /- name: Run production smoke tests/.test(l)
  )
  const rest = lines.slice(start + 1)
  const end = rest.findIndex((l) => /^\s*- (name|uses):/.test(l))
  return start < 0
    ? ''
    : lines.slice(start, start + 1 + (end < 0 ? rest.length : end)).join('\n')
})()

describe('production smoke step base URL (Issue #529)', () => {
  const specUrl = specText.match(/const PRODUCTION_URL = '([^']+)'/)?.[1]

  it('sets E2E_BASE_URL so Playwright starts no dev server', () => {
    expect(smokeStep).toMatch(/^\s+E2E_BASE_URL:/m)
  })

  it('points E2E_BASE_URL at the URL the spec tests', () => {
    expect(specUrl).toBe('https://idaromme.dk')
    const envUrl = smokeStep.match(/^\s+E2E_BASE_URL:\s*['"]?([^'"\s]+)/m)?.[1]
    expect(envUrl).toBe(specUrl)
  })
})
