// ABOUTME: Tests that the previous and next project pages are fetched in full before a click
import { renderHook } from '@testing-library/react'
import { usePrefetchProjects } from '../usePrefetchProjects'

const mockRouter = { prefetch: jest.fn() }
jest.mock('next/navigation', () => ({ useRouter: () => mockRouter }))

const setReadyState = (state: DocumentReadyState) =>
  Object.defineProperty(document, 'readyState', {
    configurable: true,
    get: () => state,
  })

describe('usePrefetchProjects', () => {
  beforeEach(() => setReadyState('complete'))

  it('waits until the page has loaded, so it never competes with the first image', () => {
    setReadyState('interactive')
    renderHook(() => usePrefetchProjects('a', 'b'))
    expect(mockRouter.prefetch).not.toHaveBeenCalled()

    window.dispatchEvent(new Event('load'))
    expect(mockRouter.prefetch).toHaveBeenCalledTimes(2)
  })

  it('fetches nothing after the visitor left before the page had loaded', () => {
    setReadyState('interactive')
    renderHook(() => usePrefetchProjects('a', 'b')).unmount()

    window.dispatchEvent(new Event('load'))
    expect(mockRouter.prefetch).not.toHaveBeenCalled()
  })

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
