// ABOUTME: "Skip to main content" link: hidden with sr-only until focused, then shown by .skip-link:focus
// ABOUTME: (utilities/accessibility.css), plain CSS like the rest of the site (Issue #553)
export function SkipNavigation() {
  return (
    <a href="#main-content" className="sr-only skip-link">
      Skip to main content
    </a>
  )
}
