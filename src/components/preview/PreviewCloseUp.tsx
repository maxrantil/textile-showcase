// ABOUTME: Idea 6: opens a project photograph on the whole screen, close enough to follow a thread
// ABOUTME: Drag, scroll or use the arrow keys to move around; Escape or Close to leave
'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { closeUpSrc } from './closeUp'
import './idea-6-close-up.css'

const PHOTOGRAPHS =
  '.desktop-project-img, .mobile-image-container .mobile-image, .preview-photo'

const isOn = () =>
  document.documentElement.dataset.ideas?.split(' ').includes('6')

interface CloseUp {
  small: string
  large: string
  alt: string
  // Holds the shape while the large version loads, so it can open at the clicked spot
  ratio: number
  // Where the photograph was clicked, as shares of its width and height
  x: number
  y: number
}

export function PreviewCloseUp() {
  const pathname = usePathname()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const viewRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number } | null>(null)
  const [closeUp, setCloseUp] = useState<CloseUp | null>(null)

  useEffect(() => {
    if (!pathname?.startsWith('/project/')) return

    const open = (image: HTMLImageElement, x: number, y: number) => {
      const small = image.currentSrc || image.src
      const large = closeUpSrc(small, window.location.origin)
      if (large)
        setCloseUp({
          small,
          large,
          alt: image.alt,
          ratio: image.naturalWidth / image.naturalHeight || 1,
          x,
          y,
        })
    }
    const photographAt = (event: Event) =>
      isOn() && event.target instanceof HTMLImageElement
        ? event.target.closest<HTMLImageElement>(PHOTOGRAPHS)
        : null

    const onClick = (event: MouseEvent) => {
      const image = photographAt(event)
      if (!image) return
      const box = image.getBoundingClientRect()
      open(
        image,
        (event.clientX - box.left) / box.width,
        (event.clientY - box.top) / box.height
      )
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' && event.key !== ' ') return
      const image = photographAt(event)
      if (!image) return
      event.preventDefault()
      open(image, 0.5, 0.5)
    }

    // Photographs come and go (carousel, phone layout), so keep them reachable by keyboard
    const mark = () => {
      for (const image of document.querySelectorAll(PHOTOGRAPHS)) {
        if (isOn()) {
          image.setAttribute('tabindex', '0')
          image.setAttribute('role', 'button')
        } else {
          image.removeAttribute('tabindex')
          image.removeAttribute('role')
        }
      }
    }
    mark()
    const observer = new MutationObserver(mark)
    observer.observe(document.body, { childList: true, subtree: true })
    observer.observe(document.documentElement, {
      attributeFilter: ['data-ideas'],
    })

    document.addEventListener('click', onClick)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      observer.disconnect()
      document.removeEventListener('click', onClick)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [pathname])

  useEffect(() => {
    const dialog = dialogRef.current
    const view = viewRef.current
    if (!closeUp || !dialog || !view) return
    if (!dialog.open) dialog.showModal()
    view.focus()
    view.scrollLeft = closeUp.x * view.scrollWidth - view.clientWidth / 2
    view.scrollTop = closeUp.y * view.scrollHeight - view.clientHeight / 2
  }, [closeUp])

  return (
    <dialog
      ref={dialogRef}
      className="preview-close-up"
      aria-label="Close-up"
      onClose={() => setCloseUp(null)}
      // The project page behind listens for arrows and Escape
      onKeyDown={(event) => event.stopPropagation()}
    >
      {closeUp && (
        <>
          <div
            ref={viewRef}
            className="preview-close-up-view"
            tabIndex={0}
            role="group"
            aria-label="Photograph, use the arrow keys to move around"
            onPointerDown={(event) => {
              if (event.pointerType !== 'mouse') return
              event.preventDefault()
              event.currentTarget.focus()
              event.currentTarget.setPointerCapture(event.pointerId)
              drag.current = { x: event.clientX, y: event.clientY }
            }}
            onPointerMove={(event) => {
              if (!drag.current) return
              event.currentTarget.scrollBy({
                left: drag.current.x - event.clientX,
                top: drag.current.y - event.clientY,
                behavior: 'instant',
              })
              drag.current = { x: event.clientX, y: event.clientY }
            }}
            onPointerUp={() => (drag.current = null)}
            onPointerCancel={() => (drag.current = null)}
          >
            <div
              className="preview-close-up-photo"
              // The version already on the page fills in until the large one is here
              style={{
                aspectRatio: closeUp.ratio,
                backgroundImage: `url("${closeUp.small}")`,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={closeUp.large} alt={closeUp.alt} draggable={false} />
            </div>
          </div>
          <button type="button" onClick={() => dialogRef.current?.close()}>
            Close
          </button>
        </>
      )}
    </dialog>
  )
}
