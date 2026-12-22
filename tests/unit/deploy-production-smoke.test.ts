// ABOUTME: Checks that the production smoke tests wait for conditions, not fixed sleeps
// ABOUTME: and run in parallel against production with GET requests only (Issue #524)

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
  .find((l) => l.includes('npx playwright test tests/e2e/production-smoke.spec.ts'))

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
