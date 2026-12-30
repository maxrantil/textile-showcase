/**
 * ABOUTME: Next.js proxy for authentication and security route protection
 * Implements demo mode bypass for public deployment safety
 */

import { NextRequest, NextResponse } from 'next/server'

/**
 * Generate CSP nonce for secure inline scripts/styles using Web Crypto API
 * Edge Runtime compatible - uses crypto.getRandomValues instead of Node.js crypto
 */
function generateNonce(): string {
  const array = new Uint8Array(16)
  crypto.getRandomValues(array)

  // Convert Uint8Array to base64 string (Edge Runtime compatible)
  let binary = ''
  for (let i = 0; i < array.length; i++) {
    binary += String.fromCharCode(array[i])
  }
  return btoa(binary)
}

/**
 * Authentication proxy for security routes with comprehensive security headers
 * - Demo mode: Allow access without authentication (safe for public deployment)
 * - Production mode: Require authentication for all security routes
 * - Applies comprehensive security headers to all responses
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Demo mode detection - safe default for public deployment
  const isDemoMode = process.env.SECURITY_ENABLED !== 'true'

  // Generate CSP nonce for this request
  const nonce = generateNonce()

  // Forward the nonce and CSP on the request, as Next.js documents: the root
  // layout reads x-nonce with headers(), which sees the request, not the
  // response (Issue #475, audit SEC-11)
  const csp = buildContentSecurityPolicy(nonce, request)
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-nonce', nonce)
  requestHeaders.set('Content-Security-Policy', csp)
  const forward = () =>
    NextResponse.next({ request: { headers: requestHeaders } })

  // Check if this is a security-related route
  const isSecurityRoute =
    pathname.startsWith('/security') || pathname.startsWith('/api/security')

  // Create base response with security headers for all routes
  let response: NextResponse

  // Handle security routes with authentication
  if (isSecurityRoute) {
    // In demo mode, allow access to all security routes without authentication
    if (!isDemoMode) {
      // Production mode - require authentication for security routes
      const authToken = getAuthToken(request)
      const user = await validateAuthToken(authToken)

      if (!user) {
        // Redirect to login with return URL
        const searchParams = request.nextUrl.search || ''
        const redirectUrl = encodeURIComponent(pathname + searchParams)
        response = NextResponse.redirect(
          new URL(`/auth/login?redirect=${redirectUrl}`, request.url)
        )
      } else if (!hasSecurityRole(user)) {
        response = NextResponse.redirect(new URL('/unauthorized', request.url))
      } else {
        response = forward()
      }
    } else {
      response = forward()
    }
  } else {
    response = forward()
  }

  // Add security headers to all responses (only if headers are modifiable)
  if (response.headers) {
    addSecurityHeaders(response, csp, request)

    // Also expose the nonce on the response (the app reads the forwarded
    // request header above; tests and CSP diagnostics read this one)
    response.headers.set('x-nonce', nonce)
  }

  return response
}

/**
 * Extract authentication token from request
 */
function getAuthToken(request: NextRequest): string | null {
  // Check Authorization header first
  const authHeader = request.headers.get('Authorization')
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.substring(7)
  }

  // Check cookie as fallback
  const cookies = request.headers.get('Cookie') || ''
  const authCookieMatch = cookies.match(/auth-token=([^;]+)/)
  if (authCookieMatch) {
    return authCookieMatch[1]
  }

  return null
}

/**
 * Validate authentication token and return user info
 * In a real implementation, this would validate JWT tokens or session tokens
 */
async function validateAuthToken(token: string | null): Promise<User | null> {
  if (!token) {
    return null
  }

  // Simple validation for testing - in production, use proper JWT validation
  const validToken = process.env.VALID_AUTH_TOKEN
  if (validToken && token === validToken) {
    const userRoles = process.env.USER_ROLES?.split(',') || []
    return {
      id: 'test-user',
      token,
      roles: userRoles,
      permissions: derivePermissions(userRoles),
    }
  }

  // Check for expired tokens (basic check for demo purposes)
  if (token.includes('expired')) {
    return null
  }

  return null
}

/**
 * Check if user has required role for security access
 */
function hasSecurityRole(user: User): boolean {
  const securityRoles = ['security_admin', 'security_viewer', 'admin']
  return user.roles.some((role) => securityRoles.includes(role))
}

/**
 * Derive permissions from roles
 */
function derivePermissions(roles: string[]): string[] {
  const permissions: string[] = []

  if (roles.includes('security_admin') || roles.includes('admin')) {
    permissions.push(
      'read:security_events',
      'write:security_config',
      'delete:security_data'
    )
  } else if (roles.includes('security_viewer')) {
    permissions.push('read:security_events')
  }

  return permissions
}

/**
 * Add comprehensive security headers to response
 */
function addSecurityHeaders(
  response: NextResponse,
  csp: string,
  request: NextRequest
): void {
  // Prevent clickjacking attacks
  response.headers.set('X-Frame-Options', 'DENY')

  // Prevent MIME type sniffing
  response.headers.set('X-Content-Type-Options', 'nosniff')

  // Control referrer information
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')

  // Disable the legacy XSS auditor: it is removed from modern browsers and
  // '1; mode=block' enabled XS-Leak side channels in older ones (OWASP: use 0)
  response.headers.set('X-XSS-Protection', '0')

  // Isolate this browsing context from cross-origin windows (tabnabbing, XS-Leaks)
  response.headers.set('Cross-Origin-Opener-Policy', 'same-origin')

  // Disallow Flash/PDF cross-domain policy files
  response.headers.set('X-Permitted-Cross-Domain-Policies', 'none')

  // DNS prefetch control
  response.headers.set('X-DNS-Prefetch-Control', 'on')

  // Prevent download of files in IE
  response.headers.set('X-Download-Options', 'noopen')

  // Control which features and APIs can be used
  response.headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()'
  )

  // Strict Transport Security (HSTS) - only on HTTPS
  // Also check x-forwarded-proto for nginx reverse proxy (nginx terminates SSL, forwards HTTP)
  const isHttps =
    request.nextUrl.protocol === 'https:' ||
    request.headers.get('x-forwarded-proto') === 'https'
  if (isHttps) {
    response.headers.set(
      'Strict-Transport-Security',
      'max-age=31536000; includeSubDomains; preload'
    )
  }

  response.headers.set('Content-Security-Policy', csp)
}

/**
 * Build the Content Security Policy for this request with its nonce
 */
function buildContentSecurityPolicy(
  nonce: string,
  request: NextRequest
): string {
  // Content Security Policy with nonce for inline scripts
  const isDevelopment = process.env.NODE_ENV === 'development'

  // Build CSP directives with nonce-based strict CSP (Issue #204, #200)
  // Nonce approach validated for Next.js App Router (research 2025-11-16, 2025-11-19)
  //
  // SECURITY TRADE-OFF RATIONALE (Validated 2025-11-19, Security Risk Score: 7.5/10):
  //
  // script-src: STRICT nonce-based CSP ('nonce-${nonce}' + 'strict-dynamic')
  //   → Prevents XSS attacks (CRITICAL threat - CVSS 8.8-9.0)
  //   → Industry best practice for Next.js App Router
  //
  // style-src: PERMISSIVE ('unsafe-inline' without nonce)
  //   → Allows Next.js framework styles, critical CSS, @font-face rules
  //   → CSS injection risk is LOW-MEDIUM (CVSS 5.3-6.1) for this architecture because:
  //     • No user-generated content (admin-curated portfolio only)
  //     • No sensitive data in HTML attributes (no CSRF tokens, sessions)
  //     • No authentication or transactional flows
  //   → Per CSP spec: nonces CANNOT be applied to @font-face rules
  //   → Framework constraint: nonces disable static optimization/ISR (performance impact)
  //
  // This approach follows OWASP CSP guidelines and 2025 Next.js best practices:
  // prioritize critical threats (XSS) with strict controls, accept low-risk
  // trade-offs (CSS visual manipulation) for framework compatibility.
  //
  // Refs: https://nextjs.org/docs/pages/guides/content-security-policy
  //       docs/guides/SECURITY-CSP-DECISION-2025-11-19.md
  // The embedded Sanity Studio talks to the project API (HTTPS + realtime
  // WebSocket) and api.sanity.io for auth. Only /studio gets these origins;
  // public pages never call the Sanity API from the browser (Issue #389).
  const { pathname } = request.nextUrl
  const isStudio = pathname === '/studio' || pathname.startsWith('/studio/')
  const sanityProjectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
  const studioConnectSrc =
    isStudio && sanityProjectId
      ? `https://${sanityProjectId}.api.sanity.io wss://${sanityProjectId}.api.sanity.io https://api.sanity.io`
      : ''
  // Sanity Studio v6 loads its Inter fonts from Sanity's design-system CDN
  const studioFontSrc = isStudio ? 'https://design-system-static.sanity.io' : ''

  const cspDirectives: string[] = [
    `default-src 'self'`,
    // No https:/http: scheme fallback: browsers without strict-dynamic would
    // otherwise run scripts from any origin (Issue #454, audit SEC-12)
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' https://analytics.idaromme.dk ${isDevelopment ? "'unsafe-eval'" : ''}`,
    `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com`,
    `img-src 'self' data: blob: https://cdn.sanity.io https://*.googleusercontent.com`,
    `font-src 'self' data: https://fonts.gstatic.com ${studioFontSrc}`,
    `connect-src 'self' https://cdn.sanity.io https://analytics.idaromme.dk ${studioConnectSrc} ${isDevelopment ? 'ws://localhost:*' : ''}`,
    `media-src 'self' https://cdn.sanity.io`,
    `object-src 'none'`,
    `child-src 'self'`,
    `frame-src 'self'`,
    `frame-ancestors 'none'`,
    `form-action 'self'`,
    `base-uri 'self'`,
    `manifest-src 'self'`,
    // The design preview is opened over plain http from other devices
    ...(process.env.NEXT_PUBLIC_DESIGN_PREVIEW === 'true'
      ? []
      : [`upgrade-insecure-requests`]),
  ]

  // Add report-uri if configured
  const cspReportUri = process.env.CSP_REPORT_URI
  if (cspReportUri) {
    cspDirectives.push(`report-uri ${cspReportUri}`)
  }

  return cspDirectives.join('; ')
}

/**
 * User interface for type safety
 */
interface User {
  id: string
  token: string
  roles: string[]
  permissions: string[]
}

/**
 * Configure which routes the middleware should run on
 * Apply security headers to all routes except static assets
 */
export const config = {
  matcher: [
    /*
     * Match all request paths except these static assets:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public/images/ and public/fonts/
     * - the app icons in public/ (apple-touch-icon, icon-NNxNN)
     * Assets are listed by path, not by extension: an extension rule also
     * skipped routes such as /studio/x.png, which then had no CSP (Issue #495)
     */
    '/((?!_next/static/|_next/image$|favicon\\.ico$|images/|fonts/|apple-touch-icon\\.(?:png|webp)$|icon-\\d+x\\d+\\.(?:png|webp)$).*)',
  ],
}
