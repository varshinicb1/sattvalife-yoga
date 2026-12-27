/**
 * Photography registry.
 *
 * Every image slot on the site is listed here with the crop it needs and the
 * shot it is waiting for. To swap in a real photo: drop the file into
 * public/images/, then set `src` (and `srcSet` if you have two sizes).
 * Slots with src = null render a calm branded frame instead of a broken gap.
 */
export interface PhotoSlot {
  /** Where it appears, for the shot list */
  where: string
  /** What to photograph */
  brief: string
  /** Rendered aspect ratio, e.g. '4/5' */
  ratio: string
  /** Pixel width to supply (2x the largest rendered width) */
  supply: string
  src: string | null
  srcSet?: string
  sizes?: string
  /** A wider crop of the same picture, used below 1024px. */
  wideSrc?: string
  /** An upright crop, used by <Photo tall> on phones held upright. */
  tallSrc?: string
  /** The same view in other light, faded in over `src` (see src/components/Rooms.tsx). */
  relit?: { src: string; tallSrc?: string }
  /**
   * A computer-made room from the owner's homepage design, not a photograph of a
   * Sattvalife venue. The alt text must never suggest otherwise. Effects that only
   * fit this picture (bowls to tap, a veil over its wall) are drawn only while it is set.
   */
  scene?: true
  /** A silent loop that starts on exactly this picture. `wide` is used below 1024px. */
  footage?: { src: string; wide?: string }
  /**
   * Free stock standing in until a real Sattvalife photograph arrives. Source
   * and licence are in docs/STOCK-MEDIA.md. The alt text must describe only what
   * is shown and never suggest it is Amisha, Nish, their students or the hall.
   */
  stock?: true
  alt: string
  /**
   * While src is null, draw this illustrated plate (gold line art on olive, in
   * the style of the A5 flyer's service roundels) instead of an empty frame.
   */
  art?: PlateArt
  /** One line set on the plate, taken from the studio's own flyer copy. */
  plateLine?: string
}

export type PlateArt = 'bowl' | 'mat' | 'lotus'

const slots = {
  heroPortrait: {
    where: 'Homepage first screen, edge to edge behind the headline',
    brief:
      'The client asked for the old website’s photograph of someone in a white kurta meditating on rocks near a bridge (26 December 2026). We do not have the file. The headline sits on the left on computers and at the top on phones, so keep the subject low and to the right.',
    ratio: '3/2',
    supply: '2400 x 1600px',
    src: '/images/rooms/morning.webp',
    tallSrc: '/images/rooms/morning-tall.webp',
    relit: { src: '/images/rooms/morning-late.webp', tallSrc: '/images/rooms/morning-late-tall.webp' },
    scene: true,
    alt: 'Illustration of a sunlit olive green room with a yoga mat on a wooden floor',
  },
  homeMat: {
    where: 'Homepage, beside Back, belly & breath',
    brief: 'Hands or feet on a mat, close up, in one of your classes',
    ratio: '4/3',
    supply: '1600 x 1200px',
    src: '/images/opt/mat-unrolling-wide-1440.webp',
    footage: { src: '/video/mat-wide.mp4' },
    stock: true,
    alt: 'Hands unrolling a yoga mat on a wooden floor',
  },
  journalTop: {
    where: 'Top of the Journal',
    brief: 'Someone practising at home, with a plain wall or garden around them',
    ratio: '1/1',
    supply: '1600 x 1600px',
    src: '/images/opt/crow-pose-500.webp',
    alt: 'Crow pose, balanced on both hands, on a yoga mat outside a brick house',
  },
  aboutTop: {
    where: 'About us, top of the page',
    brief: 'Amisha and Nish together, outdoors, looking relaxed',
    ratio: '1/1',
    supply: '1600 x 1600px',
    src: '/images/opt/sea-500.webp',
    alt: 'Standing by the sea with eyes closed and palms joined overhead',
  },
  roomBowls: {
    where: 'Homepage, the singing bowls',
    brief: 'Your singing bowls on a table with a plain wall above for the words',
    ratio: '3/2',
    supply: '2000 x 1300px',
    src: '/images/rooms/bowls.webp',
    srcSet: '/images/rooms/bowls-1000.webp 1000w, /images/rooms/bowls.webp 1800w',
    sizes: '(max-aspect-ratio: 1/1) 150svh, 100vw',
    scene: true,
    alt: 'Illustration of brass singing bowls and candles on a wooden table',
  },
  roomTable: {
    where: 'Special Occasions, top of the page',
    brief: 'A table laid for a celebration: flowers, candles, something to share',
    ratio: '3/2',
    supply: '2000 x 1300px',
    src: '/images/rooms/table.webp',
    srcSet: '/images/rooms/table-1000.webp 1000w, /images/rooms/table.webp 1800w',
    sizes: '(min-width: 1024px) 50vw, 100vw',
    scene: true,
    alt: 'Illustration of a sideboard with flowers, candles, brass cups and a bowl of sweets',
  },
  classTue: {
    where: 'Classes page, Tuesday row',
    brief: 'The Tuesday class: the room, mats down, a few students mid-flow',
    ratio: '4/3',
    supply: '1200 x 900px',
    src: null,
    alt: 'The Tuesday evening class in Oadby',
  },
  classWed: {
    where: 'Classes page, Wednesday row',
    brief: 'The Wednesday class in Thurnby, once it is running',
    ratio: '4/3',
    supply: '1200 x 900px',
    src: null,
    alt: 'The Wednesday evening class in Thurnby',
  },
  celebration: {
    where: 'Celebrations page, top of the occasions row',
    brief: 'A celebration session in progress: a group in a home or hall, candles or mats, people smiling',
    ratio: '16/9',
    supply: '1600 x 900px',
    src: null,
    alt: 'A Sattvalife wellness celebration in progress',
  },
  teacherAmisha: {
    where: 'Teachers page and homepage',
    brief: 'Amisha, upright portrait, natural light, plain background',
    ratio: '4/5',
    supply: '1000 x 1250px',
    src: '/images/opt/amisha-800.webp',
    srcSet: '/images/opt/amisha-480.webp 480w, /images/opt/amisha-800.webp 800w, /images/opt/amisha-1024.webp 1024w',
    sizes: '(min-width: 1024px) 30vw, 48vw',
    alt: 'Portrait of Amisha Soni',
  },
  teacherNish: {
    where: 'Teachers page and homepage',
    brief: 'Nish, matching the Amisha portrait for framing and light',
    ratio: '4/5',
    supply: '1000 x 1250px',
    src: '/images/opt/nish-800.webp',
    srcSet: '/images/opt/nish-480.webp 480w, /images/opt/nish-800.webp 800w, /images/opt/nish-1024.webp 1024w',
    sizes: '(min-width: 1024px) 30vw, 48vw',
    alt: 'Portrait of Nish Soni',
  },
  serviceIndividual: {
    where: 'Our Services: Individual Wellness',
    brief: 'A one-to-one moment: teacher adjusting a pose, in a home or small room',
    ratio: '4/3',
    supply: '1200 x 900px',
    src: '/images/opt/garden-4-500.webp',
    alt: 'Lying on a yoga mat on the lawn, drawing one knee in towards the chest',
  },
  serviceCouples: {
    where: 'Our Services: Couples Wellness',
    brief: 'Two people practising side by side, seated or in a gentle stretch',
    ratio: '4/3',
    supply: '1200 x 900px',
    src: '/images/rooms/candles.webp',
    srcSet: '/images/rooms/candles-1000.webp 1000w, /images/rooms/candles.webp 1800w',
    sizes: '(min-width: 1024px) 50vw, 100vw',
    scene: true,
    art: 'lotus',
    plateLine: 'Move, breathe and unwind together',
    alt: 'Illustration of candles and petals floating in a wide brass bowl',
  },
  serviceGroup: {
    where: 'Our Services: Group Wellness',
    brief: 'A small group mid-flow, mats down, faces relaxed',
    ratio: '4/3',
    supply: '1200 x 900px',
    src: '/images/opt/garden-2-500.webp',
    alt: 'Amisha in a standing balance on the lawn',
  },
  serviceWomen: {
    where: 'Our Services: Women’s Wellness',
    brief: 'A calm session for women: seated, eyes closed, soft light',
    ratio: '4/3',
    supply: '1200 x 900px',
    src: '/images/opt/garden-3-500.webp',
    alt: 'Amisha sitting with eyes closed on a yoga mat',
  },
  serviceCorporate: {
    where: 'Our Services: Corporate Wellness',
    brief: 'A team session on site',
    ratio: '4/3',
    supply: '1200 x 900px',
    src: '/images/opt/office-session-1-1024.webp',
    alt: 'Amisha leading a workplace yoga session',
  },
  serviceOccasions: {
    where: 'Our Services: Bespoke Special Occasion Experiences',
    brief: 'A celebration in progress, or singing bowls with candles. No Sattvalife photograph of either exists yet.',
    ratio: '4/3',
    supply: '1200 x 900px',
    src: '/images/opt/singing-bowls-760.webp',
    footage: { src: '/video/bowls.mp4' },
    stock: true,
    alt: 'Brass singing bowls among lit candles',
  },
} satisfies Record<string, PhotoSlot>

export type PhotoKey = keyof typeof slots
/** Widened so optional fields (srcSet, sizes) are visible on every slot. */
export const PHOTOS: Record<PhotoKey, PhotoSlot> = slots

/** Slots still waiting on real photography (empty, or filled with stock or an illustration), used to generate the shot list. */
export const MISSING_PHOTOS = (Object.entries(PHOTOS) as [PhotoKey, PhotoSlot][])
  .filter(([, slot]) => slot.src === null || slot.stock || slot.scene)
  .map(([key, slot]) => ({ key, ...slot }))
