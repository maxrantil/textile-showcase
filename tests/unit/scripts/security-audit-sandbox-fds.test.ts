// ABOUTME: Checks the audit sandbox closes the caller's open files before target code starts
// ABOUTME: An inherited descriptor stays usable past the read-only mounts and the switch to nobody

import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const DIR = path.join(process.cwd(), 'scripts/security-audit')
const read = (file: string) => fs.readFileSync(path.join(DIR, file), 'utf8')

// The script's own steps from entering the workdir to starting target code.
// Only the switch to nobody is left out, because it needs root.
const launchSteps = () => {
  const script = read('run-sandboxed.sh')
  const start = script.indexOf('cd "$workdir"\n')
  const end = script.indexOf("\n'\n", start)
  expect(start).toBeGreaterThan(-1)
  expect(end).toBeGreaterThan(start)
  const steps = script.slice(start, end)
  const unprivileged = steps.replace(/^\s*setpriv --reuid=nobody.*\n/m, '')
  expect(unprivileged).not.toBe(steps)
  return unprivileged
}

describe('security-audit sandbox open files', () => {
  let tmp: string
  let secret: number

  beforeEach(() => {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sandbox-fds-'))
    fs.writeFileSync(path.join(tmp, 'secret'), 'caller data')
    secret = fs.openSync(path.join(tmp, 'secret'), 'r')
  })

  afterEach(() => {
    fs.closeSync(secret)
    fs.rmSync(tmp, { recursive: true })
  })

  const runWithOpenFiles = (steps: string) => {
    // The caller's file is open as descriptors 3 and 12 (one and two digits)
    const stdio = Array.from({ length: 13 }, (_, fd) =>
      fd === 3 || fd === 12 ? secret : fd === 1 || fd === 2 ? 'pipe' : 'ignore'
    ) as Array<'pipe' | 'ignore' | number>
    const target =
      'for fd in 0 1 2 3 12; do [ -e /proc/$$/fd/$fd ] && echo "open $fd"; done; true'
    return spawnSync(
      'bash',
      [
        '-c',
        `set -euo pipefail\nworkdir="$1"; shift\n${steps}`,
        'sandbox',
        tmp,
        'sh',
        '-c',
        target,
      ],
      { stdio, encoding: 'utf8', timeout: 20_000 }
    )
  }

  it('leaves target code only input, output and errors', () => {
    const result = runWithOpenFiles(launchSteps())
    expect(result.stderr).toBe('')
    expect(result.status).toBe(0)
    expect(result.stdout.trim().split('\n')).toEqual([
      'open 0',
      'open 1',
      'open 2',
    ])
  })

  it('has the escape probe report other open files', () => {
    expect(read('escape-probe.sh')).toMatch(/open files besides fds 0-2/i)
  })
})
