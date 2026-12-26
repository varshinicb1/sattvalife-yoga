import { useSyncExternalStore } from 'react'
import type { Venue } from '@/data/content'
import { CMS_API_BASE } from '@/hooks/useCmsContent'
import { postJson, SubmitError } from '@/lib/api'
import { nextSessions, sessionId } from '@/lib/schedule'

/**
 * Exceptions to the weekly rule in content.ts: cancelled dates and places left.
 * They come from the studio's service. If it cannot be reached, the plain weekly
 * dates are shown and booking works as it did before, without a limit.
 */
export interface ClassDate {
  id: string
  status: 'open' | 'cancelled' | 'full'
  note: string
  /** null when the studio has not set a limit. */
  placesLeft: number | null
}

type Dates = ReadonlyMap<string, ClassDate>

let state: Dates = new Map()
let loadedAt = 0
const listeners = new Set<() => void>()

const isClassDate = (v: unknown): v is ClassDate => {
  const d = v as ClassDate | null
  return typeof d?.id === 'string' && ['open', 'cancelled', 'full'].includes(d.status)
}

export async function refreshClassDates() {
  loadedAt = Date.now()
  try {
    const res = await fetch(`${CMS_API_BASE}/api/sessions`)
    if (!res.ok) return
    const body = (await res.json()) as { dates?: unknown }
    if (!Array.isArray(body.dates)) return
    state = new Map(body.dates.filter(isClassDate).map((d) => [d.id, d]))
    listeners.forEach((l) => l())
  } catch {
    /* keep the weekly dates */
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  if (Date.now() - loadedAt > 60_000) void refreshClassDates()
  return () => {
    listeners.delete(listener)
  }
}

const getSnapshot = () => state

export const useClassDates = (): Dates => useSyncExternalStore(subscribe, getSnapshot, getSnapshot)

/** The next classes that are going ahead, plus any cancelled ones that fall before the last of them. */
export function comingClasses(venue: Venue, count: number, dates: Dates) {
  const going: Date[] = []
  const cancelled: { date: Date; note: string }[] = []
  for (const date of nextSessions(venue, 16)) {
    if (going.length === count) break
    const known = dates.get(sessionId(venue, date))
    if (known?.status === 'cancelled') cancelled.push({ date, note: known.note })
    else going.push(date)
  }
  return { going, cancelled }
}

/**
 * Keeps a place for half an hour while the visitor pays. Returns the hold's id,
 * or null when the class has no limit. Throws SubmitError if it just filled up
 * or was cancelled.
 */
export async function holdPlace(id: string): Promise<string | null> {
  try {
    const { holdId } = (await postJson('/api/sessions/hold', { id })) as { holdId?: unknown }
    return typeof holdId === 'string' && /^[0-9a-f]{16}$/.test(holdId) ? holdId : null
  } catch (err) {
    void refreshClassDates()
    throw err instanceof SubmitError ? err : new SubmitError('Please try again.')
  }
}
