import { useState } from 'react'
import { Footage, FootageToggle } from '@/components/Footage'
import { Reveal } from '@/components/motion-primitives'
import Photo from '@/components/Photo'
import { FOCUS_AREAS } from '@/data/content'

/** Back, belly and breath carry equal weight in every class, so they are set as three equal lines. */
export default function FocusAreas() {
  const [paused, setPaused] = useState(false)
  return (
    <section className="section-y bg-cream-100" aria-label="Back, belly and breath">
      <div className="container-page section-split grid lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <Reveal className="relative overflow-hidden rounded">
          <Photo slot="homeMat" className="!aspect-[16/10] w-full lg:!aspect-[5/4]" />
          <Footage slot="homeMat" paused={paused} />
          <FootageToggle slot="homeMat" paused={paused} onToggle={() => setPaused((p) => !p)} className="bottom-3 right-3" />
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="text-4xl leading-[1.12] sm:text-5xl lg:text-6xl">
            Back, belly <em className="mr-[0.08em]">&amp;</em> breath
          </h2>
          <p className="lead mt-3 max-w-[46ch]">Every class is built around our three key focus areas, so each flow leaves you stronger, lighter and calmer.</p>
          <dl className="mt-5 divide-y divide-amber-500/50 border-y border-amber-500/50">
            {FOCUS_AREAS.areas.map((area, i) => (
              <div key={area} className="grid grid-cols-[6.5rem_1fr] items-baseline gap-4 py-3 sm:grid-cols-[9rem_1fr]">
                <dt className="font-display text-3xl leading-tight text-ink-900 sm:text-4xl">{area}</dt>
                <dd className="text-base text-ink-700 sm:text-lg">{FOCUS_AREAS.benefits[i]}.</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  )
}
