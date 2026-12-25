// ABOUTME: Fails when a layout's form error text (.desktop-form-error, .mobile-form-error) is unstyled or below
// ABOUTME: WCAG AA contrast on white (Issues #560, #562). BaseFormField renders <span class="${prefix}-form-error">

import fs from 'node:fs'
import path from 'node:path'
import postcss from 'postcss'

const root = path.join(__dirname, '../..')

function luminance(hex: string): number {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const rgb = c.map((v) =>
    v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  )
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

describe.each([
  ['desktop', '#560'],
  ['mobile', '#562'],
])('%s form error styles (Issue %s)', (layout) => {
  const css = fs.readFileSync(
    path.join(root, `src/styles/${layout}/forms.css`),
    'utf8'
  )
  const selector = `.${layout}-form-error`

  it(`styles ${selector} with AA contrast on white`, () => {
    let colour: string | undefined
    postcss.parse(css).walkRules((rule) => {
      if (rule.selectors.includes(selector)) {
        rule.walkDecls((decl) => {
          if (decl.prop === 'color') colour = decl.value
        })
      }
    })
    expect(colour).toBeDefined()
    expect(colour!.match(/^#([0-9a-f]{6})$/i)).not.toBeNull()
    expect(contrast(colour!.toLowerCase(), '#ffffff')).toBeGreaterThanOrEqual(
      4.5
    )
  })
})
