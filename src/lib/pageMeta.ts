import type { BlogPost } from '../data/content'

/*
 * One title and description per page. Used twice: usePageMeta() keeps the browser
 * tab in sync, and build/page-html.ts writes them into a real HTML file per page,
 * because link previews (WhatsApp, Facebook, iMessage) do not run JavaScript.
 * Every page route in App.tsx needs an entry here, or its URL answers 404.
 * Keep this file free of browser APIs and "@/" value imports: the build loads it.
 */
export interface PageMeta {
  title: string
  desc: string
}

export const SITE_URL = 'https://sattvalife.yoga'

export const ROUTE_META: Record<string, PageMeta> = {
  '/': {
    title: 'Sattvalife Yoga | Yoga Classes in Oadby, Leicester',
    desc: 'Restorative & Vinyasa yoga in Oadby, Leicester, plus Pilates, breathwork, corporate yoga and wellness celebrations. Rated 5.0 from 62 Google reviews.',
  },
  '/classes': {
    title: 'Classes & Timetable | Sattvalife Yoga Leicester',
    desc: 'Tuesday evenings, 6:30pm at Trinity Methodist Church, Oadby. See what the class involves, who it suits and what it costs, then book online from £10.',
  },
  '/contact': {
    title: 'Contact Us | Sattvalife Yoga Leicester',
    desc: 'Ask us anything about classes, celebrations or yoga at your workplace, or register as a new student before your first class.',
  },
  '/cookies': {
    title: 'Cookies | Sattvalife Yoga Leicester',
    desc: 'How Sattvalife Yoga uses cookies and local storage. No advertising or tracking cookies.',
  },
  '/accessibility': {
    title: 'Accessibility | Sattvalife Yoga Leicester',
    desc: 'Our accessibility statement: what we have done, where we fall short, and how to tell us about a problem.',
  },
  '/teachers': {
    title: 'Our Teachers | Sattvalife Yoga Leicester',
    desc: 'Meet Amisha Soni and Nish Soni, the teachers behind Sattvalife Yoga in Leicester.',
  },
  '/corporate': {
    title: 'Corporate Yoga in Leicester | Sattvalife@Work',
    desc: 'Yoga for teams in Leicester: on-site and online sessions, desk stretches and wellbeing mornings for teams across Leicestershire. Request a proposal.',
  },
  '/experiences': {
    title: 'Wellness Celebrations & Experiences | Sattvalife Yoga Leicester',
    desc: 'Baby showers, birthdays and hen parties hosted as a wellness experience in Leicester: Bollywood yoga and dance, Pilates, sound baths and breathwork.',
  },
  '/reviews': {
    title: 'Reviews | Sattvalife Yoga Leicester',
    desc: 'Rated 5.0 on Google from 62 reviews. Read what students and teams say about Sattvalife Yoga.',
  },
  '/blog': {
    title: 'Journal | Sattvalife Yoga Leicester',
    desc: 'Yoga tips, wellbeing insights and class news from Sattvalife Yoga in Leicester.',
  },
  '/registration': {
    title: 'Registration & Health Form | Sattvalife Yoga Leicester',
    desc: 'New to Sattvalife? Complete the short registration and health form before your first class.',
  },
  '/privacy': {
    title: 'Privacy Policy | Sattvalife Yoga Leicester',
    desc: 'How Sattvalife Yoga collects, uses and protects your personal data under UK GDPR.',
  },
  '/posture-lab': {
    title: 'Posture Lab: Free Yoga Practice Aid | Sattvalife Yoga',
    desc: 'A free in-browser practice aid from Sattvalife Yoga: hold a pose in front of your camera and get simple tips as you go. Your video never leaves your device.',
  },
  '/checkout': {
    title: 'Book & Pay | Sattvalife Yoga Oadby, Leicester',
    desc: 'Book the Tuesday Restorative & Vinyasa class in Oadby: drop in for £10 or join Monthly Flow for £35. Secure payment through Stripe.',
  },
  '/terms': {
    title: 'Terms & Conditions | Sattvalife Yoga Leicester',
    desc: 'Booking, payment, cancellation and safety terms for Sattvalife Yoga classes in Leicester.',
  },
}

export const NOT_FOUND: PageMeta = { title: 'Page not found | Sattvalife Yoga', desc: ROUTE_META['/'].desc }

export const postMeta = (post: Pick<BlogPost, 'title' | 'excerpt'>): PageMeta => ({
  title: `${post.title} | Sattvalife Journal`,
  desc: post.excerpt,
})
