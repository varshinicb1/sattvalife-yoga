import { useEffect, useState } from 'react'

interface NetworkInformation {
  saveData?: boolean
  effectiveType?: string
}

/**
 * Whether footage may play here. Starts false, so the page always paints its
 * still pictures first, and stays false for people who prefer less motion, have
 * data saving on, or are on a slow connection.
 */
export function useMotionOk() {
  const [ok, setOk] = useState(false)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection
    const slow = Boolean(connection?.saveData) || /2g|3g/.test(connection?.effectiveType ?? '')
    const update = () => setOk(!reduce.matches && !slow)

    if (document.readyState === 'complete') update()
    else window.addEventListener('load', update, { once: true })
    reduce.addEventListener('change', update)
    return () => {
      window.removeEventListener('load', update)
      reduce.removeEventListener('change', update)
    }
  }, [])

  return ok
}
