import { Reveal, SectionHeading } from '@/components/motion-primitives'
import { FOCUS_AREAS } from '@/data/content'

/** Back, belly and breath carry equal weight in every class, so they get three equal cards. */
export default function FocusAreas() {
  return (
    <section className="section-y bg-cream-100">
      <div className="container-page">
        <SectionHeading
          title={
            <>
              Back, belly <em className="font-normal text-forest-600">&amp;</em> breath
            </>
          }
          intro="Every class is built around our three key focus areas, so each flow leaves you stronger, lighter and calmer."
        />
        <Reveal className="mt-8 sm:mt-10">
          <ul className="grid gap-3 sm:grid-cols-3 sm:gap-5">
            {FOCUS_AREAS.areas.map((area, i) => (
              <li key={area} className="rounded-3xl border border-forest-900/[0.08] bg-white/85 p-6 shadow-soft sm:p-8">
                <h3 className="text-3xl sm:text-4xl">{area}</h3>
                <p className="mt-2 text-base text-ink-700/85 sm:text-lg">{FOCUS_AREAS.benefits[i]}.</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
