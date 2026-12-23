// ABOUTME: Checks the audit sandbox's wall-clock limit and lifetime cannot be defeated by target code
// ABOUTME: The deadline must run as root outside the privilege drop, and the sandbox must die with its wrapper

import fs from 'node:fs'
import path from 'node:path'

const read = (file: string) =>
  fs.readFileSync(
    path.join(process.cwd(), 'scripts/security-audit', file),
    'utf8'
  )

const script = read('run-sandboxed.sh')
const lines = script.split('\n')
const inner = script.slice(
  script.indexOf("INNER='"),
  script.indexOf("'", script.indexOf("INNER='") + 7)
)

describe('security-audit sandbox lifetime enforcement', () => {
  it('starts the wall-clock timeout before dropping privileges, so target code cannot ptrace it', () => {
    const timeoutAt = inner.search(/\btimeout\s+-k\s+\d+\s+\d+/)
    const dropAt = inner.search(/\bsetpriv\s+--reuid=nobody/)
    expect(timeoutAt).toBeGreaterThan(-1)
    expect(dropAt).toBeGreaterThan(-1)
    expect(timeoutAt).toBeLessThan(dropAt)
    expect(inner).toMatch(/exec\s+timeout\s/)
  })

  it('kills the sandbox PID namespace when unshare dies', () => {
    const unshareLine = lines.find((line) => /^\s*unshare\s/.test(line))
    expect(unshareLine).toMatch(/\s--kill-child\b/)
  })

  it('ties unshare to the wrapper with a parent-death signal', () => {
    const i = lines.findIndex((line) => /^\s*unshare\s/.test(line))
    expect(lines[i - 1]).toMatch(/setpriv\s+--pdeathsig\s+KILL\b.*\\\s*$/)
  })

  it('kills every remaining cgroup member before removing the cgroup, also on signals', () => {
    expect(script).toMatch(/trap\s+\S+\s+(EXIT|HUP|INT|TERM)/)
    expect(script).toMatch(/kill\s+-KILL/)
  })

  it('has the escape probe check that pid 1 cannot be ptraced', () => {
    expect(read('escape-probe.sh')).toMatch(/ptrace pid1/i)
  })
})
