// ABOUTME: Checks the audit sandbox detaches target code from the caller's session and terminal
// ABOUTME: Without it, target code can push keystrokes (TIOCSTI) into the root operator's shell after the run

import fs from 'node:fs'
import path from 'node:path'

const read = (file: string) =>
  fs.readFileSync(
    path.join(process.cwd(), 'scripts/security-audit', file),
    'utf8'
  )

const dropLine = () =>
  read('run-sandboxed.sh')
    .split('\n')
    .find((line) => /^\s*setpriv\s+--reuid=nobody\b/.test(line))

describe('security-audit sandbox terminal isolation', () => {
  it('starts target code in a new session with no controlling terminal', () => {
    const lines = read('run-sandboxed.sh').split('\n')
    const drop = lines.findIndex((line) => line === dropLine())
    expect(drop).toBeGreaterThan(0)
    expect(lines[drop - 1]).toMatch(/^\s*setsid\s+--wait\s+\\$/)
  })

  it('gives target code /dev/null as stdin', () => {
    const script = read('run-sandboxed.sh')
    const start = script.indexOf('exec timeout')
    const end = script.indexOf("'", start)
    expect(start).toBeGreaterThan(-1)
    expect(script.slice(start, end)).toMatch(/"\$@"\s*<\s*\/dev\/null/)
  })

  it('has the escape probe check terminal input injection', () => {
    expect(read('escape-probe.sh')).toMatch(/tiocsti/i)
  })

  it('has the escape probe check that no terminal is inherited', () => {
    expect(read('escape-probe.sh')).toMatch(/terminal on fds 0-2/i)
  })

  it('has the escape probe check that escape sequences are shown as text', () => {
    expect(read('escape-probe.sh')).toMatch(/terminal escape sequences/i)
  })
})
