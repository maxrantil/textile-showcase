// ABOUTME: Tests for the project page's metadata helpers
// ABOUTME: Materials arrives from the Studio as one text, not as a list
import {
  createProjectDescription,
  createProjectKeywords,
  generateProjectStructuredData,
} from '../project-helpers'

const project = { _id: 'a', title: 'Piece', materials: 'Steel and silk thread' }

describe('project metadata with Materials filled in', () => {
  it('uses the text as the art medium', () => {
    expect(generateProjectStructuredData(project, 'piece').artMedium).toBe(
      'Steel and silk thread'
    )
  })

  it('names the materials when there is no description', () => {
    expect(createProjectDescription(project)).toBe(
      'Contemporary textile design by Ida Romme featuring Steel and silk thread.'
    )
  })

  it('keeps the text whole among the keywords', () => {
    expect(createProjectKeywords(project)).toEqual([
      'Piece',
      'textile design',
      'Steel and silk thread',
      'contemporary textiles',
      'Ida Romme',
    ])
  })
})

describe('project metadata with Materials empty, which arrives as null', () => {
  const empty = JSON.parse('{"_id":"a","title":"Piece","materials":null}')

  it('falls back to general words', () => {
    expect(generateProjectStructuredData(empty, 'piece').artMedium).toBe(
      'Textile'
    )
    expect(createProjectDescription(empty)).toContain('sustainable materials')
    expect(createProjectKeywords(empty)).toHaveLength(4)
  })
})
