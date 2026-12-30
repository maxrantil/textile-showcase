// ABOUTME: Idea 1: tells the CSS which project is in view, on its own page or in the gallery
'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { COLOUR_PAIRS, slugFromPath } from './colourPairs'
import './idea-1-colour.css'

/** The gallery item that is current: marked as such on desktop, nearest the middle on phones */
function findCurrentItem(): Element | null {
  const track = document.querySelector<HTMLElement>('.desktop-gallery-track')
  if (track?.offsetParent) return track.querySelector('[data-active="true"]')

  const middle = window.innerHeight / 2
  let nearest: Element | null = null
  let distance = Infinity
  for (const item of document.querySelectorAll('.mobile-gallery-item')) {
    const box = item.getBoundingClientRect()
    const away = Math.abs((box.top + box.bottom) / 2 - middle)
    if (away < distance) {
      nearest = item
      distance = away
    }
  }
  return nearest
}

export function PreviewColour() {
  const pathname = usePathname()

  useEffect(() => {
    const root = document.documentElement
    root.dataset.page = pathname === '/contact' ? 'contact' : ''

    const update = () => {
      const slug =
        slugFromPath(pathname) ??
        slugFromPath(findCurrentItem()?.getAttribute('href'))
      const pair = slug ? COLOUR_PAIRS[slug] : undefined
      root.toggleAttribute('data-pair', Boolean(pair))
      if (!pair) return
      root.style.setProperty('--pair-page', pair.page)
      root.style.setProperty('--pair-text', pair.text)
    }
    update()

    let frame = 0
    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }
    const observer = new MutationObserver(schedule)
    const track = document.querySelector('.desktop-gallery-track')
    if (track) {
      observer.observe(track, {
        subtree: true,
        attributeFilter: ['data-active'],
      })
    }
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [pathname])

  return null
}
