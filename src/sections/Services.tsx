import { useState } from 'react'
import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { Reveal, SectionHeading } from '@/components/motion-primitives'
import { Footage, FootageToggle } from '@/components/Footage'
import Photo from '@/components/Photo'
import { SERVICES, servicePath, type Service } from '@/data/content'

/**
 * Home: the six services set like a menu, name beside a line about it. On wide
 * screens one picture stands beside the list and changes with the service you
 * point at or tab to; phones get a small picture in each row.
 */
export function ServiceMenu() {
  const [active, setActive] = useState(0)
  return (
    <div className="container-page grid lg:grid-cols-[1.35fr_1fr] lg:gap-12">
      <div>
        <SectionHeading title="Our services" intro="On your own, as a couple, with friends, at work or for a day worth remembering." />
        <ul className="section-body divide-y divide-gold-pale/40 border-y border-gold-pale/40">
          {SERVICES.map((s, i) => (
            <li key={s.slug}>
              <Link
                to={servicePath(s.slug)}
                onPointerEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className="group grid grid-cols-[5rem_1fr] items-center gap-4 py-3.5 sm:grid-cols-[7rem_1fr] lg:grid-cols-[1fr_1.05fr_1.5rem] lg:gap-6 lg:py-4"
              >
                <Photo slot={s.photo} className="!aspect-square w-full rounded lg:hidden" imgClassName="object-[50%_30%]" />
                <div className="lg:contents">
                  <h3 className="text-xl leading-tight transition-colors group-hover:text-cream-50 sm:text-2xl">{s.name}</h3>
                  <p className="mt-1 text-base leading-snug text-cream-100 lg:mt-0">{s.summary}</p>
                </div>
                <ArrowRight className="hidden h-5 w-5 text-gold-pale transition-transform group-hover:translate-x-1 lg:block" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div aria-hidden="true" className="relative hidden min-h-[26rem] overflow-hidden rounded lg:block">
        {SERVICES.map((s, i) => (
          <Photo
            key={s.slug}
            slot={s.photo}
            className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${i === active ? 'opacity-100' : 'opacity-0'}`}
            imgClassName="object-[50%_30%]"
          />
        ))}
      </div>
    </div>
  )
}

/** The six services as picture cards: one swipe row on phones, a grid from sm. */
export function ServiceCards({ as = 'h3' }: { as?: 'h2' | 'h3' }) {
  return (
    <Reveal>
      <ul className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-4 scrollbar-none xs:-mx-5 xs:scroll-px-5 xs:px-5 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:p-0 lg:grid-cols-3 lg:gap-5">
        {SERVICES.map((s) => (
          <ServiceCard key={s.slug} service={s} as={as} />
        ))}
      </ul>
    </Reveal>
  )
}

function ServiceCard({ service: s, as: Tag }: { service: Service; as: 'h2' | 'h3' }) {
  const [paused, setPaused] = useState(false)
  return (
    <li className="relative w-[72vw] max-w-[18rem] shrink-0 snap-start sm:w-auto sm:max-w-none">
      <Link
        to={servicePath(s.slug)}
        className="group flex h-full flex-col overflow-hidden panel transition-colors duration-300 hover:border-amber-500"
      >
        <div className="relative overflow-hidden">
          <Photo slot={s.photo} className="!aspect-[4/3] w-full transition-transform duration-700 group-hover:scale-[1.04]" imgClassName="object-[50%_30%]" />
          <Footage slot={s.photo} paused={paused} />
        </div>
        <div className="flex flex-1 flex-col card-pad">
          <Tag className="text-2xl leading-tight sm:text-3xl">{s.name}</Tag>
          <p className="mt-1.5 flex-1 text-base leading-relaxed text-ink-700/85">{s.summary}</p>
          <span className="mt-3 inline-flex items-center gap-2 text-[0.95rem] font-semibold text-ink-800">
            <span className="link-underline">Find out more</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </div>
      </Link>
      {/* Beside the link, not inside it: a button within a link cannot be reached cleanly by keyboard. */}
      <FootageToggle slot={s.photo} paused={paused} onToggle={() => setPaused((v) => !v)} className="right-3 top-3" />
    </li>
  )
}

/** Closes every service page, so a visitor can move between services without the menu. */
export function OtherServices({ current }: { current: string }) {
  return (
    <section aria-label="Our other services" className="band-y border-t border-forest-900/[0.07] bg-cream-50">
      <div className="container-page flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-8">
        <h2 className="shrink-0 text-2xl">Our other services</h2>
        <ul className="flex flex-wrap gap-2">
          {SERVICES.filter((s) => s.slug !== current).map((s) => (
            <li key={s.slug}>
              <Link to={servicePath(s.slug)} className="chip">
                {s.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
