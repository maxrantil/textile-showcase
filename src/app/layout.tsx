import type { Metadata } from 'next'
import { cookies, headers } from 'next/headers'
import { connection } from 'next/server'
import './globals.css'

// Fonts are loaded via optimized-fonts.css and FontPreloader instead
import {
  baseMetadata,
  openGraphMetadata,
  twitterMetadata,
  viewport,
} from './metadata/base-metadata'
import {
  organizationStructuredData,
  artistStructuredData,
  websiteStructuredData,
  generateStructuredDataScript,
} from './metadata/structured-data'
import { SkipNavigation } from './components/skip-navigation'
import { AnalyticsProvider } from './components/analytics-provider'
import { CriticalCSS } from './components/critical-css'
import { Header } from '@/components/Header'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import {
  DESIGN_PREVIEW,
  IDEAS_COOKIE,
  parseIdeas,
} from '@/components/preview/ideas'
import { PreviewPanel } from '@/components/preview/PreviewPanel'
import { PreviewColour } from '@/components/preview/PreviewColour'
import { PreviewCloseUp } from '@/components/preview/PreviewCloseUp'
import '@/components/preview/tint.css'
import '@/components/preview/idea-2-type.css'
import '@/components/preview/idea-8-contact.css'

// Combine metadata
export const metadata: Metadata = {
  ...baseMetadata,
  openGraph: openGraphMetadata,
  twitter: twitterMetadata,
}

// Export viewport
export { viewport }

interface RootLayoutProps {
  children: React.ReactNode
}

export default async function RootLayout({ children }: RootLayoutProps) {
  // Force dynamic rendering (required for per-request nonces - Issue #204)
  await connection()

  // Retrieve nonce from middleware for CSP compliance
  const headersList = await headers()
  const nonce = headersList.get('x-nonce')
  // Design preview builds only: the ideas chosen on an earlier page
  const ideas = DESIGN_PREVIEW
    ? parseIdeas((await cookies()).get(IDEAS_COOKIE)?.value)
    : []

  return (
    <html
      lang="en"
      data-ideas={DESIGN_PREVIEW ? ideas.join(' ') : undefined}
      suppressHydrationWarning={DESIGN_PREVIEW}
    >
      <head>
        {/* DNS prefetch control for performance optimization */}
        <meta name="dns-prefetch-control" content="on" />

        {/* Critical resource hints for Core Web Vitals optimization */}
        <link
          rel="preconnect"
          href="https://cdn.sanity.io"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="https://cdn.sanity.io" />

        {/* Issue #41: Preload critical self-hosted fonts with proper CORS
            crossOrigin="anonymous" enables cache reuse between preload and @font-face */}
        <link
          rel="preload"
          href="/fonts/inter-400.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />

        {/* Performance and mobile optimization */}
        <meta name="format-detection" content="telephone=no" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta
          name="apple-mobile-web-app-title"
          content="Ida Romme - Nordic Textile Design"
        />

        {/* Enhanced SEO and performance meta tags */}
        <meta name="referrer" content="strict-origin-when-cross-origin" />
        <meta
          name="theme-color"
          content="#ffffff"
          media="(prefers-color-scheme: light)"
        />
        <meta
          name="theme-color"
          content="#1a1a1a"
          media="(prefers-color-scheme: dark)"
        />

        {/* Core Web Vitals optimization hints */}
        <meta name="color-scheme" content="light dark" />

        {/* Security headers */}
        <meta httpEquiv="X-Content-Type-Options" content="nosniff" />

        {/* Structured data with CSP nonce (Issue #204) */}
        {generateStructuredDataScript(organizationStructuredData, nonce)}
        {generateStructuredDataScript(artistStructuredData, nonce)}
        {generateStructuredDataScript(websiteStructuredData, nonce)}
      </head>

      <body>
        <CriticalCSS>
          {/* Issue #41: FontPreloader removed - server-side preload links sufficient */}
          <AnalyticsProvider nonce={nonce}>
            <SkipNavigation />

            <ErrorBoundary>
              <Header />
              <main id="main-content" role="main" tabIndex={-1}>
                {children}
              </main>
            </ErrorBoundary>
            {DESIGN_PREVIEW && (
              <>
                <PreviewColour />
                <PreviewCloseUp />
                <PreviewPanel initialIdeas={ideas} />
              </>
            )}
          </AnalyticsProvider>
        </CriticalCSS>
      </body>
    </html>
  )
}
