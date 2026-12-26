import PageHero from '@/components/PageHero'
import { Reveal, SectionHeading } from '@/components/motion-primitives'
import { PRACTICES } from '@/data/content'
import { ServiceCards } from '@/sections/Services'

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Our services"
        title={
          <>
            Wellness, <em className="font-normal text-forest-600">shaped around you</em>
          </>
        }
        intro="On your own, as a couple, with friends, at work or for a day worth remembering. Choose where you would like to begin."
      />

      <section className="section-pb">
        <div className="container-page">
          <ServiceCards as="h2" />
        </div>
      </section>

      <section className="section-y border-t border-forest-900/[0.07] bg-cream-100/60">
        <div className="container-page">
          <SectionHeading title="What we bring to every service" intro="Each session draws on the same four practices, in the mix that suits you." />
          <Reveal className="section-body">
            <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
              {PRACTICES.map((p) => (
                <li key={p.name} className="rounded-3xl border border-forest-900/[0.08] bg-white/85 card-pad shadow-soft">
                  <h3 className="text-2xl">{p.name}</h3>
                  <p className="mt-1.5 text-base leading-relaxed text-ink-700/85">{p.text}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>
    </>
  )
}
