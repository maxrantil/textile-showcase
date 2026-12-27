// ABOUTME: Runs the audit sandbox wrapper on a real pseudo-terminal and checks target code gets no terminal on its output
// ABOUTME: A terminal fd is readable, so without the relay target code can read what the operator types during a run

import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const source = path.join(
  process.cwd(),
  'scripts/security-audit/run-sandboxed.sh'
)

// Runs argv on a new pty and passes on its output and exit code.
const ptyRunner = `
import os, pty, sys
pid, master = pty.fork()
if pid == 0:
    os.execvp(sys.argv[1], sys.argv[1:])
out = b""
while True:
    try:
        chunk = os.read(master, 65536)
    except OSError:
        break
    if not chunk:
        break
    out += chunk
sys.stdout.buffer.write(out)
sys.stdout.flush()
sys.exit(os.waitstatus_to_exitcode(os.waitpid(pid, 0)[1]))
`

// The wrapper needs root and cgroup v1, so point it at a throwaway cgroup directory and
// replace unshare with a stand-in for the sandboxed command. The rest is the real script.
function runOnPty(target: string) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sbx-output-'))
  try {
    const bin = path.join(dir, 'bin')
    const cgroup = path.join(dir, 'cgroup')
    fs.mkdirSync(bin)
    for (const name of ['memory', 'pids'])
      fs.mkdirSync(path.join(cgroup, name), { recursive: true })
    const stub = (name: string, body: string) =>
      fs.writeFileSync(path.join(bin, name), `#!/bin/bash\n${body}\n`, {
        mode: 0o755,
      })
    stub('findmnt', 'echo tmpfs')
    // An empty cgroup.procs, so the wrapper's cleanup finds nothing to kill.
    stub(
      'mkdir',
      '/bin/mkdir "$@" && for d in "$@"; do ln -s /dev/null "$d/cgroup.procs"; done'
    )
    stub('unshare', target)

    const script = path.join(dir, 'run-sandboxed.sh')
    fs.writeFileSync(
      script,
      fs.readFileSync(source, 'utf8').replaceAll('/sys/fs/cgroup', cgroup)
    )
    return spawnSync(
      'python3',
      ['-c', ptyRunner, 'bash', script, dir, dir, 'true'],
      {
        env: { NODE_ENV: 'test', PATH: `${bin}:/usr/local/bin:/usr/bin:/bin` },
        encoding: 'utf8',
        timeout: 20_000,
      }
    )
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}

describe('security-audit sandbox output relay', () => {
  it('gives target code no terminal on stdout or stderr', () => {
    const { stdout } = runOnPty(
      'for fd in 1 2; do [ -t $fd ] && echo "fd$fd terminal" || echo "fd$fd no-terminal"; done'
    )
    expect(stdout).toContain('fd1 no-terminal')
    expect(stdout).toContain('fd2 no-terminal')
  })

  it('leaves no other descriptor open on the terminal', () => {
    const { stdout } = runOnPty(
      'for fd in 3 4 5 6 7 8 9 10 11 12; do [ -t $fd ] && echo "fd$fd terminal"; done; echo checked'
    )
    expect(stdout).toContain('checked')
    expect(stdout).not.toContain('terminal')
  })

  it('delivers all output and the exit code of target code', () => {
    const { stdout, status } = runOnPty(
      'seq 1 20000; echo last-stdout; echo last-stderr >&2; exit 7'
    )
    expect(stdout).toContain('20000')
    expect(stdout).toContain('last-stdout')
    expect(stdout).toContain('last-stderr')
    expect(status).toBe(7)
  })
})
