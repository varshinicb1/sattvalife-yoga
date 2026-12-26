import { useState } from 'react'
import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { Reveal } from '@/components/motion-primitives'
import { Footage, FootageToggle } from '@/components/Footage'
import Photo from '@/components/Photo'
import { SERVICES, servicePath, type Service } from '@/data/content'
import { PHOTOS } from '@/data/photos'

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
  const moving = Boolean(PHOTOS[s.photo].footage)
  return (
    <li className="relative w-[72vw] max-w-[18rem] shrink-0 snap-start sm:w-auto sm:max-w-none">
      <Link
        to={servicePath(s.slug)}
        className="group flex h-full flex-col overflow-hidden rounded-3xl border border-forest-900/[0.08] bg-white/85 shadow-soft transition duration-300 hover:-translate-y-0.5 hover:border-amber-400/50 hover:shadow-lift"
      >
        <div className="relative overflow-hidden">
          <Photo slot={s.photo} className="!aspect-[4/3] w-full transition-transform duration-700 group-hover:scale-[1.04]" imgClassName="object-[50%_30%]" />
          {moving && <Footage slot={s.photo} paused={paused} />}
        </div>
        <div className="flex flex-1 flex-col card-pad">
          <Tag className="text-[1.45rem] leading-tight sm:text-[1.6rem]">{s.name}</Tag>
          <p className="mt-1.5 flex-1 text-base leading-relaxed text-ink-700/85">{s.summary}</p>
          <span className="mt-3 inline-flex items-center gap-2 text-[0.95rem] font-semibold text-ink-800">
            <span className="link-underline">Find out more</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </div>
      </Link>
      {/* Beside the link, not inside it: a button within a link cannot be reached cleanly by keyboard. */}
      {moving && <FootageToggle paused={paused} onToggle={() => setPaused((v) => !v)} className="right-3 top-3" />}
    </li>
  )
}

/** Closes every service page, so a visitor can move between services without the menu. */
export function OtherServices({ current }: { current: string }) {
  return (
    <section aria-label="Our other services" className="band-y border-t border-forest-900/[0.07] bg-white/60">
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
