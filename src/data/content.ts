import type { PhotoKey } from '@/data/photos'

/**
 * Static site content: the defaults that ship in the bundle.
 * Copy is sourced from the original sattvalife.yoga site; useCmsContent overlays
 * any fields the owner edits in the admin app.
 */

export const BRAND = {
  name: 'Sattvalife Yoga',
  tagline: 'Reset Lifestyle, with Modern Yoga',
  location: 'Leicester, UK',
  copyright: 'Sattvalife Yoga',
}

/** Contact channels. WhatsApp can be overridden from the admin app (Settings). */
export const CONTACT = {
  whatsapp: '+44 7551 100218',
  email: 'info@sattvalife.yoga',
  instagram: 'https://www.instagram.com/sattvalifeyoga/',
  facebook: 'https://www.facebook.com/sattvalifeyoga',
  whatsappMessage: "Hi! I'd like to know more about Sattvalife Yoga classes in Leicester.",
}

/**
 * Social accounts. Only entries with a url are rendered, so TikTok and YouTube
 * appear across the site the moment their links are filled in here.
 */
export const SOCIALS: { id: 'instagram' | 'facebook' | 'tiktok' | 'youtube'; label: string; url: string | null }[] = [
  { id: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/sattvalifeyoga/' },
  { id: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/sattvalifeyoga' },
  { id: 'tiktok', label: 'TikTok', url: null },
  { id: 'youtube', label: 'YouTube', url: null },
]

/** The map on the Contact page: Oadby and Thurnby together, never the hall. */
export const MAP = {
  heading: 'Oadby & Thurnby, Leicester',
  label: 'Map of Oadby and Thurnby, on the edge of Leicester',
  lat: 52.614,
  lng: -1.068,
  zoom: 12,
}

export const RATING = {
  value: 5.0,
  total: 62,
  googleUrl: 'https://www.google.com/maps/search/?api=1&query=Sattvalife+Yoga+Leicester',
}

export const WELCOME = {
  title: 'Welcome to Sattvalife Yoga',
  body: 'Sattvalife offers personalised yoga classes in Leicester, suitable for small groups and individuals. We also work with companies and organisations to integrate wellness practices into the workplace. We believe yoga has the power to improve anyone’s quality of life, regardless of age or physical ability. We endeavour to learn more about our students and offer them a personalised yoga class that fits their schedule, needs and abilities. Our core objective is to spread awareness among everyone and share its boundless boon.',
}

export const VINYASA = {
  title: 'About Vinyasa Yoga',
  body: "Vinyasa, also called flow because of the smooth way that the poses run together, is one of the most popular contemporary styles of yoga. It's a broad classification that encompasses many different types of yoga, including Ashtanga and power yoga. Yoga is a great activity for you if you have diabetes, high blood pressure, high cholesterol, or heart disease. It gives you strength, flexibility, and mind-body awareness.",
  pillars: [
    {
      title: 'Mindfulness',
      text: 'Experience mind-body awareness, the quality of being in the now, a sense of freedom, of perspective, of being connected.',
    },
    {
      title: 'Discover yourself',
      text: 'Connect to your inner Self through Vinyasa (flow) and identify the part of you that is stronger than the outside world.',
    },
    {
      title: 'Meditation',
      text: 'Close each practice in stillness. Guided breath and relaxation settle the mind, so the calm stays with you long after class.',
    },
  ],
}

export const JOURNEY = {
  quote: 'Yoga reminds me that everything is connected so we must live, act, and breathe with awareness.',
  title: 'Find What Feels Good',
  body: [
    'Workout fads come and go, but virtually no other exercise programme is as enduring as yoga. It’s been around for more than 5,000 years.',
    'Yoga does more than burn calories and tone muscles. It’s a total mind-body workout that combines strengthening and stretching poses with deep breathing and meditation or relaxation.',
  ],
  stats: ['Breathing', 'Metabolism', 'Flexibility', 'Toned Muscles'],
}

export interface Course {
  id: 'dropIn' | 'monthly' | 'corporate'
  name: string
  price: number
  unit: string
  blurb: string
  features: string[]
  focus: string[]
  benefits: string[]
  popular?: boolean
  stripePriceId?: string
}

export const COURSES: Course[] = [
  {
    id: 'dropIn',
    name: 'Drop-In Class',
    price: 10,
    unit: 'per class',
    blurb: 'Try a class, or come when it suits you. Join our Tuesday evening group class in Oadby.',
    features: [
      'Any scheduled group class',
      'Small groups, individual attention',
      'All ages and physical abilities',
      'Mats and props provided',
    ],
    focus: ['Back', 'Belly', 'Breath'],
    benefits: ['Improved back strength', 'Toned belly & stronger core', 'Deeper, slower, more relaxed breathing'],
  },
  {
    id: 'monthly',
    name: 'Monthly Flow',
    price: 35,
    unit: 'per month',
    blurb: 'Our most-loved plan. Practise every week and build a habit that lasts, with guidance tailored to you.',
    features: [
      'All weekly group classes',
      'Personalised to your needs and abilities',
      'Priority booking on every class',
      'Wellness tips and habit-building support',
    ],
    focus: ['Back', 'Belly', 'Breath'],
    benefits: ['Improved back strength', 'Toned belly & stronger core', 'Deeper, slower, more relaxed breathing'],
    popular: true,
  },
  {
    id: 'corporate',
    name: 'Corporate Wellness',
    price: 250,
    unit: 'per session',
    blurb: 'Yoga at your workplace. Wellbeing sessions your team will actually look forward to.',
    features: [
      'On-site or online team sessions',
      'Workshops and webinars with expert teachers',
      'Chair ergonomics and desk-stretch routines',
      'Programmes tailored to your team',
    ],
    focus: ['Team wellbeing', 'Posture', 'Stress relief'],
    benefits: ['Consistent, tangible results', 'Happier, more productive workforce', 'Long-term habit-building'],
  },
]

export interface Venue {
  id: string
  day: string
  /** 0 = Sunday … 6 = Saturday */
  dayIndex: number
  /** Empty = not published: the site says the venue is confirmed after payment. */
  hall: string
  area: string
  postcode: string
  /** 24h local time, HH:mm */
  start: string
  end: string
  mapsUrl: string
  /**
   * When the class starts, as YYYY-MM-DD. Leave it out for a class that is already
   * running. null = announced but not confirmed: the class is listed, without dates
   * or booking, until a date is filled in here.
   */
  firstDate?: string | null
}

export const TIMETABLE: { title: string; subtitle: string; venues: Venue[] } = {
  title: 'Class Timetable',
  subtitle: 'Join our programme',
  venues: [
    {
      id: 'tue',
      day: 'Tuesday',
      dayIndex: 2,
      hall: '',
      area: 'Oadby',
      postcode: '',
      start: '18:30',
      end: '19:30',
      mapsUrl: '',
    },
    {
      id: 'wed',
      day: 'Wednesday',
      dayIndex: 3,
      hall: '',
      area: 'Thurnby',
      postcode: '',
      start: '19:00',
      end: '20:00',
      mapsUrl: '',
      firstDate: null,
    },
  ],
}

export interface ClassEntry {
  id: string
  name: string
  blurb: string
  /** Who the class suits, shown as the "Level" row when booking. */
  audience: string
  venueId: Venue['id']
  /** null until the studio has set it. */
  price: number | null
  priceNote: string
  /** How a place is held. Places left are shown when booking, once the studio sets a limit. */
  availability: string
  /** Named, not derived from the id: a new class without a slot would otherwise 404 the lookup. */
  photo: PhotoKey
}

/** One row per weekly class on the merged Classes & Timetable page. */
export const CLASSES: ClassEntry[] = [
  {
    id: 'tue',
    name: 'Restorative & Vinyasa Yoga',
    blurb: 'A steady Vinyasa flow to unwind midweek, working through back, belly and breath, then easing into restorative postures and guided stillness.',
    audience: 'All levels, beginners welcome',
    venueId: 'tue',
    price: 10,
    priceNote: 'drop in, or included in Monthly Flow',
    availability: 'Small group, drop-in. Book ahead to reserve your mat.',
    photo: 'classTue',
  },
  {
    id: 'wed',
    name: 'Wednesday Evening Yoga',
    blurb: 'A second evening class, this time in Thurnby. We are confirming the start date, venue and price now. Ask us and we will tell you as soon as it opens.',
    audience: 'To be confirmed',
    venueId: 'wed',
    price: null,
    priceNote: '',
    availability: 'Booking opens once the start date is set.',
    photo: 'classWed',
  },
]

/**
 * Asks people to register interest, so the studio knows where the demand is
 * before adding another night. There is no Thursday class. Posts to the
 * Worker's /api/newsletter with its own source, so these sign-ups are
 * distinguishable from footer subscribers in the admin app.
 */
export const UPCOMING = {
  eyebrow: 'Upcoming classes',
  title: 'Looking for another day?',
  text: 'We teach on Tuesday evenings in Oadby, and a Wednesday evening class in Thurnby is on its way. Leave your email and we will tell you first when a new day, time or venue opens.',
  cta: 'Keep me posted',
  note: 'Class news only, a few times a year. Unsubscribe any time.',
  source: 'upcoming-classes',
}

/**
 * Online wellness, asked for in the client's 23 Sep checklist ("Online
 * Wellness" route and an Online filter). No live online timetable exists yet,
 * so this collects interest rather than selling a class that is not running.
 */
export const ONLINE = {
  eyebrow: 'Online wellness',
  title: 'Practise with us from anywhere',
  text: 'Live online yoga, breathwork and meditation with Amisha and Nish are on their way, so you can join from home, wherever you are in the world. Leave your email and you will be first to hear when the online timetable opens.',
  cta: 'Tell me first',
  note: 'Online class news only. Unsubscribe any time.',
  source: 'online-interest',
}

/**
 * What Sattvalife stands for: the first thing the Home page tells a visitor.
 * Asked for in the client's final checklist (26 December 2026). Built from her
 * own words elsewhere on this page; the client still has to approve the wording.
 */
export const STORY = {
  hero: {
    title: 'Mind-body mastery & purposeful living',
    text: 'Sattvalife brings yoga, breath and stillness into everyday life, for people, couples, families and teams. You don’t have to fit yoga. We help yoga fit into your life.',
    cta: 'Discover Sattvalife',
  },
  title: 'What Sattva means',
  text: [
    'Sattva is a Sanskrit word. In yoga philosophy it names one of the three qualities found in everything around us: the one that is clear, balanced and at peace.',
    'Sattvalife is a way of living closer to that quality. A steadier body, a quieter mind, and days lived with a little more purpose.',
  ],
  parts: [
    {
      title: 'Our story',
      text: 'Amisha came to yoga as a teenager, asking what life was for, and created Sattvalife to share what it gave back. Nish found yoga in the hustle of city life, and teaches it here too.',
    },
    {
      title: 'Our purpose',
      text: 'To help people discover their inner strength and live, act and breathe with awareness, whatever their age, shape or experience.',
    },
    {
      title: 'Our philosophy',
      text: 'Practice should meet you where you are. We learn about each person first, then shape the session around their needs, their abilities and their time.',
    },
  ],
}

/** Home: the singing bowls you can ring. */
export const ROOMS = {
  sound: {
    title: 'Listen until it fades',
    text: 'Ring a bowl and follow the sound all the way to silence. We bring singing bowls to sound baths, on their own or to close a session.',
    cta: 'Ring the bowl',
  },
}

/** What we teach, whichever service it is part of. Listed on the Our Services page. */
export const PRACTICES: { name: string; text: string }[] = [
  { name: 'Yoga', text: 'Restorative and Vinyasa yoga, with every pose adapted to you.' },
  { name: 'Pilates', text: 'Core strength, posture and controlled movement.' },
  { name: 'Breathwork & meditation', text: 'Breathing practices, mindfulness and candle meditation.' },
  { name: 'Sound baths', text: 'Deep rest with singing bowls, on its own or to close a session.' },
]

/**
 * Our Services: the six the client named on 26 December 2026, in that order.
 * The menu, the Home page cards, the Our Services page and each service's own
 * page (/services/<slug>) are all drawn from this list. Corporate Wellness and
 * Special Occasions have fuller pages of their own, so they carry no `page`.
 * No prices here: only the weekly classes and the corporate session have one.
 */
export interface ServicePage {
  title: string
  intro: string
  sections: { title: string; text: string; items?: string[]; link?: { label: string; to: string } }[]
  /** Short reassurances shown beside the enquiry form. */
  notes: string[]
  enquiry: { title: string; text: string; placeholder: string }
}

export interface Service {
  slug: string
  name: string
  summary: string
  photo: PhotoKey
  page?: ServicePage
}

export const SERVICES: Service[] = [
  {
    slug: 'individual-wellness',
    name: 'Individual Wellness',
    summary: 'Private one-to-one sessions, shaped entirely around you.',
    photo: 'serviceIndividual',
    page: {
      title: 'Time that is entirely yours',
      intro: 'Private one-to-one sessions with Amisha or Nish, planned around your body, your goals and your week.',
      sections: [
        {
          title: 'Your first session',
          text: 'We begin with a conversation: what you would like from your practice, any injuries or conditions, and how much time you really have.',
        },
        {
          title: 'What we can work on',
          text: 'Choose one, or let us combine them for you.',
          items: ['Restorative or Vinyasa yoga', 'Pilates for core strength and posture', 'Breathwork and meditation', 'A short routine to practise at home'],
        },
        {
          title: 'Where we meet',
          text: 'At your home, in your garden, or at a venue of your choice. We agree the place and time with you.',
        },
      ],
      notes: ['Complete beginners are welcome', 'Every pose is adapted to you', 'Quoted individually, with no obligation'],
      enquiry: {
        title: 'Tell us about you',
        text: 'Share what you are hoping for and when you are usually free. We will suggest a first session and send you a price.',
        placeholder: 'What would you like to work on, any injuries or conditions, and the days that suit you.',
      },
    },
  },
  {
    slug: 'couples-wellness',
    name: 'Couples Wellness',
    summary: 'Unhurried time to move, breathe and unwind together.',
    photo: 'serviceCouples',
    page: {
      title: 'Slow down, together',
      intro: 'A private session for two. Move, breathe and rest side by side, with a teacher who looks after you both.',
      sections: [
        {
          title: 'Move side by side',
          text: 'Gentle yoga at a pace that suits you both, even if one of you is new to it. Each pose is offered in a version that works for each of you.',
        },
        {
          title: 'Breathe and unwind',
          text: 'Close with something slower.',
          items: ['Breathwork for two', 'Candle meditation', 'Sound bath with singing bowls'],
        },
        {
          title: 'Make it an occasion',
          text: 'An anniversary, a birthday, or simply an evening without phones. Tell us and we will shape the session around it.',
        },
      ],
      notes: ['No experience needed, for either of you', 'At home or a venue of your choice', 'Quoted individually, with no obligation'],
      enquiry: {
        title: 'Plan your session',
        text: 'Tell us a little about you both and the kind of time you would like. We will come back with ideas and a price.',
        placeholder: 'Your experience with yoga, anything we should adapt for, and a few dates that suit you.',
      },
    },
  },
  {
    slug: 'group-wellness',
    name: 'Group Wellness',
    summary: 'Weekly classes, private groups and workshops for your community.',
    photo: 'serviceGroup',
    page: {
      title: 'Better in good company',
      intro: 'Join a weekly class, bring your own group together, or invite us to your community. Groups stay small, so everyone is looked after.',
      sections: [
        {
          title: 'Weekly classes',
          text: 'Small evening classes on the edge of Leicester for every ability, with mats and props provided.',
          link: { label: 'See days and times', to: '/classes' },
        },
        {
          title: 'Private groups',
          text: 'Friends, family or neighbours, planned around your schedule, needs and abilities. At home, in a garden or a venue of your choice.',
        },
        {
          title: 'Pop-up classes & workshops',
          text: 'For community groups, schools, charities and venues across Leicestershire. Tell us about your space and audience and we will shape the session.',
        },
      ],
      notes: ['Mixed abilities are welcome in one group', 'We come to you', 'Private groups and workshops are quoted individually'],
      enquiry: {
        title: 'Bring your group together',
        text: 'Tell us who is coming and where you would like to meet. We will suggest a session and send you a price.',
        placeholder: 'Who the group is, roughly how many people, where, and when.',
      },
    },
  },
  {
    slug: 'womens-wellness',
    name: 'Women’s Wellness',
    summary: 'Space for women to grow strong, rest well and feel at ease.',
    photo: 'serviceWomen',
    page: {
      title: 'A space to come back to yourself',
      intro: 'Sessions for women, one to one or in a small group, that make room for strength, rest and good conversation.',
      sections: [
        {
          title: 'Strength & posture',
          text: 'Yoga and Pilates for the back, belly and breath, at a level that feels right today.',
        },
        {
          title: 'Rest & breath',
          text: 'Slower sessions for busy weeks.',
          items: ['Restorative yoga', 'Breathwork and meditation', 'Sound bath with singing bowls'],
        },
        {
          title: 'Women’s circles & gatherings',
          text: 'Bring friends, colleagues or family together for a private session, or celebrate a mum-to-be with a calm baby shower.',
          link: { label: 'See special occasions', to: '/services/special-occasions' },
        },
      ],
      notes: [
        'One to one, or a private group of women',
        'Tell us if you are pregnant or have recently had a baby, and check with your midwife or doctor first',
        'Quoted individually, with no obligation',
      ],
      enquiry: {
        title: 'Start a conversation',
        text: 'Tell us what you need more of at the moment. We will come back with ideas and a price.',
        placeholder: 'What you are looking for, on your own or with others, and anything we should adapt for.',
      },
    },
  },
  {
    slug: 'corporate-wellness',
    name: 'Corporate Wellness',
    summary: 'Yoga, desk stretches and wellbeing mornings for busy teams.',
    photo: 'serviceCorporate',
  },
  {
    slug: 'special-occasions',
    name: 'Bespoke Special Occasion Experiences',
    summary: 'Baby showers, birthdays and pre-wedding days, hosted with calm.',
    photo: 'serviceOccasions',
  },
]

export const servicePath = (slug: string) => `/services/${slug}`

export interface Instructor {
  /** Also the address of the profile: /teachers#<id>. */
  id: string
  name: string
  role: string
  image: string
  imageSmall: string
  quote: string
  bio: string
}

export const INSTRUCTORS: Instructor[] = [
  {
    id: 'amisha',
    name: 'Amisha Soni',
    role: 'Founder, Yoga & Fitness Instructor',
    image: '/images/opt/amisha-800.webp',
    imageSmall: '/images/opt/amisha-480.webp',
    quote: 'Yoga changed my life by helping me fall in love with my imperfect self.',
    bio: 'As a teenager I was already pondering upon the meaning of life. My curiosity towards life and a constant push from my father led me to learn yoga for my personal development. Little did I know that I would take it up as a full-time profession immediately after completing my degree. Yoga changed my life by helping me fall in love with my imperfect self, discover my inner strength and truly appreciate everything in and around me. With a strong desire to share this knowledge and to help people discover their inner strength, I created Sattvalife yoga where people can trek on a journey of self discovery like never before. Come and join me in this journey!',
  },
  {
    id: 'nish',
    name: 'Nish Soni',
    role: 'Yoga Instructor',
    image: '/images/opt/nish-800.webp',
    imageSmall: '/images/opt/nish-480.webp',
    quote: 'Surrender yourself completely and discover the complete you.',
    bio: 'I discovered my inner self through yoga amidst the hustle of metro city life. Yoga did not only help me overcome the everyday stress but also inspired me to continue spreading this great practice to help achieve solace with one’s own being. Yoga is a complete alignment of mind, body and soul through a series of physical postures, breathing techniques and meditation. Sattvalife inspires one for a lifestyle change leading into a positive and enlightened life ahead.',
  },
]

export const CORPORATE = {
  title: 'Corporate Wellness',
  tagline: 'Get traditional with yoga. It works at the workplace too.',
  body: 'At Sattvalife we take great pride in helping companies embrace a fitness culture amongst their employees with the help of regular yoga sessions within the company premises. Our yoga instructors are very popular with companies who want regular yoga sessions for their employees. We recently started conducting sessions for the employees of UK-based company NEXT in Leicester. Our sessions amp up with hybrid stretches and relaxation techniques that help desk-bound employees banish aches and pains, and understand chair ergonomics and fitness tips for daily office routines.',
  offersTitle: 'What we offer',
  offersIntro: 'Quality teaching and knowledge sharing of age-old, proven techniques for physical and mental wellbeing at work, through:',
  offers: [
    'Specialised online programmes for employees',
    'Workshops and webinars with expert teachers from India',
    'Well-tailored programmes',
    'Regular & traditional yoga practice',
    'Attention to physical, mental & emotional wellbeing',
    'Focus on long-term habit-building, not short-term promises',
    'Consistent, tangible results in workforce happiness and productivity',
  ],
  images: [
    { src: '/images/opt/office-session-2-1600.webp', small: '/images/opt/office-session-2-800.webp', alt: 'A Sattvalife yoga session with an office team, everyone in prayer pose at their desks', w: 1600, h: 1200 },
    { src: '/images/opt/office-session-1-1024.webp', small: '/images/opt/office-session-1-640.webp', alt: 'Amisha leading a hybrid office yoga class, with remote colleagues joining on screen', w: 1024, h: 768 },
  ],
}

/** Real Google reviews as published on sattvalife.yoga (verified). */
export interface Review {
  author: string
  rating: number
  text: string
  context?: string
}

export const REVIEWS: Review[] = [
  {
    author: 'Sally Cook',
    rating: 5,
    context: 'Office yoga for her legal team',
    text: "Amisha does lovely seated yoga classes at our office for our team of very busy lawyers. It's a perfect lunchtime reset and I always feel more focussed and productive afterwards.",
  },
  {
    author: 'Harpreet Bhoot',
    rating: 5,
    context: 'Weekly class student',
    text: "A really good teacher and yoga class. It's helped me to be more flexible, and strengthen. I love these classes",
  },
  {
    author: 'Donna Morrell',
    rating: 5,
    context: 'Weekly class student',
    text: 'I absolutely love these sessions, they are so much fun and the feeling of relaxation and wellbeing afterwards is amazing.',
  },
  {
    author: 'Jiten Anand',
    rating: 5,
    context: 'Staff wellbeing morning',
    text: 'The team at Sattvalife Yoga delivered a wellbeing morning for our staff. It was a very relaxed start to the day and highly recommend working with them as part of your business needs! Nice way to get the team together, collectively feel relaxed and explore yoga in an easy going and light hearted way.',
  },
  {
    author: 'Maryam Behyari',
    rating: 5,
    context: 'Weekly class student',
    text: 'The sessions are really relaxing and nice, neither too hard nor too easy. I enjoy it',
  },
  {
    author: 'Laura Camila Bermúdez Jaramillo',
    rating: 5,
    text: 'It was a great session. I love Pilates and the instructor is amazing! She combines Pilates and Yoga, which is great. Thank you.',
  },
  { author: 'Al-Ameen Hassan', rating: 5, text: 'Lovely people to work with, 5 stars overall' },
  { author: 'Kate Zotova', rating: 5, text: 'Useful and fun!' },
  { author: 'Harnoor Diyal', rating: 5, text: 'Awesome' },
]

export interface BlogPost {
  slug: string
  title: string
  excerpt: string
  date: string
  author: string
  image: string
  tags: string[]
  content: string[]
}

export const FOCUS_AREAS = {
  title: '3 Key Focus Areas',
  areas: ['Back', 'Belly', 'Breath'],
  benefits: ['Improved back strength', 'Toned belly & stronger core', 'Deeper, slower, more relaxed breathing'],
}

export const FAQS: { q: string; a: string }[] = [
  {
    q: 'I have never done yoga. Is this for me?',
    a: 'Yes. Classes are small and suitable for all ages and physical abilities. Amisha and Nish learn about each student and adapt every pose, so you can go at your own pace.',
  },
  {
    q: 'What should I bring?',
    a: 'Comfortable clothes you can move in and a bottle of water. Mats and props are provided. Please arrive five minutes early for your first class.',
  },
  {
    q: 'Do I need to register before my first class?',
    a: 'Please complete the short registration and health form before your first class. It tells us about any injuries or conditions so we can keep you safe.',
  },
  {
    q: 'How do I pay?',
    a: 'Book online and pay by card, Apple Pay or Google Pay on Stripe’s secure checkout. We never see or store your card details.',
  },
  {
    q: 'What if I can’t make it?',
    a: 'Let us know at least 24 hours before class and we will credit or rebook your session. Monthly plans can be cancelled at any time before the next billing date.',
  },
  {
    q: 'Can under-18s join?',
    a: 'Yes, with a parent or guardian’s consent. They will need to sign the registration form on the young person’s behalf.',
  },
]

/** Occasions we are asked to host. Supplied by the studio. */
export const CELEBRATION_OCCASIONS = [
  { title: 'Baby showers', text: 'A gentle, joyful way to gather before the baby arrives, with everything adapted for mums-to-be.' },
  { title: 'Birthdays', text: 'Mark the year with movement, breath and something nourishing, instead of the usual meal out.' },
  { title: 'Hen & pre-wedding', text: 'A calm, memorable start to the wedding celebrations, and a session that suits everyone in the group.' },
  { title: 'Wellness days & gatherings', text: 'Anniversaries, reunions, team days, or simply an excuse to bring your people together. We curate the day around you.' },
]

/** What we can bring to an event, grouped the way the studio describes them. */
export const CELEBRATION_MENU: { group: string; note: string; items: string[] }[] = [
  {
    group: 'Movement & flow',
    note: 'Choose one, or combine a couple across a longer session.',
    items: ['Bollywood yoga stretches', 'Bollywood dance workshop', 'Pilates', 'Gentle Vinyasa flow'],
  },
  {
    group: 'Mindfulness & sound',
    note: 'Slower, restorative practices that work beautifully to close an event.',
    items: ['Sound bath meditation', 'Breathwork', 'Candle meditation'],
  },
  {
    group: 'Nourishment',
    note: 'Added on request, so your guests have something to enjoy afterwards.',
    items: ['Healthy nibbles', 'Fresh juice shots', 'Seasonal mocktails'],
  },
]

/** Everything on the events enquiry form, so the studio can reply with a quote. */
export const celebrationInterests = () => CELEBRATION_MENU.flatMap((g) => g.items)

export const REGISTRATION_FORM = {
  fields: [
    { label: 'Registering for', type: 'radio', options: ['Self', 'Someone else'] },
    { label: 'Have you practised yoga before?', type: 'radio', options: ['Yes', 'No'] },
    { label: 'If yes specify when and how long for?', type: 'text' },
    { label: 'Any past surgeries or illness not mentioned?', type: 'text' },
    { label: 'Additional notes / information', type: 'textarea' },
  ],
  painAreas: ['Neck', 'Shoulders', 'Elbows', 'Hands', 'Wrists', 'Hips', 'Lower Back', 'Upper Back', 'Knees', 'Feet', 'Other'],
  waiver: [
    "If at any time during the class, you feel discomfort or strain, gently come out of the posture. You may rest at any time during the class. It is important in yoga that you listen to your body, and respect its limits on any given day.",
    "I understand that yoga is not a substitute for medical attention, examination, diagnosis, or treatment. I should consult a physician prior to beginning any activity programme, including yoga. I recognise that it is my responsibility to notify my teacher of any serious illness or injury before yoga class. I will not perform any postures to the extent of the strain or pain.",
    "I accept that neither the instructor, nor the hosting facility, is liable for any injury, or any damages, to person or property, resulting from the taking of the class. Those under 18 years of age must have this form signed by a parent or guardian.",
  ],
  photoConsent: 'I give consent for any pictures or videos taken during the class to be used for Sattvalife Yoga promotion.',
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: '3-quick-yoga-asanas-for-back-pain',
    title: '3 Quick Yoga Asanas to Get Relief from Back Pain',
    excerpt: 'Sitting is the new smoking. Learn three powerful yoga poses to counter the effects of prolonged desk work.',
    date: '2022-06-30',
    author: 'Amisha Soni',
    image: '/images/opt/garden-1-500.webp',
    tags: ['Back Pain', 'Asanas'],
    content: [
      '"Sitting is the new smoking." The phrase captures the hidden cost of our desk-bound lives. Prolonged sitting affects more than your eyesight; it impacts posture, metabolism, and mental health, increasing risks of anxiety, depression, and obesity.',
      'Poor posture is directly linked to back pain, cardiovascular problems, digestive issues, and gradual spinal changes that only worsen over time. Yoga offers a natural, effective countermeasure.',
      'Here are three powerful asanas to incorporate into your daily routine:',
      '1. Adho Mukha Svanasana (Downward-Facing Dog): This inversion stretches the spine, hamstrings, and calves while strengthening the shoulders and arms. It relieves back tension by lengthening the entire posterior chain.',
      '2. Marjaryasana (Cat/Cow Pose): A gentle flow between arching and rounding the spine that mobilises the vertebrae, releases tension in the back and neck, and massages the digestive organs.',
      '3. Trikonasana (Triangle Pose): This standing pose opens the hips, stretches the hamstrings, and strengthens the legs while lengthening the side body and improving spinal alignment.',
      'By strengthening and stretching the shoulders, chest, back, and abdominals (the areas most impacted by prolonged sitting), these poses help you stand taller, live with an open heart, and find relief from the discomfort of poor posture.',
    ],
  },
  {
    slug: 'yoga-and-meditation',
    title: 'Yoga and Meditation',
    excerpt: 'Discover how meditation complements your yoga practice and why it matters for mental clarity and wellbeing.',
    date: '2024-03-27',
    author: 'Amisha Soni',
    image: '/images/opt/daisies-1200.webp',
    tags: ['Meditation', 'Mindfulness'],
    content: [
      'Yoga and meditation have become increasingly popular in the Western world, with practitioners praising their psychological and physical benefits. Current research suggests these ancient practices can boost overall wellbeing and resilience to stress factors.',
      'Meditation is one of the main principles of yoga: a reliable method for achieving mental clarity and health. There are various meditation exercises designed for both advanced and beginner yoga students. It is essential to carefully analyse each technique to maximise results.',
      'Contrary to popular belief, meditation is not something that "comes naturally and cannot be taught." Timing matters: meditate either in the morning or late in the evening, when the atmosphere is charged with a high level of spiritual energy.',
      'Six tips for effective meditation: (1) Free your mind of all worries before starting. (2) Find a quiet place where you are not likely to be disturbed. (3) Choose the same time and same place for your routine. (4) Focus on meditation; do not let your mind wander. (5) Follow a pattern when breathing. (6) Keep your head, back, and neck in a perfect straight line.',
      'The essential practice is both to perform meditation sessions and to observe the results. This is how we approach the supreme synchronisation between body and spirit.',
    ],
  },
  {
    slug: 'empowering-children-through-yoga',
    title: 'Empowering Children Through Yoga',
    excerpt: 'Children face immense stress too. Yoga gives them tools for self-health, relaxation, and inner fulfilment.',
    date: '2024-03-27',
    author: 'Amisha Soni',
    image: '/images/opt/kids-yoga-460.webp',
    tags: ['Children', 'Family'],
    content: [
      'Children today face significant stress from school pressures, incessant lessons, video games, competitive sports, and the digital world. Like adults, they can benefit immensely from yoga, learning techniques for self-health, relaxation, and inner fulfilment that help them navigate challenges with greater ease.',
      'Yoga at a young age encourages self-esteem and body awareness through a non-competitive physical activity. Here are seven key benefits:',
      '1. Anxiety relief: Yoga helps children manage anxious feelings through breathing and movement.',
      '2. Stress management: Breathing exercises and relaxation techniques taught in class help kids handle stress. Learning healthy stress reduction is a life skill that serves them as children and adults.',
      '3. Self-esteem boost: Mastering poses and improving balance gives children a genuine sense of empowerment.',
      '4. Body awareness and mindfulness: Various poses teach children about their bodies and what movements they can perform.',
      '5. Concentration and memory: Different moves require focus and memorisation, which translates into academic performance.',
      '6. Strength, coordination, and flexibility: Yoga strengthens growing bodies and reduces injury risk.',
      '7. Discipline and reduced impulsivity: Yoga provides a physical outlet for self-expression and teaches discipline through clearing the mind and perfecting poses.',
      'Children are natural yogis. Their innate trust and lack of inhibitions allow them to receive the teachings of yoga and grow from them in truly inspiring ways.',
    ],
  },
]

/** The feedback page. */
export const FEEDBACK = {
  title: 'Tell us how it was',
  intro: 'Been to a class or an event with us? Your feedback goes straight to Amisha and Nish.',
  question: 'What did you enjoy, and what could be better?',
  hint: 'A sentence or two is plenty.',
  ratings: ['Loved it', 'Good', 'Fine', 'Could be better'],
  thanks: 'Your feedback is with Amisha and Nish. If you asked a question, they will reply by email.',
  privateTitle: 'Just between us',
  privacy: 'What you write here is private. We will not publish it without asking you first.',
  publicTitle: 'Rather share it with everyone?',
  publicText: 'Reviews on Google help other people find us.',
}
