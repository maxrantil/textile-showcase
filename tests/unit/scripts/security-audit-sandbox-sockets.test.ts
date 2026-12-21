// ABOUTME: Checks the audit sandbox hides host unix sockets and refuses to run while one is still visible
// ABOUTME: A read-only mount does not block connect() on a socket inode, so sockets must be masked, not just remounted

import fs from 'node:fs'
import path from 'node:path'

const read = (file: string) =>
  fs.readFileSync(
    path.join(process.cwd(), 'scripts/security-audit', file),
    'utf8'
  )

describe('security-audit sandbox unix socket isolation', () => {
  const script = read('run-sandboxed.sh')

  it('masks the host directories where daemon sockets live', () => {
    expect(script).toMatch(/for d in [^\n]*\/run\b[^\n]*; do/)
    // snapd and lxd keep sockets under /var/snap: /var must be masked whole
    expect(script).toMatch(/for d in [^\n]* \/var [^\n]*; do/)
    expect(script).toMatch(/for d in [^\n]*\/var\/snap\b[^\n]*; do/)
    expect(script).toMatch(/mount -t tmpfs -o ro[^\n]*"\$d"/)
  })

  it('refuses to run target code while any host unix socket is visible', () => {
    expect(script).toMatch(/find \/[^\n]*-type s/)
    expect(script).toMatch(/refusing to run, host unix socket visible/)
  })

  it('masks sockets before the writable-mount check, after the read-only remount', () => {
    const remount = script.indexOf('mount -o remount,bind,ro')
    const mask = script.indexOf('mount -t tmpfs -o ro')
    const writable = script.indexOf('writable mounts remain')
    const socketCheck = script.indexOf('host unix socket visible')
    expect(remount).toBeGreaterThan(-1)
    expect(mask).toBeGreaterThan(remount)
    expect(writable).toBeGreaterThan(mask)
    expect(socketCheck).toBeGreaterThan(mask)
  })

  it('has the escape probe try to connect to a host unix socket', () => {
    expect(read('escape-probe.sh')).toMatch(/host unix socket/i)
  })
})
