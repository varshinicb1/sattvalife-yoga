import type { ReactNode } from 'react'
import { Reveal } from '@/components/motion-primitives'

/**
 * Top of every inner page: clears the fixed nav, sets the H1 and a short lead.
 * `compact` is the plain, short version for pages people open to get something
 * done (book, contact, register) or to look something up (the policies).
 */
export default function PageHero({
  eyebrow,
  title,
  intro,
  children,
  aside,
  compact = false,
}: {
  eyebrow?: string
  title: ReactNode
  intro?: ReactNode
  children?: ReactNode
  aside?: ReactNode
  compact?: boolean
}) {
  if (compact) {
    return (
      <section className="pt-[calc(84px+env(safe-area-inset-top))]">
        <div className="container-page pb-5 pt-4 sm:pb-7 sm:pt-6">
          <h1 className="pb-1 text-4xl leading-[1.1] sm:text-5xl">{title}</h1>
          {intro && <p className="mt-2 max-w-[60ch] text-base leading-relaxed text-ink-700/85 sm:text-lg sm:leading-relaxed">{intro}</p>}
          {children && <div className="mt-4">{children}</div>}
        </div>
      </section>
    )
  }

  return (
    <section className="relative overflow-hidden pt-[calc(84px+env(safe-area-inset-top))]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(50rem_30rem_at_90%_0%,rgb(203_208_173/0.35),transparent_60%)]" />
      {!aside && (
        /* Fills the empty right half of text-only heroes on wide screens, echoing the footer */
        <img
          src="/images/opt/lotus-mark-900.webp"
          alt=""
          aria-hidden="true"
          width={864}
          height={464}
          className="pointer-events-none absolute -right-8 top-1/2 hidden w-[30rem] -translate-y-1/2 opacity-[0.1] lg:block xl:right-[4%]"
        />
      )}
      <div className={`container-page relative grid gap-6 pb-7 pt-5 sm:pb-9 sm:pt-8 ${aside ? 'lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-16' : ''}`}>
        <Reveal className="max-w-3xl">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1 className={`${eyebrow ? 'mt-2.5' : ''} pb-1 text-[2.9rem] leading-[1.05] tracking-[-0.015em] sm:text-6xl lg:text-7xl`}>{title}</h1>
          {intro && <p className="lead mt-3 sm:mt-4 max-w-[58ch]">{intro}</p>}
          {children && <div className="mt-5">{children}</div>}
        </Reveal>
        {aside && <Reveal delay={0.1}>{aside}</Reveal>}
      </div>
    </section>
  )
}
