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
  /** Keep the page out of search results. Leave it out of sitemap.xml too. */
  noindex?: true
}

export const SITE_URL = 'https://sattvalife.yoga'

export const ROUTE_META: Record<string, PageMeta> = {
  '/': {
    title: 'Sattvalife Yoga & Wellness | Leicester',
    desc: 'Yoga, breath and stillness for people, couples, groups and teams in Leicester. Weekly classes in Oadby, private sessions and special occasions. Rated 5.0 on Google.',
  },
  '/classes': {
    title: 'Book a Session: Classes & Timetable | Sattvalife Yoga Leicester',
    desc: 'Tuesday evenings, 6:30pm in Oadby, with Wednesday evenings in Thurnby coming next. See what the class involves, who it suits and what it costs.',
  },
  '/contact': {
    title: 'Contact Us | Sattvalife Yoga Leicester',
    desc: 'Ask us anything about classes, celebrations or yoga at your workplace, or register as a new student before your first class.',
  },
  '/feedback': {
    title: 'Feedback | Sattvalife Yoga Leicester',
    desc: 'Been to a class or an event with Sattvalife Yoga? Tell us what you enjoyed and what could be better.',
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
    title: 'About Us: Amisha & Nish Soni | Sattvalife Yoga Leicester',
    desc: 'Our story, and the two people behind Sattvalife Yoga in Leicester.',
  },
  '/services': {
    title: 'Our Services | Sattvalife Yoga & Wellness, Leicester',
    desc: 'Individual, couples, group, women’s and corporate wellness, and bespoke special occasions, from Sattvalife Yoga in Leicester.',
  },
  '/services/individual-wellness': {
    title: 'Individual Wellness | Private Yoga in Leicester | Sattvalife',
    desc: 'Private one-to-one yoga, Pilates, breathwork and meditation in Leicester, planned around your body, your goals and your week.',
  },
  '/services/couples-wellness': {
    title: 'Couples Wellness | Yoga for Two in Leicester | Sattvalife',
    desc: 'Private sessions for two in Leicester: gentle yoga side by side, breathwork, candle meditation and sound baths.',
  },
  '/services/group-wellness': {
    title: 'Group Wellness | Classes & Workshops in Leicester | Sattvalife',
    desc: 'Small weekly yoga classes, private groups for friends and family, and pop-up workshops across Leicestershire.',
  },
  '/services/womens-wellness': {
    title: 'Women’s Wellness | Yoga for Women in Leicester | Sattvalife',
    desc: 'Yoga, Pilates, breathwork and restorative sessions for women in Leicester, one to one or as a private group.',
  },
  '/services/corporate-wellness': {
    title: 'Corporate Wellness | Workplace Yoga in Leicester | Sattvalife',
    desc: 'Yoga for teams in Leicester: on-site and online sessions, desk stretches and wellbeing mornings for teams across Leicestershire. Request a proposal.',
  },
  '/services/special-occasions': {
    title: 'Bespoke Special Occasion Experiences | Sattvalife Leicester',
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
    title: 'Posture Lab | Sattvalife Yoga',
    desc: 'Posture Lab is not open to the public at the moment.',
    noindex: true,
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

/** For a service added on the admin page. The built-in ones have their own entry above. */
export const serviceMeta = (service: { name: string; page?: { intro: string } }): PageMeta => ({
  title: `${service.name} | Sattvalife Yoga, Leicester`,
  desc: service.page?.intro ?? ROUTE_META['/services'].desc,
})
