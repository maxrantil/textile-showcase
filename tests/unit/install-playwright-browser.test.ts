// ABOUTME: Tests that a stuck browser install in the E2E workflow is stopped and tried again
// Runs the real script with a stand-in for npx, so nothing is downloaded

import { spawnSync } from 'child_process'
import fs from 'fs'
import os from 'os'
import path from 'path'

const root = path.join(__dirname, '../..')
const script = path.join(root, 'scripts/install-playwright-browser.sh')

/** Runs the script; `npx` is the stand-in's body, $try is the number of the try */
const install = (npx: string) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pw-install-'))
  try {
    const log = path.join(dir, 'log')
    fs.writeFileSync(
      path.join(dir, 'npx'),
      `#!/bin/bash\necho "$*" >> "${log}"\ntry=$(wc -l < "${log}")\n${npx}\n`,
      { mode: 0o755 }
    )
    const { status, stdout } = spawnSync('bash', [script, 'webkit'], {
      encoding: 'utf8',
      timeout: 20_000,
      env: {
        ...process.env,
        PATH: `${dir}:${process.env.PATH}`,
        INSTALL_LIMIT_SECONDS: '1',
      },
    })
    const calls = fs.readFileSync(log, 'utf8').trim().split('\n')
    return { status, stdout, calls }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}

describe('install-playwright-browser.sh', () => {
  it('installs the browser and its system packages once when that works', () => {
    const { status, calls } = install('exit 0')

    expect(status).toBe(0)
    expect(calls).toEqual(['playwright install --with-deps webkit'])
  })

  it('stops a stuck install and tries again', () => {
    const { status, calls } = install('[ "$try" = 1 ] && sleep 30; exit 0')

    expect(status).toBe(0)
    expect(calls).toHaveLength(2)
  })

  it('fails after three tries, and says so', () => {
    const { status, stdout, calls } = install('exit 7')

    expect(status).toBe(1)
    expect(calls).toHaveLength(3)
    expect(stdout).toContain('::error::')
  })
})

it('is how the E2E workflow installs every browser', () => {
  const workflow = fs.readFileSync(
    path.join(root, '.github/workflows/e2e-tests.yml'),
    'utf8'
  )

  expect(workflow).not.toContain('npx playwright install')
  expect(
    workflow.match(/run: bash scripts\/install-playwright-browser\.sh /g)
  ).toHaveLength(2)
})
