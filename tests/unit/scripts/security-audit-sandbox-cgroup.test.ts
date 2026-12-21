// ABOUTME: Checks the audit sandbox refuses to start target code when its memory/process cgroup cannot be set up
// ABOUTME: Without this, a failed cgroup step silently drops the 3 GiB memory and 512-process caps

import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const script = path.join(
  process.cwd(),
  'scripts/security-audit/run-sandboxed.sh'
)

// Stub findmnt (scratch looks like a tmpfs), mkdir (succeeds or fails on demand)
// and unshare (records that target code would have been launched).
function runWithStubs(mkdirExit: number) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sbx-cgroup-'))
  const bin = path.join(dir, 'bin')
  const marker = path.join(dir, 'unshare-reached')
  fs.mkdirSync(bin)
  const stub = (name: string, body: string) =>
    fs.writeFileSync(path.join(bin, name), `#!/bin/sh\n${body}\n`, {
      mode: 0o755,
    })
  stub('findmnt', 'echo tmpfs')
  stub('mkdir', `exit ${mkdirExit}`)
  stub('unshare', `touch "${marker}"; exit 0`)

  const result = spawnSync('bash', [script, dir, dir, 'true'], {
    env: { NODE_ENV: 'test', PATH: `${bin}:/usr/local/bin:/usr/bin:/bin` },
    encoding: 'utf8',
  })
  const launched = fs.existsSync(marker)
  fs.rmSync(dir, { recursive: true, force: true })
  return { status: result.status, launched }
}

describe('security-audit sandbox cgroup setup', () => {
  it('does not launch target code when the cgroup cannot be created', () => {
    const { status, launched } = runWithStubs(1)
    expect(launched).toBe(false)
    expect(status).not.toBe(0)
  })

  it('does not launch target code when the cgroup limits cannot be written', () => {
    // mkdir "succeeds" without creating the directories, so every limit and
    // cgroup.procs write fails.
    const { status, launched } = runWithStubs(0)
    expect(launched).toBe(false)
    expect(status).not.toBe(0)
  })
})
