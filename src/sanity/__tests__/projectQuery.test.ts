// ABOUTME: Tests that the project page asks the Studio for every field its details show
// A field left out of the query never reaches the page, without any error

import { queries } from '../queries'

it.each([
  'oneLine',
  'description',
  'detailedDescription',
  'materials',
  'technique',
  'dimensions',
  'exhibitions',
  'credits',
  'availability',
  'careInstructions',
])('fetches %s', (field) => {
  expect(queries.getProjectBySlug).toMatch(new RegExp(`\\b${field}\\b`))
})
