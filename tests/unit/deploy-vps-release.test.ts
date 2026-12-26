// ABOUTME: Runs scripts/deploy/vps-release.sh in a temp site directory with stub npm, pm2 and node
// ABOUTME: The VPS reinstalls dependencies only when package-lock.json or Node changed (Issue #467)

import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const repoRoot = process.cwd()
const releaseScript = path.join(repoRoot, 'scripts/deploy/vps-release.sh')
const workflowText = fs.readFileSync(
  path.join(repoRoot, '.github/workflows/production-deploy.yml'),
  'utf8'
)

// Stubs log every call to $CALLS so tests can assert what ran and in what order
const stubs: Record<string, string> = {
  node: `#!/bin/bash
[ "$1" = "--version" ] && echo "\${STUB_NODE_VERSION:-v24.0.0}"`,
  npm: `#!/bin/bash
echo "npm $*" >> "$CALLS"
if [ "$1" = "ci" ]; then
  if [ "\${STUB_NPM_FAIL:-}" = 1 ]; then
    mkdir -p node_modules && touch node_modules/partial
    exit 1
  fi
  # npm ci empties node_modules first; the site must not be running from it
  [ -d "$SITE/node_modules" ] && echo "live node_modules present during npm ci" >> "$CALLS"
  mkdir -p node_modules/next/dist/bin && touch node_modules/installed
  echo "\${STUB_NPM_TREE:-new}" > node_modules/next/dist/bin/next
fi`,
  // Fails the first $STUB_CURL_FAILS requests; the counter is one line per call
  curl: `#!/bin/bash
backup=no; [ -d "$SITE/.next.backup" ] && backup=yes
echo "\${!#} backup=$backup" >> "$SITE/.curl-calls"
[ "$(wc -l < "$SITE/.curl-calls")" -gt "\${STUB_CURL_FAILS:-0}" ]`,
  sleep: `#!/bin/bash
exit 0`,
  pm2: `#!/bin/bash
echo "pm2 $*" >> "$CALLS"
case "$1 $2" in
  "describe "*) echo "│ exec mode │ \${STUB_PM2_MODE:-cluster_mode} │" ;;
  "reload ecosystem.config.js")
    if [ -n "\${STUB_PM2_START_CHECK:-}" ] && [ -f "$STUB_PM2_START_CHECK" ]; then
      echo "pm2 $* [cache present]" >> "$CALLS"
    fi
    [ "\${STUB_PM2_RELOAD_FAIL:-}" = 1 ] && exit 1 ;;
esac
exit 0`,
}

interface Site {
  dir: string
  calls: () => string[]
  run: (env?: Record<string, string>) => { status: number | null; out: string }
}

function makeSite(opts: { lock?: string } = {}): Site {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vps-release-'))
  const bin = path.join(dir, '.stub-bin')
  fs.mkdirSync(bin)
  for (const [name, body] of Object.entries(stubs)) {
    fs.writeFileSync(path.join(bin, name), body, { mode: 0o755 })
  }
  const callsFile = path.join(dir, '.calls')
  fs.writeFileSync(callsFile, '')
  fs.writeFileSync(path.join(dir, 'package.json'), '{}')
  fs.writeFileSync(path.join(dir, 'package-lock.json'), opts.lock ?? 'lock-v1')
  fs.mkdirSync(path.join(dir, '.next'))
  fs.writeFileSync(path.join(dir, '.next/BUILD_ID'), 'old')
  fs.mkdirSync(path.join(dir, '.next.incoming'))
  fs.writeFileSync(path.join(dir, '.next.incoming/BUILD_ID'), 'new')

  return {
    dir,
    calls: () => fs.readFileSync(callsFile, 'utf8').split('\n').filter(Boolean),
    run: (env = {}) => {
      const r = spawnSync('bash', [releaseScript], {
        cwd: dir,
        env: {
          PATH: `${bin}:/usr/bin:/bin`,
          HOME: dir,
          CALLS: callsFile,
          SITE: dir,
          ...env,
        } as unknown as NodeJS.ProcessEnv,
        encoding: 'utf8',
      })
      return { status: r.status, out: `${r.stdout}${r.stderr}` }
    },
  }
}

// The throwaway cache keeps npm's peak memory at about 0.6 GB; with a filled
// cache it reads packages into memory and needs about 1.5 GB (Issue #570)
const INSTALL = 'npm ci --omit=dev --cache .npm-cache'
const DESCRIBE = 'pm2 describe idaromme-website'
const RELOAD = 'pm2 reload ecosystem.config.js --only idaromme-website'
const START = 'pm2 start ecosystem.config.js --only idaromme-website'

const read = (site: Site, f: string) =>
  fs.readFileSync(path.join(site.dir, f), 'utf8')
const exists = (site: Site, f: string) => fs.existsSync(path.join(site.dir, f))

describe('VPS release script (Issue #467)', () => {
  it('installs, promotes the new build and restarts on a first deploy', () => {
    const site = makeSite()
    const r = site.run()
    expect(r.status).toBe(0)
    expect(site.calls()).toContain(INSTALL)
    expect(read(site, '.next/BUILD_ID')).toBe('new')
    expect(exists(site, '.next.incoming')).toBe(false)
    expect(exists(site, '.next.backup')).toBe(false)
    expect(site.calls()).toContain(RELOAD)
    expect(site.calls()).toContain('pm2 save')
  })

  // Issue #565: delete + start (or restart) leaves nothing listening on 3001
  // until the new process is up; reload starts it before stopping the old one
  it('reloads from ecosystem.config.js and never stops the running process', () => {
    const site = makeSite()
    expect(site.run().status).toBe(0)
    expect(site.calls().filter((c) => c.startsWith('pm2 '))).toEqual([
      DESCRIBE,
      RELOAD,
      'pm2 save',
    ])
  })

  // pm2 reload keeps the mode a process was first started in, so a fork-mode
  // process would never get the overlap (checked with PM2 7.0.4)
  it('removes a fork-mode process first, so the reload starts it in cluster mode', () => {
    const site = makeSite()
    expect(site.run({ STUB_PM2_MODE: 'fork_mode' }).status).toBe(0)
    expect(site.calls().filter((c) => c.startsWith('pm2 '))).toEqual([
      DESCRIBE,
      'pm2 delete idaromme-website',
      RELOAD,
      'pm2 save',
    ])
  })

  it('installs beside the live node_modules, which stays in place (Issue #565)', () => {
    const site = makeSite()
    fs.mkdirSync(path.join(site.dir, 'node_modules'))
    fs.writeFileSync(path.join(site.dir, 'node_modules/old'), '')
    expect(site.run().status).toBe(0)
    expect(site.calls()).toContain('live node_modules present during npm ci')
    expect(exists(site, 'node_modules/old')).toBe(false)
    expect(exists(site, 'node_modules/installed')).toBe(true)
    expect(exists(site, '.install.incoming')).toBe(false)
  })

  it('installs from the files of the deployed commit, not a leftover staging directory', () => {
    const site = makeSite()
    fs.mkdirSync(path.join(site.dir, '.install.incoming/node_modules'), {
      recursive: true,
    })
    fs.writeFileSync(
      path.join(site.dir, '.install.incoming/node_modules/stale'),
      ''
    )
    expect(site.run().status).toBe(0)
    expect(exists(site, 'node_modules/stale')).toBe(false)
    expect(exists(site, 'node_modules/installed')).toBe(true)
  })

  it('skips npm ci when the lockfile and Node are unchanged', () => {
    const site = makeSite()
    site.run()
    fs.mkdirSync(path.join(site.dir, '.next.incoming'))
    fs.writeFileSync(path.join(site.dir, '.next.incoming/BUILD_ID'), 'newer')
    fs.writeFileSync(path.join(site.dir, '.calls'), '')

    const r = site.run()
    expect(r.status).toBe(0)
    expect(site.calls()).not.toContain(INSTALL)
    expect(site.calls()).toContain(RELOAD)
    expect(read(site, '.next/BUILD_ID')).toBe('newer')
    expect(exists(site, 'node_modules/installed')).toBe(true)
  })

  it('reinstalls when package-lock.json changed', () => {
    const site = makeSite()
    site.run()
    fs.mkdirSync(path.join(site.dir, '.next.incoming'))
    fs.writeFileSync(path.join(site.dir, 'package-lock.json'), 'lock-v2')
    fs.writeFileSync(path.join(site.dir, '.calls'), '')

    expect(site.run().status).toBe(0)
    expect(site.calls()).toContain(INSTALL)
  })

  it('reinstalls when the Node version changed (native modules such as sharp)', () => {
    const site = makeSite()
    site.run({ STUB_NODE_VERSION: 'v24.0.0' })
    fs.mkdirSync(path.join(site.dir, '.next.incoming'))
    fs.writeFileSync(path.join(site.dir, '.calls'), '')

    expect(site.run({ STUB_NODE_VERSION: 'v24.1.0' }).status).toBe(0)
    expect(site.calls()).toContain(INSTALL)
  })

  it('reinstalls when node_modules has no stamp from an earlier install', () => {
    const site = makeSite()
    fs.mkdirSync(path.join(site.dir, 'node_modules'))
    expect(site.run().status).toBe(0)
    expect(site.calls()).toContain(INSTALL)
  })

  it('keeps the running build and leaves PM2 alone when npm ci fails', () => {
    const site = makeSite()
    const r = site.run({ STUB_NPM_FAIL: '1' })
    expect(r.status).not.toBe(0)
    expect(read(site, '.next/BUILD_ID')).toBe('old')
    expect(exists(site, 'node_modules/.deploy-lock-hash')).toBe(false)
    expect(site.calls()).toEqual([INSTALL])
  })

  // Issue #494: npm ci used to run after rm -rf node_modules, so a failed
  // install left PM2 nothing to start
  describe('when a dependency reinstall fails', () => {
    function siteWithPreviousInstall(): Site {
      const site = makeSite()
      expect(site.run({ STUB_NPM_TREE: 'old' }).status).toBe(0)
      fs.mkdirSync(path.join(site.dir, '.next.incoming'))
      fs.writeFileSync(path.join(site.dir, '.next.incoming/BUILD_ID'), 'newer')
      fs.writeFileSync(path.join(site.dir, 'package-lock.json'), 'lock-v2')
      fs.writeFileSync(path.join(site.dir, '.calls'), '')
      return site
    }

    it('keeps the installed node_modules and the running process', () => {
      const site = siteWithPreviousInstall()
      const stamp = read(site, 'node_modules/.deploy-lock-hash')

      const r = site.run({ STUB_NPM_FAIL: '1' })

      expect(r.status).not.toBe(0)
      expect(read(site, 'node_modules/next/dist/bin/next').trim()).toBe('old')
      expect(exists(site, 'node_modules/partial')).toBe(false)
      expect(read(site, 'node_modules/.deploy-lock-hash')).toBe(stamp)
      expect(read(site, '.next/BUILD_ID')).toBe('new')
      expect(read(site, '.next.incoming/BUILD_ID')).toBe('newer')
      expect(site.calls().filter((c) => c.startsWith('pm2 '))).toEqual([])
      expect(exists(site, 'node_modules.previous')).toBe(false)
    })

    it('reinstalls on the next deploy, since the lockfile still differs', () => {
      const site = siteWithPreviousInstall()
      site.run({ STUB_NPM_FAIL: '1' })
      fs.writeFileSync(path.join(site.dir, '.calls'), '')

      expect(site.run().status).toBe(0)
      expect(site.calls()).toContain(INSTALL)
      expect(read(site, 'node_modules/next/dist/bin/next').trim()).toBe('new')
      expect(read(site, '.next/BUILD_ID')).toBe('newer')
    })
  })

  it('restores the previous node_modules with the previous build when the PM2 reload fails', () => {
    const site = makeSite()
    expect(site.run({ STUB_NPM_TREE: 'old' }).status).toBe(0)
    fs.mkdirSync(path.join(site.dir, '.next.incoming'))
    fs.writeFileSync(path.join(site.dir, '.next.incoming/BUILD_ID'), 'newer')
    fs.writeFileSync(path.join(site.dir, 'package-lock.json'), 'lock-v2')

    const r = site.run({ STUB_PM2_RELOAD_FAIL: '1' })

    expect(r.status).not.toBe(0)
    expect(read(site, '.next/BUILD_ID')).toBe('new')
    expect(read(site, 'node_modules/next/dist/bin/next').trim()).toBe('old')
    expect(exists(site, 'node_modules.previous')).toBe(false)
  })

  it('falls back to a node_modules.previous left by an interrupted deploy', () => {
    const site = makeSite()
    expect(site.run({ STUB_NPM_TREE: 'old' }).status).toBe(0)
    fs.renameSync(
      path.join(site.dir, 'node_modules'),
      path.join(site.dir, 'node_modules.previous')
    )
    fs.mkdirSync(path.join(site.dir, '.next.incoming'))
    fs.writeFileSync(path.join(site.dir, 'package-lock.json'), 'lock-v2')

    const r = site.run({ STUB_NPM_FAIL: '1' })

    expect(r.status).not.toBe(0)
    expect(read(site, 'node_modules/next/dist/bin/next').trim()).toBe('old')
  })

  it('removes node_modules.previous after a successful deploy', () => {
    const site = makeSite()
    site.run()
    fs.mkdirSync(path.join(site.dir, '.next.incoming'))
    fs.writeFileSync(path.join(site.dir, 'package-lock.json'), 'lock-v2')

    expect(site.run().status).toBe(0)
    expect(exists(site, 'node_modules.previous')).toBe(false)
    expect(exists(site, 'node_modules/installed')).toBe(true)
  })

  it('restores the previous build and starts it again when the PM2 reload fails', () => {
    const site = makeSite()
    const r = site.run({ STUB_PM2_RELOAD_FAIL: '1' })
    expect(r.status).not.toBe(0)
    expect(read(site, '.next/BUILD_ID')).toBe('old')
    // Recreated, not reloaded: the failed reload may have left a broken process
    expect(site.calls()).toEqual([
      INSTALL,
      DESCRIBE,
      RELOAD,
      'pm2 delete idaromme-website',
      START,
    ])
  })

  // Issue #567: next start opens its port before it loads the build, so PM2
  // reports success for a build that then crashes
  describe('when the new build does not answer after the reload', () => {
    it('rolls back the build and its node_modules, and fails the deploy', () => {
      const site = makeSite()
      expect(site.run({ STUB_NPM_TREE: 'old' }).status).toBe(0)
      fs.mkdirSync(path.join(site.dir, '.next.incoming'))
      fs.writeFileSync(path.join(site.dir, '.next.incoming/BUILD_ID'), 'newer')
      fs.writeFileSync(path.join(site.dir, 'package-lock.json'), 'lock-v2')
      fs.writeFileSync(path.join(site.dir, '.calls'), '')

      const r = site.run({ STUB_CURL_FAILS: '1000' })

      expect(r.status).not.toBe(0)
      expect(r.out).toContain('did not answer')
      expect(read(site, '.next/BUILD_ID')).toBe('new')
      expect(read(site, 'node_modules/next/dist/bin/next').trim()).toBe('old')
      expect(site.calls()).toEqual([
        INSTALL,
        'live node_modules present during npm ci',
        DESCRIBE,
        RELOAD,
        'pm2 delete idaromme-website',
        START,
      ])
    })

    it('waits for a slow start, keeping the backup until the build has answered', () => {
      const site = makeSite()
      const r = site.run({ STUB_CURL_FAILS: '3' })
      expect(r.status).toBe(0)
      expect(read(site, '.next/BUILD_ID')).toBe('new')
      // Not /api/health: it is 503 whenever Sanity is down
      const { PORT } = jest.requireActual(
        path.join(repoRoot, 'ecosystem.config.js')
      ).apps[0].env
      expect(read(site, '.curl-calls').trim().split('\n')).toEqual(
        Array(4).fill(`http://127.0.0.1:${PORT}/privacy backup=yes`)
      )
      expect(exists(site, '.next.backup')).toBe(false)
    })
  })

  it('removes a .next.backup left over from an interrupted deploy', () => {
    const site = makeSite()
    fs.mkdirSync(path.join(site.dir, '.next.backup'))
    fs.writeFileSync(path.join(site.dir, '.next.backup/BUILD_ID'), 'stale')
    expect(site.run().status).toBe(0)
    expect(read(site, '.next/BUILD_ID')).toBe('new')
    expect(exists(site, '.next.backup')).toBe(false)
  })

  it('fails without touching anything when .next.incoming is missing', () => {
    const site = makeSite()
    fs.rmSync(path.join(site.dir, '.next.incoming'), { recursive: true })
    expect(site.run().status).not.toBe(0)
    expect(read(site, '.next/BUILD_ID')).toBe('old')
    expect(site.calls()).toEqual([])
  })

  // Issue #525: the swap dropped the images the running server had already
  // optimised, so the 2 GB VPS re-optimised every image after each deploy
  describe('image optimisation cache', () => {
    const IMG = '.next/cache/images/abc123/60.1700000000.etag.webp'

    function siteWithImageCache(): Site {
      const site = makeSite()
      fs.mkdirSync(path.join(site.dir, path.dirname(IMG)), { recursive: true })
      fs.writeFileSync(path.join(site.dir, IMG), 'optimised')
      return site
    }

    it('carries .next/cache/images into the new build', () => {
      const site = siteWithImageCache()
      expect(site.run().status).toBe(0)
      expect(read(site, '.next/BUILD_ID')).toBe('new')
      expect(read(site, IMG)).toBe('optimised')
    })

    it('copies the cache before PM2 reloads into the new build', () => {
      const site = siteWithImageCache()
      // The stub pm2 records whether the cache is in place when it starts
      const r = site.run({ STUB_PM2_START_CHECK: IMG })
      expect(r.status).toBe(0)
      expect(site.calls()).toContain(`${RELOAD} [cache present]`)
    })

    it('prefers the running server cache over one shipped in the artifact', () => {
      const site = siteWithImageCache()
      const shipped = '.next.incoming/cache/images/stale/1.webp'
      fs.mkdirSync(path.join(site.dir, path.dirname(shipped)), {
        recursive: true,
      })
      fs.writeFileSync(path.join(site.dir, shipped), 'runner')
      expect(site.run().status).toBe(0)
      expect(read(site, IMG)).toBe('optimised')
      expect(exists(site, '.next/cache/images/stale')).toBe(false)
    })

    it('keeps the cache in the backup, so a rollback restores it', () => {
      const site = siteWithImageCache()
      expect(site.run({ STUB_PM2_RELOAD_FAIL: '1' }).status).not.toBe(0)
      expect(read(site, '.next/BUILD_ID')).toBe('old')
      expect(read(site, IMG)).toBe('optimised')
    })

    it('deploys normally when the running build has no image cache', () => {
      const site = makeSite()
      expect(site.run().status).toBe(0)
      expect(exists(site, '.next/cache/images')).toBe(false)
    })

    it('still deploys, without a partial cache, when the copy fails', () => {
      const site = siteWithImageCache()
      // A read-only target makes cp fail the way a full disk would
      fs.mkdirSync(path.join(site.dir, '.next.incoming/cache'))
      fs.chmodSync(path.join(site.dir, '.next.incoming/cache'), 0o555)
      const r = site.run()
      fs.chmodSync(path.join(site.dir, '.next/cache'), 0o755)
      expect(r.status).toBe(0)
      expect(r.out).toContain('Could not keep the image cache')
      expect(exists(site, '.next/cache/images')).toBe(false)
      expect(read(site, '.next/BUILD_ID')).toBe('new')
      expect(site.calls()).toContain(RELOAD)
    })
  })
})

describe('production deploy workflow runs the release script (Issue #467)', () => {
  const sshScript = workflowText.slice(workflowText.indexOf('script: |'))

  // Issue #493: resetting to origin/master paired this run's build with
  // whatever commit was newest on master at deploy time
  it('checks out the commit this run built, and verifies it, before the release', () => {
    const resetAt = sshScript.indexOf('git reset --hard "$EXPECTED_SHA"')
    const verifyAt = sshScript.indexOf(
      '"$(git rev-parse HEAD)" != "$EXPECTED_SHA"'
    )
    const envAt = sshScript.indexOf('cat > .env.local')
    const releaseAt = sshScript.indexOf('bash scripts/deploy/vps-release.sh')

    expect(sshScript).toContain("EXPECTED_SHA='${{ github.sha }}'")
    expect(sshScript).not.toMatch(/git reset --hard origin\/master/)
    expect(resetAt).toBeGreaterThan(-1)
    expect(verifyAt).toBeGreaterThan(resetAt)
    expect(envAt).toBeGreaterThan(verifyAt)
    expect(releaseAt).toBeGreaterThan(envAt)
  })

  it('stops the deploy when fetching or selecting the commit fails', () => {
    expect(sshScript).toMatch(/if ! git fetch origin; then[\s\S]*?exit 1/)
    expect(sshScript).toMatch(
      /if ! git cat-file -e "\$EXPECTED_SHA\^\{commit\}"[\s\S]*?exit 1/
    )
    expect(sshScript).toMatch(
      /if ! git reset --hard "\$EXPECTED_SHA"; then[\s\S]*?exit 1/
    )
  })

  it('no longer reinstalls node_modules inline on every deploy', () => {
    expect(sshScript).not.toContain('rm -rf node_modules')
    expect(sshScript).not.toContain('cp -r .next .next.backup')
  })
})

describe('ecosystem.config.js for the 2 GB VPS (Issue #467)', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const app = require(path.join(repoRoot, 'ecosystem.config.js')).apps[0]

  it('runs Next directly so PM2 measures and limits the server process', () => {
    expect(app.name).toBe('idaromme-website')
    expect(app.script).toBe('node_modules/next/dist/bin/next')
    expect(fs.existsSync(path.join(repoRoot, app.script))).toBe(true)
    expect(app.args).toBe('start -H 127.0.0.1')
    expect(app.env.PORT).toBe(3001)
  })

  it('runs one cluster-mode instance, which pm2 reload needs to overlap old and new (Issue #565)', () => {
    expect(app.exec_mode).toBe('cluster')
    expect(app.instances).toBe(1)
  })

  it('listens on loopback only, where nginx proxies to it (triage DS-03)', () => {
    // nginx's proxy_pass is http://127.0.0.1:3001; ufw already blocks 3001 from outside,
    // the bind address keeps it closed even if the firewall changes
    const hostFlag = app.args.split(/\s+/).indexOf('-H')
    expect(hostFlag).toBeGreaterThan(-1)
    expect(app.args.split(/\s+/)[hostFlag + 1]).toBe('127.0.0.1')
  })

  it('sets memory limits sized for 2 GB', () => {
    expect(app.node_args).toBe('--max-old-space-size=1024')
    expect(app.max_memory_restart).toBe('800M')
  })

  it("leaves log paths to PM2's default under the deploy user's home", () => {
    // vps-infra's /etc/logrotate.d/pm2-deploy rotates /home/deploy/.pm2/logs/*.log;
    // a custom path would escape the rotation and grow without limit (triage DS-18)
    expect(app.error_file).toBeUndefined()
    expect(app.out_file).toBeUndefined()
    expect(app.log_file).toBeUndefined()
  })
})
