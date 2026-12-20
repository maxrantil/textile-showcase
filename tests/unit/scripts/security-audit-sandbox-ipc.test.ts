// ABOUTME: Checks the audit sandbox gives target code a private IPC namespace and that the escape probe tests it
// ABOUTME: Without one, target code can leave SysV queues or shared memory on the host for later sandbox runs

import fs from 'node:fs'
import path from 'node:path'

const read = (file: string) =>
  fs.readFileSync(
    path.join(process.cwd(), 'scripts/security-audit', file),
    'utf8'
  )

describe('security-audit sandbox IPC isolation', () => {
  it('runs target code in a new IPC namespace', () => {
    const unshareLine = read('run-sandboxed.sh')
      .split('\n')
      .find((line) => /^\s*unshare\s/.test(line))
    expect(unshareLine).toBeDefined()
    expect(unshareLine).toMatch(/\s--ipc\b/)
    expect(unshareLine).toMatch(/\s--net\b/)
    expect(unshareLine).toMatch(/\s--mount\b/)
    expect(unshareLine).toMatch(/\s--pid\b/)
  })

  it('has the escape probe check IPC isolation', () => {
    expect(read('escape-probe.sh')).toMatch(/host ipc namespace/i)
  })
})
