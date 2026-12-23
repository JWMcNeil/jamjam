'use client'

import { useEffect } from 'react'

/** Points the light on every `[data-lit]` button at the cursor. Renders nothing. */
export function LitPointer() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
      return
    }
    let frame = 0
    let x = 0
    let y = 0
    const paint = () => {
      frame = 0
      const buttons = [...document.querySelectorAll<HTMLElement>('[data-lit]')]
      const rects = buttons.map((button) => button.getBoundingClientRect())
      buttons.forEach((button, i) => {
        button.style.setProperty('--lit-x', `${x - rects[i]!.left}px`)
        button.style.setProperty('--lit-y', `${y - rects[i]!.top}px`)
      })
    }
    const onMove = (event: PointerEvent) => {
      x = event.clientX
      y = event.clientY
      frame ||= requestAnimationFrame(paint)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(frame)
    }
  }, [])

  return null
}
