import PageHero from '@/components/PageHero'
import Folds from '@/components/Folds'
import { SectionHeading } from '@/components/motion-primitives'
import { PRACTICES } from '@/data/content'
import { ServiceCards } from '@/sections/Services'

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Our services"
        title="Wellness, shaped around you"
        intro="Choose where you would like to begin."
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
          <SectionHeading title="In every service" intro="Four practices, in the mix that suits you." />
          <div className="section-body">
            <Folds as="h3" columns="lg:grid-cols-4" items={PRACTICES.map((p) => ({ title: p.name, content: <p className="text-base leading-normal text-ink-700">{p.text}</p> }))} />
          </div>
        </div>
      </section>
    </>
  )
}
