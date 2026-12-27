import type { ReactNode } from 'react'
import Photo from '@/components/Photo'
import { Reveal } from '@/components/motion-primitives'
import type { PhotoKey } from '@/data/photos'

/**
 * Top of every inner page, in the manner of the home page's first screen: a headline,
 * one short line and at most one button, and `photo` does the rest. `aside` puts
 * something else there instead.
 * `compact` is the plain, short version for pages people open to get something
 * done (book, contact, register) or to look something up (the policies).
 */
export default function PageHero({
  eyebrow,
  title,
  intro,
  children,
  aside,
  photo,
  picture,
  crop = 'object-center',
  compact = false,
}: {
  eyebrow?: string
  title: ReactNode
  intro?: ReactNode
  children?: ReactNode
  aside?: ReactNode
  photo?: PhotoKey
  /** Instead of `photo`, an image that is not in the photo registry. Give it `h-full w-full object-cover`. */
  picture?: ReactNode
  /** Which part of the photo to keep, as an object-position class. */
  crop?: string
  compact?: boolean
}) {
  const hasPicture = Boolean(photo || picture)

  if (compact) {
    return (
      <section className="pt-[calc(60px+env(safe-area-inset-top))] min-[1180px]:pt-20">
        <div className="container-page pb-1 pt-4 sm:pt-6">
          <h1 className="pb-1 text-[2.08rem] leading-[1.12] sm:text-6xl">{title}</h1>
          {intro && <p className="mt-2 max-w-[60ch] text-base leading-relaxed text-ink-700 sm:text-lg sm:leading-relaxed">{intro}</p>}
          {children && <div className="mt-4">{children}</div>}
        </div>
      </section>
    )
  }

  return (
    <section className="on-dark relative isolate overflow-hidden olive pt-[calc(60px+env(safe-area-inset-top))] min-[1180px]:pt-20">
      {!aside && !hasPicture && (
        /* Fills the empty right half of text-only heroes on wide screens, echoing the footer */
        <img
          src="/images/opt/lotus-gold-900.webp"
          alt=""
          aria-hidden="true"
          width={864}
          height={464}
          className="pointer-events-none absolute -right-8 top-1/2 -z-10 hidden w-[30rem] -translate-y-1/2 opacity-[0.16] lg:block xl:right-[4%]"
        />
      )}
      <div
        className={`container-page py-5 sm:py-7 ${
          hasPicture
            ? 'flex min-h-[min(calc(88svh-60px),36rem)] flex-col lg:min-h-[27rem] lg:justify-center'
            : `grid gap-5 ${aside ? 'lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-16' : ''}`
        }`}
      >
        <Reveal className={hasPicture ? 'flex flex-1 flex-col lg:max-w-[46%] lg:flex-none' : 'max-w-3xl'}>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1 className={`${eyebrow ? 'mt-1' : ''} pb-1 text-[min(10.4vw,3.25rem)] leading-[1.06] sm:text-6xl lg:text-7xl`}>{title}</h1>
          {intro && <p className="lead mt-2 max-w-[40ch] font-medium sm:mt-4">{intro}</p>}
          {children && <div className={hasPicture ? 'hero-action mt-auto flex pt-5 max-sm:justify-center lg:mt-0' : 'mt-5'}>{children}</div>}
        </Reveal>
        {aside && <Reveal delay={0.1}>{aside}</Reveal>}
      </div>
      {hasPicture && (
        /* It melts into the band's olive: under the words on phones, beside them on wide screens */
        <div className="hero-picture absolute inset-x-0 bottom-0 -z-10 h-[63%] lg:inset-y-0 lg:left-auto lg:h-auto lg:w-[56%] lg:[mask-image:linear-gradient(90deg,transparent,#000_45%)]">
          {picture ?? (photo && <Photo slot={photo} priority className="h-full w-full" imgClassName={crop} />)}
        </div>
      )}
    </section>
  )
}
