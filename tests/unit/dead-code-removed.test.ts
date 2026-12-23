// ABOUTME: Guards against restoring the unused adaptive header tree and other unreachable modules (Issue #545)
// The live header is src/components/Header; the old one only added dead rules to the global CSS

import fs from 'node:fs'
import path from 'node:path'

const root = path.join(__dirname, '../..')
const read = (rel: string) => fs.readFileSync(path.join(root, rel), 'utf8')

describe('removed dead code (Issue #545)', () => {
  it.each([
    'src/components/adaptive/Header',
    'src/components/desktop/Header',
    'src/components/mobile/Header',
    'src/hooks/desktop/useHeaderScrollEffects.ts',
    'src/styles/desktop/header.css',
    'src/styles/mobile/header.css',
    'src/components/ui/ImageNoStyle.tsx',
    'src/hooks/useHorizontalScroll.ts',
    'src/hooks/gallery',
  ])('%s does not exist', (rel) => {
    expect(fs.existsSync(path.join(root, rel))).toBe(false)
  })

  it.each(['src/styles/desktop/index.css', 'src/styles/mobile/index.css'])(
    '%s imports no header stylesheet',
    (rel) => {
      expect(read(rel)).not.toMatch(/@import\s+['"]\.\/header\.css['"]/)
    }
  )

  it.each(['src/components/desktop/index.ts', 'src/components/mobile/index.ts'])(
    '%s does not re-export ./Header',
    (rel) => {
      expect(read(rel)).not.toMatch(/from\s+['"]\.\/Header['"]/)
    }
  )

  it('mobile gallery CSS has no .mobile-gallery-year rule', () => {
    expect(read('src/styles/mobile/gallery.css')).not.toMatch(
      /\.mobile-gallery-year\b/
    )
  })

  it('UmamiEvents has no mobile menu events', () => {
    expect(read('src/utils/analytics.ts')).not.toMatch(/mobileMenu(Open|Close|Toggle)/)
  })
})
