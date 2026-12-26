import { useEffect } from 'react'

const MOST = 5 // degrees

/** Cards lean towards the mouse. One listener for the whole page; `.panel` in index.css does the turning. */
export function useTilt() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return
    let card: HTMLElement | null = null
    const rest = () => {
      card?.style.removeProperty('--tilt-x')
      card?.style.removeProperty('--tilt-y')
      card = null
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const over = e.target instanceof Element ? e.target.closest<HTMLElement>('main .panel:not(form)') : null
      if (over !== card) rest()
      if (!over) return
      card = over
      const box = over.getBoundingClientRect()
      // A wide card swings its ends much further, so it turns less
      const most = MOST * Math.min(1, 420 / box.width)
      over.style.setProperty('--tilt-y', `${((e.clientX - box.left) / box.width - 0.5) * 2 * most}deg`)
      over.style.setProperty('--tilt-x', `${(0.5 - (e.clientY - box.top) / box.height) * 2 * most}deg`)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', rest)
    return () => {
      rest()
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', rest)
    }
  }, [])
}
