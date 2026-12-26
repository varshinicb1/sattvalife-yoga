import PageHero from '@/components/PageHero'
import { Reveal, SectionHeading } from '@/components/motion-primitives'
import { PRACTICES } from '@/data/content'
import { ServiceCards } from '@/sections/Services'

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Our services"
        title="Wellness, shaped around you"
        intro="On your own, as a couple, with friends, at work or for a day worth remembering. Choose where you would like to begin."
        photo="heroPortrait"
        crop="object-[85%_70%]"
      />

      <section className="section-y">
        <div className="container-page">
          <ServiceCards as="h2" />
        </div>
      </section>

      <section className="section-y">
        <div className="container-page">
          <SectionHeading title="What we bring to every service" intro="Each session draws on the same four practices, in the mix that suits you." />
          <Reveal className="section-body">
            <ul className="max-sm:panel max-sm:divide-y max-sm:px-4 max-sm:rule-metal-rows sm:grid sm:grid-cols-2 sm:gap-4 lg:grid-cols-4 lg:gap-5">
              {PRACTICES.map((p) => (
                <li key={p.name} className="max-sm:py-3.5 sm:panel sm:card-pad">
                  <h3 className="text-xl sm:text-2xl">{p.name}</h3>
                  <p className="mt-1 text-base leading-normal text-ink-700">{p.text}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>
    </>
  )
}
