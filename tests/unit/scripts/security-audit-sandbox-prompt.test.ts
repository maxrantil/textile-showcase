// ABOUTME: Checks the audit harness's SANDBOX prompt block never sends root agents to read target-written scratch files
// ABOUTME: Target code can plant symlinks in scratch; a host-side read as root would follow them out of the sandbox

import fs from 'node:fs'
import path from 'node:path'

const source = fs.readFileSync(
  path.join(process.cwd(), 'scripts/security-audit/build-prompts.py'),
  'utf8'
)
const start = source.indexOf('SANDBOX = """')
const sandboxBlock = source.slice(start, source.indexOf('"""', start + 13))

describe('security-audit SANDBOX prompt block', () => {
  it('exists in build-prompts.py', () => {
    expect(start).toBeGreaterThan(-1)
    expect(sandboxBlock.length).toBeGreaterThan(100)
  })

  it('does not tell agents to have target code write output files they then read from the host', () => {
    expect(sandboxBlock).not.toMatch(/--outputFile/)
    expect(sandboxBlock).not.toMatch(/Capture output to a file in scratch/)
  })

  it('forbids host-side reads of target-written scratch entries', () => {
    expect(sandboxBlock).toMatch(
      /Never read, list-follow, copy or open target-written scratch entries from the host/
    )
    expect(sandboxBlock).toMatch(/stdout/)
  })
})
