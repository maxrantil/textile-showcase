// ABOUTME: Tests for the design preview's switch panel and the reading of chosen ideas
import { fireEvent, render, screen } from '@testing-library/react'
import { ALL_IDEAS, DESIGN_PREVIEW, parseIdeas } from '../ideas'
import { PreviewPanel } from '../PreviewPanel'

const push = jest.fn()
let pathname = '/'
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
  usePathname: () => pathname,
}))

const shown = () => document.documentElement.dataset.ideas
const click = (name: string) =>
  fireEvent.click(screen.getByRole('button', { name }))

beforeEach(() => {
  window.scrollTo = jest.fn()
  push.mockClear()
  pathname = '/'
  delete document.documentElement.dataset.ideas
})

describe('design preview', () => {
  it('is off unless the build asks for it', () => {
    expect(DESIGN_PREVIEW).toBe(false)
  })

  it('reads chosen ideas and ignores anything else', () => {
    expect(parseIdeas('5-4-1-99-x')).toEqual([4, 5])
    expect(parseIdeas(undefined)).toEqual([])
  })

  it('steps from today to each idea alone, then all together', () => {
    render(<PreviewPanel initialIdeas={[]} />)
    expect(screen.getByRole('status')).toHaveTextContent('The site today')
    for (const id of ALL_IDEAS) {
      click('Next')
      expect(shown()).toBe(String(id))
    }
    click('Next')
    expect(shown()).toBe(ALL_IDEAS.join(' '))
    click('Next')
    expect(shown()).toBe('')
  })

  it('opens the page that shows the idea best', () => {
    render(<PreviewPanel initialIdeas={[6]} />)
    click('Next')
    expect(push).toHaveBeenCalledWith('/about')
  })

  it('compares with today and comes back to the chosen ideas', () => {
    render(<PreviewPanel initialIdeas={[4, 5]} />)
    click('Compare')
    expect(shown()).toBe('')
    click('Compare')
    expect(shown()).toBe('4 5')
  })

  it('mixes ideas and remembers them in a cookie', () => {
    render(<PreviewPanel initialIdeas={[5]} />)
    click('Mix')
    fireEvent.click(screen.getByRole('checkbox', { name: /^4\./ }))
    expect(shown()).toBe('4 5')
    expect(document.cookie).toContain('design-ideas=4-5')
  })
})
