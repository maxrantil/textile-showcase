// ABOUTME: "Skip to main content" link: hidden with sr-only until focused, then shown by .skip-link:focus
// ABOUTME: (utilities/accessibility.css). Plain CSS, because Tailwind is not processed in this project (Issue #553)
export function SkipNavigation() {
  return (
    <a href="#main-content" className="sr-only skip-link">
      Skip to main content
    </a>
  )
}
