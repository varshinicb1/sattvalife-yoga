/*
 * Makes saved edits safe to show. The admin page and its service check them too, but a
 * bad or outdated edit must never break a page: anything that does not have the shape of
 * the built-in content falls back to the built-in value, or is left out of a list.
 */

type Bag = Record<string, unknown>
type Lookup = { photos: string[]; venues: string[] }

/** The shape shared by every built-in example of a value. */
type Shape = {
  kind: 'list' | 'bag' | 'string' | 'number' | 'boolean' | 'null'
  nullable: boolean
  item?: Shape
  fields?: Record<string, { shape: Shape; required: boolean }>
}

const isBag = (v: unknown): v is Bag => typeof v === 'object' && v !== null && !Array.isArray(v)
const isLink = (v: string) => /^(https:\/\/|\/(?!\/)|#)/.test(v)
const realDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`))

const PICTURE_KEYS = /^(src|small|image|imageSmall)$/
/** Shown for an entry that needs a picture and has none yet. */
const NO_PICTURE = '/images/opt/lotus-mark-900.webp'
const LINK_KEYS = /^(to|href|url|\w*Url|instagram|facebook)$/

function shapeOf(examples: unknown[]): Shape {
  const nullable = examples.includes(null)
  const real = examples.filter((v) => v !== null && v !== undefined)
  if (Array.isArray(real[0])) return { kind: 'list', nullable, item: shapeOf((real as unknown[][]).flat()) }
  if (isBag(real[0])) {
    const bags = real as Bag[]
    const keys = [...new Set(bags.flatMap(Object.keys))]
    const fields = Object.fromEntries(keys.map((k) => [k, { shape: shapeOf(bags.map((b) => b[k])), required: bags.every((b) => k in b) }]))
    return { kind: 'bag', nullable, fields }
  }
  return { kind: real.length ? (typeof real[0] as Shape['kind']) : 'null', nullable }
}

/** Fields the code reads as something other than plain words. */
function fits(key: string, value: string | number | boolean, lookup: Lookup): boolean {
  const text = typeof value === 'string' ? value : ''
  if (key === 'photo') return lookup.photos.includes(text)
  if (key === 'venueId') return lookup.venues.includes(text)
  if (key === 'firstDate') return realDate(text)
  if (key === 'slug') return /^[a-z0-9][a-z0-9-]*$/.test(text)
  if (key === 'start' || key === 'end') return /^([01]\d|2[0-3]):[0-5]\d$/.test(text)
  if (PICTURE_KEYS.test(key)) return isLink(text)
  if (LINK_KEYS.test(key)) return text === '' || isLink(text)
  if (key === 'price') return typeof value === 'number' && value > 0
  if (key === 'dayIndex') return [0, 1, 2, 3, 4, 5, 6].includes(value as number)
  return true
}

/** The built-in entry that a list item is an edit of, if there is one. */
function originalOf(item: unknown, builtIn: unknown): unknown {
  const name = isBag(item) ? ['id', 'slug'].find((k) => k in item) : undefined
  return name && Array.isArray(builtIn) ? builtIn.find((b) => isBag(b) && b[name] === (item as Bag)[name]) : undefined
}

/** An entry that was added on the admin page and never filled in. */
const isBlank = (v: unknown): boolean =>
  Array.isArray(v) ? v.every(isBlank) : isBag(v) ? Object.entries(v).every(([k, x]) => /^(id|slug|photo|to|w|h)$/.test(k) || isBlank(x)) : v === '' || v === NO_PICTURE

function check(shape: Shape, value: unknown, builtIn: unknown, lookup: Lookup, fixed: boolean, key: string): unknown {
  if (value === null) return shape.nullable ? null : undefined
  if (shape.kind === 'list') {
    if (!Array.isArray(value)) return undefined
    const item = shape.item!
    if (fixed && Array.isArray(builtIn)) {
      return builtIn.map((b, i) => {
        const edit = isBag(b) && 'id' in b ? value.find((v) => isBag(v) && v.id === b.id) : value[i]
        return check(item, edit, b, lookup, true, '') ?? b
      })
    }
    const items = value.map((v) => check(item, v, originalOf(v, builtIn), lookup, false, '')).filter((v) => v !== undefined && !isBlank(v))
    // An empty list of words is a choice, and a new entry may leave a list empty. Otherwise an empty list would leave a page without its content.
    return items.length || (key && (item.kind === 'string' || builtIn === undefined)) ? items : undefined
  }
  if (shape.kind === 'bag') {
    if (!isBag(value)) return undefined
    const original = isBag(builtIn) ? builtIn : {}
    const out: Bag = {}
    for (const [k, field] of Object.entries(shape.fields!)) {
      const next = k in value ? check(field.shape, value[k], original[k], lookup, fixed, k) : undefined
      if (next !== undefined) out[k] = next
      else if (!field.required) continue
      else if (k in original) out[k] = original[k]
      else if (PICTURE_KEYS.test(k)) out[k] = NO_PICTURE
      else return undefined
    }
    return out
  }
  if (typeof value !== 'string' && typeof value !== 'number' && typeof value !== 'boolean') return undefined
  if (typeof value === 'number' && !Number.isFinite(value)) return undefined
  if (shape.kind !== 'null' && typeof value !== shape.kind) return undefined
  return fits(key, value, lookup) ? value : undefined
}

/**
 * Returns the edit in the shape of the built-in value, or undefined when it cannot be used.
 * `fixed` keeps exactly the built-in entries of every list, whatever the edit holds.
 */
export const conform = (builtIn: unknown, value: unknown, lookup: Lookup, fixed = false) =>
  check(shapeOf([builtIn]), value, builtIn, lookup, fixed, '')
