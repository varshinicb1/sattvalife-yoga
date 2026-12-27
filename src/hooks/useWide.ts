import { useSyncExternalStore } from 'react'

const lists = new Map<string, MediaQueryList>()
const list = (query: string) => {
  let mql = lists.get(query)
  if (!mql) lists.set(query, (mql = window.matchMedia(query)))
  return mql
}

/** True from `min` pixels wide, and it follows a turned phone or a resized window. */
export function useWide(min = 1024) {
  const query = `(min-width: ${min}px)`
  return useSyncExternalStore(
    (changed) => {
      list(query).addEventListener('change', changed)
      return () => list(query).removeEventListener('change', changed)
    },
    () => list(query).matches,
  )
}
