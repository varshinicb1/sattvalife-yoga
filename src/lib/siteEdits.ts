import { CLASSES, CONTACT, COURSES, SOCIALS, TIMETABLE, type ClassEntry, type Course, type Venue } from '@/data/content'
import { PHOTOS, type PhotoKey, type PhotoSlot } from '@/data/photos'
import { conform } from '@/lib/conform'
import { BLOCKS, FIXED } from '@/lib/editable'
import { isRunning } from '@/lib/schedule'

/*
 * Lays the studio's saved changes (GET /api/site on the CMS Worker) over content.ts and
 * photos.ts. The exported arrays and objects are changed in place, so pages keep reading
 * plain data. Two rules follow from that:
 *  - read content inside a component or function, never in a constant at the top of a file;
 *  - useCmsContent() re-renders the app once the changes are in.
 * The last changes are kept in localStorage, so a returning visitor sees them at once.
 */

export interface SiteEdits {
  content?: Record<string, unknown>
  photos?: Record<string, unknown>
}

const STORE = 'sattvalife-site-edits'
const BUILT_IN = structuredClone(BLOCKS) as Record<string, unknown>
const BUILT_IN_PHOTOS = structuredClone(PHOTOS)

const isBag = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

function refill(target: object, next: unknown) {
  if (Array.isArray(target)) target.splice(0, target.length, ...(next as unknown[]))
  else {
    for (const key of Object.keys(target)) if (!(key in (next as object))) delete (target as Record<string, unknown>)[key]
    Object.assign(target, next)
  }
}

let edited: string[] = []
/** Whether a block has a saved change that is in use. */
export const isEdited = (block: string) => edited.includes(block)

export function applyEdits(edits: SiteEdits) {
  const content = isBag(edits.content) ? edits.content : {}
  const photos = isBag(edits.photos) ? edits.photos : {}
  const slots = Object.keys(BUILT_IN_PHOTOS)
  const usable: Record<string, unknown> = {}

  const pick = (block: string, venues: string[]) => {
    const value = block in content ? conform(BUILT_IN[block], content[block], { photos: slots, venues }, FIXED.includes(block)) : undefined
    if (value !== undefined) usable[block] = value
    return value ?? BUILT_IN[block]
  }

  const timetable = pick('TIMETABLE', []) as typeof TIMETABLE
  const venues = timetable.venues.map((v: Venue) => v.id)
  // The two halves of the timetable are only safe together: every class needs its venue and every venue its class.
  const classes = pick('CLASSES', venues) as ClassEntry[]
  if (!venues.every((id) => classes.some((c) => c.venueId === id)) || !classes.every((c) => venues.includes(c.venueId))) {
    delete usable.TIMETABLE
    delete usable.CLASSES
  }
  for (const block of Object.keys(BLOCKS)) if (block !== 'TIMETABLE' && block !== 'CLASSES' && block !== 'BLOG_POSTS') pick(block, venues)

  for (const block of Object.keys(BLOCKS)) refill(BLOCKS[block], structuredClone(usable[block] ?? BUILT_IN[block]))
  edited = Object.keys(usable)

  if (isEdited('COURSES')) {
    const original = BUILT_IN.COURSES as Course[]
    COURSES.forEach((c, i) => { c.price ??= original[i].price })
    // A class without its own price is paid for with the drop-in link, so it shows the drop-in price.
    const dropIn = COURSES.find((c) => c.id === 'dropIn')?.price
    if (dropIn) for (const c of CLASSES) if (c.price !== null && !c.ownPrice) c.price = dropIn
  }

  for (const id of slots as PhotoKey[]) {
    const original = BUILT_IN_PHOTOS[id]
    const edit = photos[id]
    const src = isBag(edit) && typeof edit.src === 'string' && /^(https:\/\/|\/(?!\/))/.test(edit.src) ? edit.src : null
    // A description only makes sense with the picture it was written for.
    const alt = src && isBag(edit) && typeof edit.alt === 'string' && edit.alt.trim() ? edit.alt : original.alt
    const next: PhotoSlot = src && src !== original.src
      // The other sizes, light, loop and notes all belong to the picture that was replaced.
      ? { ...original, src, alt, srcSet: undefined, sizes: undefined, wideSrc: undefined, tallSrc: undefined, relit: undefined, scene: undefined, footage: undefined, stock: undefined }
      : { ...original, alt }
    refill(PHOTOS[id], next)
  }
}

/** Keeps the opening times and links that search engines read in step with the timetable. */
export function syncSearchMarkup() {
  const script = document.querySelector('script[type="application/ld+json"]')
  if (!script?.textContent || !['TIMETABLE', 'CONTACT', 'SOCIALS'].some(isEdited)) return
  try {
    const data = JSON.parse(script.textContent)
    data.telephone = CONTACT.whatsapp.replace(/[^\d+]/g, '')
    data.sameAs = [...SOCIALS.flatMap((s) => (s.url ? [s.url] : [])), data.url]
    data.openingHoursSpecification = TIMETABLE.venues.filter(isRunning).map((v) => ({
      '@type': 'OpeningHoursSpecification', dayOfWeek: v.day, opens: v.start, closes: v.end,
    }))
    script.textContent = JSON.stringify(data)
  } catch {
    /* the markup in index.html stays as it is */
  }
}

/** Applies fresh changes and remembers them for the next visit. */
export function saveEdits(edits: SiteEdits) {
  applyEdits(edits)
  try {
    localStorage.setItem(STORE, JSON.stringify({ content: edits.content, photos: edits.photos }))
  } catch {
    /* private browsing or full storage: the changes still show, just a moment later next time */
  }
}

try {
  const saved: unknown = JSON.parse(localStorage.getItem(STORE) ?? 'null')
  if (isBag(saved)) applyEdits(saved)
} catch {
  /* nothing usable was kept */
}
