// ABOUTME: Checks that the build artifact leaves out .next/cache and .next/trace (Issue #523)
// ABOUTME: The webpack cache was 721 MB of a 745 MB .next and next start never reads it

import fs from 'node:fs'
import path from 'node:path'

const workflowText = fs.readFileSync(
  path.join(process.cwd(), '.github/workflows/production-deploy.yml'),
  'utf8'
)

// A job's block, up to the next top-level job (or end of file)
function jobBlock(name: string): string {
  const lines = workflowText.split('\n')
  const start = lines.findIndex((l) => l === `  ${name}:`)
  if (start === -1) throw new Error(`job not found: ${name}`)
  const end = lines.findIndex(
    (l, i) => i > start && /^ {2}[A-Za-z0-9_-]+:\s*$/.test(l)
  )
  return lines.slice(start, end === -1 ? undefined : end).join('\n')
}

// The upload step from its `uses:` line up to the next step
function uploadStep(): string {
  const lines = jobBlock('build').split('\n')
  const start = lines.findIndex((l) => l.includes('actions/upload-artifact@'))
  if (start === -1) throw new Error('upload-artifact step not found in build')
  const end = lines.findIndex((l, i) => i > start && /^ {6}- /.test(l))
  return lines.slice(start, end === -1 ? undefined : end).join('\n')
}

// The entries of the step's `path: |` block
function uploadPaths(): string[] {
  const lines = uploadStep().split('\n')
  const start = lines.findIndex((l) => /^\s+path: \|\s*$/.test(l))
  if (start === -1) return []
  const keyIndent = lines[start].search(/\S/)
  const entries: string[] = []
  for (const line of lines.slice(start + 1)) {
    if (line.trim() === '' || line.search(/\S/) <= keyIndent) break
    entries.push(line.trim())
  }
  return entries
}

describe('build artifact contents (Issue #523)', () => {
  it('uploads .next/ as the artifact root, so the deploy layout is unchanged', () => {
    expect(uploadPaths()[0]).toBe('.next/')
  })

  it('leaves out the build cache', () => {
    expect(uploadPaths()).toContain('!.next/cache/**')
  })

  it('leaves out the build trace', () => {
    expect(uploadPaths()).toContain('!.next/trace')
  })

  it('still opts in to hidden files, since .next starts with a dot (#323)', () => {
    expect(uploadStep()).toMatch(/include-hidden-files: true/)
  })

  it('names the artifact the deploy job downloads', () => {
    expect(uploadStep()).toMatch(/name: build-files/)
    expect(jobBlock('deploy')).toMatch(/name: build-files/)
  })
})
