// ABOUTME: Makes a project photograph a button that shows it larger than the screen, at the spot that was clicked
// Drag, scroll or use the arrow keys to move around; Close or Escape to leave. The large file is fetched only then
'use client'

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import type { ImageSource } from '@/types/textile'
import { getImageSize } from '@/utils/image-helpers'
import { closeUpImageSrc } from '@/utils/image-sources'

interface CloseUpProps {
  source: ImageSource
  alt: string
  // How many pixels wide the large version is fetched; never more than the original has
  width: number
  className?: string
  // While the photograph on the page has failed to load
  disabled?: boolean
  // The photograph as the page shows it
  children: ReactNode
}

interface Spot {
  // The version already on the page, shown until the large one is here
  small: string
  // Shares of the photograph's width and height
  x: number
  y: number
  // Opened by mouse or finger, not by keyboard
  pointed: boolean
}

export function CloseUp({
  source,
  alt,
  width,
  className = '',
  disabled = false,
  children,
}: CloseUpProps) {
  const [spot, setSpot] = useState<Spot | null>(null)

  const open = (event: MouseEvent<HTMLButtonElement>) => {
    // Safari before 15.4 has no modal dialogs
    if (!('showModal' in HTMLDialogElement.prototype)) return

    const image = event.currentTarget.querySelector('img')
    const box = event.currentTarget.getBoundingClientRect()
    // A key press has no position; it opens the middle
    const pointed = event.detail > 0 && box.width > 0 && box.height > 0
    setSpot({
      small: image?.currentSrc || image?.src || '',
      x: pointed ? (event.clientX - box.left) / box.width : 0.5,
      y: pointed ? (event.clientY - box.top) / box.height : 0.5,
      pointed,
    })
  }

  return (
    <>
      <button
        type="button"
        className={`close-up-button ${className}`}
        aria-label={`Close-up: ${alt}`}
        aria-haspopup="dialog"
        disabled={disabled}
        onClick={open}
      >
        {children}
      </button>
      {/* Outside the page's own markup, where the carousel listens to the wheel */}
      {spot &&
        createPortal(
          <CloseUpDialog
            source={source}
            alt={alt}
            width={width}
            spot={spot}
            onClose={() => setSpot(null)}
          />,
          document.body
        )}
    </>
  )
}

interface CloseUpDialogProps {
  source: ImageSource
  alt: string
  width: number
  spot: Spot
  onClose: () => void
}

function CloseUpDialog({
  source,
  alt,
  width,
  spot,
  onClose,
}: CloseUpDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const viewRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number } | null>(null)
  const [hasFailed, setHasFailed] = useState(false)
  // Safari marks the focus after a click too; the mark is for keyboard users
  const [usesPointer, setUsesPointer] = useState(spot.pointed)
  const size = getImageSize(source)

  useEffect(() => {
    const dialog = dialogRef.current
    const view = viewRef.current
    if (!dialog || !view) return

    if (!dialog.open) dialog.showModal()
    view.focus()
    view.scrollLeft = spot.x * view.scrollWidth - view.clientWidth / 2
    view.scrollTop = spot.y * view.scrollHeight - view.clientHeight / 2
  }, [spot])

  return (
    <dialog
      ref={dialogRef}
      className="close-up"
      aria-label="Close-up"
      onClose={onClose}
      // The page behind goes to another image or page on arrows, letters and Escape
      onKeyDown={(event) => {
        event.stopPropagation()
        setUsesPointer(false)
      }}
    >
      <div
        ref={viewRef}
        className={`close-up-view ${usesPointer ? 'close-up-view-pointed' : ''}`}
        tabIndex={0}
        role="group"
        aria-label="Photograph, move around with the arrow keys"
        onPointerDown={(event) => {
          // Fingers scroll by themselves
          if (event.pointerType !== 'mouse' || event.button !== 0) return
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
          className="close-up-photo"
          style={
            {
              '--original-width': size ? `${size.width}px` : undefined,
              aspectRatio: size ? size.width / size.height : undefined,
              backgroundImage: `url("${spot.small}")`,
            } as CSSProperties
          }
        >
          {/* Straight from the CDN: the page's own optimizer is for the sizes pages show */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={hasFailed ? spot.small : closeUpImageSrc(source, width)}
            alt={alt}
            draggable={false}
            onError={() => setHasFailed(true)}
          />
        </div>
      </div>
      <button
        type="button"
        className="close-up-close"
        onClick={() => dialogRef.current?.close()}
      >
        Close
      </button>
    </dialog>
  )
}
