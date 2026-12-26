/**
 * Top-bar routes. "Our Services" opens the menu of SERVICES (content.ts) and sits
 * after About; "Book a Session" is the gold button beside these. The client asked
 * for this set on 26 December 2026.
 */
export const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/teachers' },
  { label: 'Our Services', to: '/services' },
  { label: 'Reviews', to: '/reviews' },
  { label: 'Journal', to: '/blog' },
  { label: 'Contact', to: '/contact' },
]

/** Where every "Book a Session" link in the menu and footer goes: the timetable. */
export const BOOK_LINK = { label: 'Book a Session', to: '/classes' }

/** Footer "Explore" column. */
export const FOOTER_EXPLORE = [
  { label: 'About us', to: '/teachers' },
  { label: 'Online Wellness', to: '/classes#online' },
  { label: 'Reviews', to: '/reviews' },
  { label: 'Journal', to: '/blog' },
  { label: 'Register', to: '/registration' },
  { label: 'Feedback', to: '/feedback' },
  { label: 'Contact', to: '/contact' },
]

/** The four policy pages, in the footer and at the end of each policy. */
export const LEGAL_LINKS = [
  { label: 'Privacy', to: '/privacy' },
  { label: 'Cookies', to: '/cookies' },
  { label: 'Terms & Conditions', to: '/terms' },
  { label: 'Accessibility', to: '/accessibility' },
]
