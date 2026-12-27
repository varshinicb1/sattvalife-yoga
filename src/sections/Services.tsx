import { useState } from 'react'
import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { Reveal, SectionHeading } from '@/components/motion-primitives'
import { Footage, FootageToggle } from '@/components/Footage'
import Photo from '@/components/Photo'
import { SERVICES, servicePath, type Service } from '@/data/content'
import { useWide } from '@/hooks/useWide'

const HEADING = { title: 'Our services', intro: 'On your own, together, at work or for a special day.' }

/**
 * Home: the six services. Phones get six pictures to choose from; on wide screens
 * they are set like a menu, and one picture changes with the service you point at.
 */
export function ServiceMenu() {
  const [active, setActive] = useState(0)
  const wide = useWide()
  if (!wide) {
    return (
      <div className="container-page">
        <SectionHeading {...HEADING} />
        <div className="section-body">
          <ServiceCards />
        </div>
      </div>
    )
  }
  return (
    <div className="container-page grid grid-cols-[1.2fr_1fr] gap-5">
      <div>
        <SectionHeading {...HEADING} />
        <ul className="section-body panel rule-metal-rows divide-y px-5">
          {SERVICES.map((s, i) => (
            <li key={s.slug}>
              <Link to={servicePath(s.slug)} onPointerEnter={() => setActive(i)} onFocus={() => setActive(i)} className="group flex items-center justify-between gap-6 py-4">
                <h3 className="text-2xl leading-tight transition-colors group-hover:text-cream-50">{s.name}</h3>
                <ArrowRight className="h-5 w-5 shrink-0 text-gold-pale transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="relative min-h-[26rem] overflow-hidden rounded">
        {SERVICES.map((s, i) => (
          <div key={s.slug} aria-hidden={i !== active} className={`absolute inset-0 transition-opacity duration-700 ${i === active ? 'opacity-100' : 'opacity-0'}`}>
            <Photo slot={s.photo} className="h-full w-full" imgClassName="object-[50%_30%]" />
            <p className="picture-card-words text-xl font-semibold leading-snug text-cream-50">{s.summary}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

/** The six services as pictures with their names: two in a row on phones, three from lg. */
export function ServiceCards({ as = 'h3' }: { as?: 'h2' | 'h3' }) {
  return (
    <Reveal>
      <ul className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3 lg:gap-5">
        {SERVICES.map((s) => (
          <ServiceCard key={s.slug} service={s} as={as} />
        ))}
      </ul>
    </Reveal>
  )
}

function ServiceCard({ service: s, as: Tag }: { service: Service; as: 'h2' | 'h3' }) {
  const [paused, setPaused] = useState(false)
  const wide = useWide()
  return (
    <li className="relative">
      <Link to={servicePath(s.slug)} className="picture-card group aspect-square sm:aspect-[4/3]">
        <Photo slot={s.photo} className="h-full w-full transition-transform duration-700 group-hover:scale-[1.04]" imgClassName="object-[50%_30%]" />
        {wide && <Footage slot={s.photo} paused={paused} />}
        <span className="picture-card-words">
          <Tag className="text-lg leading-tight !text-cream-50 sm:text-3xl">{s.name}</Tag>
          <span className="mt-1.5 hidden text-base leading-snug text-cream-100 sm:block">{s.summary}</span>
        </span>
      </Link>
      {/* Beside the link, not inside it: a button within a link cannot be reached cleanly by keyboard. */}
      {wide && <FootageToggle slot={s.photo} paused={paused} onToggle={() => setPaused((v) => !v)} className="right-3 top-3" />}
    </li>
  )
}

/** Closes every service page, so a visitor can move between services without the menu. */
export function OtherServices({ current }: { current: string }) {
  return (
    <section aria-label="Our other services" className="band-y">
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
