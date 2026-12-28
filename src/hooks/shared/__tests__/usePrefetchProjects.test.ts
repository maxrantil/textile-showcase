// ABOUTME: Tests that the previous and next project pages are fetched in full before a click
import { renderHook } from '@testing-library/react'
import { usePrefetchProjects } from '../usePrefetchProjects'

const mockRouter = { prefetch: jest.fn() }
jest.mock('next/navigation', () => ({ useRouter: () => mockRouter }))

describe('usePrefetchProjects', () => {
  it('fetches both neighbours in full, once', () => {
    const { rerender } = renderHook(() => usePrefetchProjects('a', 'b'))
    rerender()

    expect(mockRouter.prefetch.mock.calls).toEqual([
      ['/project/a', { kind: 'full' }],
      ['/project/b', { kind: 'full' }],
    ])
  })

  it('skips a missing neighbour', () => {
    renderHook(() => usePrefetchProjects(undefined, 'b'))

    expect(mockRouter.prefetch.mock.calls).toEqual([
      ['/project/b', { kind: 'full' }],
    ])
  })

  it('fetches nothing without neighbours', () => {
    renderHook(() => usePrefetchProjects(undefined, undefined))

    expect(mockRouter.prefetch).not.toHaveBeenCalled()
  })
})
