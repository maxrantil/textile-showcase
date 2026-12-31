// ABOUTME: Tests that the site reads the one About entry the Studio edits, with everything the photograph needs

import { queries } from '../queries'
import aboutPage, { ABOUT_PAGE_ID } from '../schemas/aboutPage'
import { schemaTypes } from '../schemas'

// The Studio package is ESM-only; these two only return what they are given
jest.mock('sanity', () => ({
  defineField: (field: unknown) => field,
  defineType: (type: unknown) => type,
}))

it('is part of the Studio', () => {
  expect(schemaTypes).toContain(aboutPage)
})

it('reads the published entry by its fixed id, never a draft', () => {
  expect(queries.getAboutPage).toContain(`_id == "${ABOUT_PAGE_ID}"`)
})

it.each(['photo', 'asset', 'alt', 'hotspot'])('fetches %s', (field) => {
  expect(queries.getAboutPage).toMatch(new RegExp(`\\b${field}\\b`))
})
