import * as content from '../data/content'
import { PHOTOS } from '../data/photos'

/*
 * What the studio can change on its admin page. Every array or object exported from
 * content.ts is editable without being listed here, so a new one needs no extra work.
 * build/editable.ts publishes the built-in values as /editable.json for the admin page,
 * and siteEdits.ts lays the saved changes over them in the browser.
 * Keep this file free of browser APIs and "@/" value imports: the build loads it.
 */

/** Edited on their own pages. */
const OWN_PAGE = ['TIMETABLE', 'CLASSES', 'COURSES', 'BLOG_POSTS']

/** The code relies on these exact entries: their words can change, but none can be added or removed. */
export const FIXED = ['SOCIALS', 'COURSES', 'REGISTRATION_FORM']

const TITLES: Record<string, string> = {
  STORY: 'Home: first screen and what Sattva means',
  ROOMS: 'Home: the singing bowls',
  SERVICES: 'Our services',
  PRACTICES: 'What we bring to every service',
  INSTRUCTORS: 'Teachers',
  FAQS: 'Questions and answers',
  REVIEWS: 'Google reviews',
  RATING: 'Google rating',
  CONTACT: 'Contact details',
  SOCIALS: 'Social media links',
  MAP: 'Map on the contact page',
  BRAND: 'Name and tagline',
  FOCUS_AREAS: 'Focus areas',
  UPCOMING: 'Looking for another day',
  ONLINE: 'Online classes',
  CORPORATE: 'Corporate wellness page',
  CELEBRATION_OCCASIONS: 'Special occasions: the occasions',
  CELEBRATION_MENU: 'Special occasions: what we can bring',
  VINYASA: 'About Vinyasa',
  JOURNEY: 'Our journey',
  WELCOME: 'Welcome',
  FEEDBACK: 'Feedback page',
  REGISTRATION_FORM: 'Registration form',
}

const HELP: Record<string, string> = {
  SERVICES: 'These make the menu, the cards on the home page and the page of each service. Corporate Wellness and Special Occasions have longer pages, edited further down.',
  SOCIALS: 'Leave a link empty to hide its icon.',
  REVIEWS: 'Only add reviews that are on your Google page, word for word.',
  REGISTRATION_FORM: 'The waiver is legal wording. Please have changes checked before you save them.',
}

/** In the order above, with blocks that have no title yet at the end. */
const position = (key: string) => Object.keys(TITLES).indexOf(key) + 1 || 1000
const humanise = (key: string) => key.charAt(0) + key.slice(1).toLowerCase().replace(/_/g, ' ')

/** The live arrays and objects, by export name. */
export const BLOCKS = Object.fromEntries(
  Object.entries(content).filter(([, value]) => typeof value === 'object' && value !== null),
) as Record<string, object>

export const editableJson = () => ({
  sections: Object.entries(BLOCKS)
    .filter(([key]) => !OWN_PAGE.includes(key))
    .sort(([a], [b]) => position(a) - position(b))
    .map(([key, value]) => ({
      key,
      title: TITLES[key] ?? humanise(key),
      value,
      ...(HELP[key] ? { help: HELP[key] } : {}),
      ...(FIXED.includes(key) ? { fixed: true } : {}),
    })),
  photos: Object.fromEntries(
    Object.entries(PHOTOS).map(([id, { where, ratio, supply, src, alt, stock, scene }]) => [id, { where, ratio, supply, src, alt, ...(stock || scene ? { stock: true } : {}) }]),
  ),
  blog: content.BLOG_POSTS,
  timetable: { venues: content.TIMETABLE.venues, classes: content.CLASSES },
  courses: content.COURSES,
})
