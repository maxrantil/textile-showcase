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

  it('mobile gallery CSS has no .mobile-gallery-year rule', () => {
    expect(read('src/styles/mobile/gallery.css')).not.toMatch(
      /\.mobile-gallery-year\b/
    )
  })

  it('UmamiEvents has no mobile menu events', () => {
    expect(read('src/utils/analytics.ts')).not.toMatch(
      /mobileMenu(Open|Close|Toggle)/
    )
  })
})

describe('removed unreachable modules (Issue #548)', () => {
  it.each([
    // No importers anywhere
    'src/app/components/html-head.tsx',
    'src/components/ClientProjectContent.tsx',
    'src/components/ProjectView.tsx',
    'src/components/ProjectView.module.css',
    'src/components/lazy',
    'src/components/ui/DynamicImportErrorBoundary.tsx',
    'src/components/adaptive/UI',
    'src/components/desktop/index.ts',
    'src/components/desktop/Forms/index.ts',
    'src/components/desktop/UI/index.ts',
    'src/components/mobile/index.ts',
    'src/components/mobile/ErrorBoundary',
    'src/components/mobile/Forms/index.ts',
    'src/components/mobile/Gallery/index.ts',
    'src/components/mobile/Gallery/MobileGallery.module.css',
    'src/components/mobile/UI/index.ts',
    'src/utils/validation/index.ts',
    'src/config/galleryConfig.ts',
    'src/config/responsiveConfig.ts',
    'src/hooks/desktop/useHoverEffects.ts',
    'src/hooks/shared/usePerformanceTracking.ts',
    'src/hooks/useBreakpoint.ts',
    'src/sanity/index.ts',
    'src/sanity/types.ts',
    'src/sanity/structure.ts',
    'src/styles/utilities/buttons.css',
    'src/types/performance.ts',
    'src/utils/font-optimization.ts',
    'src/utils/progressive-hydration.ts',
    // Only tests imported these
    'src/components/forms',
    'src/components/mobile/UI/MobileLoadingSpinner.tsx',
    'src/components/mobile/UI/ScrollToTopButton.tsx',
    'src/components/ui/BaseButton.tsx',
    'src/components/ui/LoadingSpinner.tsx',
    'src/components/ui/OptimizedImage.tsx',
    'src/components/ui/OptimizedImage.constants.ts',
    'src/components/ui/OptimizedImage.module.css',
    'src/utils/image-optimization.ts',
    'src/hooks/mobile/useSwipeGesture.ts',
    'src/sanity/imageHelpers.ts',
  ])('%s does not exist', (rel) => {
    expect(fs.existsSync(path.join(root, rel))).toBe(false)
  })

  it('the WCAG suite checks the live contact form, not the removed one', () => {
    const suite = read('tests/accessibility/wcag-compliance.test.tsx')
    expect(suite).not.toMatch(/components\/forms\/ContactForm/)
    expect(suite).toMatch(/['"]@\/components\/adaptive\/Forms['"]/)
  })
})
