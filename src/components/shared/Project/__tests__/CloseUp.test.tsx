// ABOUTME: Tests for looking at a project photograph close up: opening, closing, moving around and what it fetches
// jsdom has no layout and no modal dialogs, so those two are filled in here; the browser specs cover the real ones

import { fireEvent, render, screen } from '@testing-library/react'
import { CloseUp } from '../CloseUp'

const source = {
  asset: { _ref: 'image-abc-4000x6000-jpg', _type: 'reference' as const },
}

function renderPhotograph(props = {}) {
  return render(
    <CloseUp source={source} alt="Knitted panels" width={4000} {...props}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/on-the-page.jpg" alt="Knitted panels" />
    </CloseUp>
  )
}
const photograph = () =>
  screen.getByRole('button', { name: 'Close-up: Knitted panels' })
const view = () => screen.getByRole('group', { name: /arrow keys/ })

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function () {
    this.open = false
    this.dispatchEvent(new Event('close'))
  }
})

describe('CloseUp', () => {
  it('fetches nothing large until a close-up opens', () => {
    renderPhotograph()

    expect(document.querySelectorAll('img')).toHaveLength(1)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('opens the large photograph from the button around the photograph', () => {
    renderPhotograph()
    fireEvent.click(photograph())

    expect(screen.getByRole('dialog', { name: 'Close-up' })).toBeVisible()
    const large = view().querySelector('img')!
    expect(large).toHaveAttribute('alt', 'Knitted panels')
    const url = new URL(large.src)
    expect(url.hostname).toBe('cdn.sanity.io')
    expect(url.searchParams.get('w')).toBe('4000')
    expect(url.searchParams.get('fit')).toBe('max')
    expect(view()).toHaveFocus()
  })

  it('opens at the spot that was clicked', () => {
    renderPhotograph()
    jest.spyOn(photograph(), 'getBoundingClientRect').mockReturnValue({
      left: 100,
      top: 0,
      width: 200,
      height: 300,
    } as DOMRect)
    const size = (name: 'scroll' | 'client', width: number, height: number) => {
      for (const [side, value] of [
        ['Width', width],
        ['Height', height],
      ] as const)
        jest
          .spyOn(HTMLElement.prototype, `${name}${side}`, 'get')
          .mockReturnValue(value)
    }
    size('scroll', 2000, 3000)
    size('client', 1000, 800)

    // Three quarters across, one third down
    fireEvent.click(photograph(), { clientX: 250, clientY: 100, detail: 1 })
    expect(view().scrollLeft).toBe(1000)
    expect(view().scrollTop).toBe(600)
    jest.restoreAllMocks()
  })

  it('closes with the Close button and can be opened again', () => {
    renderPhotograph()
    fireEvent.click(photograph())
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    fireEvent.click(photograph())
    expect(screen.getByRole('dialog')).toBeVisible()
  })

  it('marks the focus only for visitors who use the keyboard', () => {
    renderPhotograph()
    jest.spyOn(photograph(), 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 200,
      height: 300,
    } as DOMRect)
    fireEvent.click(photograph(), { detail: 1 })
    expect(view()).toHaveClass('close-up-view-pointed')

    fireEvent.keyDown(view(), { key: 'Tab' })
    expect(view()).not.toHaveClass('close-up-view-pointed')
  })

  it('keeps its key presses from the page behind it', () => {
    const onWindow = jest.fn()
    window.addEventListener('keydown', onWindow)
    renderPhotograph()
    fireEvent.click(photograph())
    fireEvent.keyDown(view(), { key: 'ArrowRight' })
    fireEvent.keyDown(screen.getByRole('button', { name: 'Close' }), {
      key: 'ArrowRight',
    })
    window.removeEventListener('keydown', onWindow)

    expect(onWindow).not.toHaveBeenCalled()
  })

  it('goes back to the photograph on the page when the large one fails', () => {
    renderPhotograph()
    fireEvent.click(photograph())
    fireEvent.error(view().querySelector('img')!)

    expect(view().querySelector('img')).toHaveAttribute(
      'src',
      expect.stringContaining('/on-the-page.jpg')
    )
  })

  it('does not show an original beyond what it holds', () => {
    renderPhotograph({
      source: {
        asset: { _ref: 'image-abc-842x1123-jpg', _type: 'reference' as const },
      },
    })
    fireEvent.click(photograph())

    const photo = view().firstElementChild as HTMLElement
    expect(photo.style.getPropertyValue('--original-width')).toBe('842px')
  })

  it('leaves the photograph alone in a browser without modal dialogs', () => {
    Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal')
    renderPhotograph()
    fireEvent.click(photograph())

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
