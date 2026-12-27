import { useState } from 'react'
import { Footage, FootageToggle } from '@/components/Footage'
import { Reveal } from '@/components/motion-primitives'
import Photo from '@/components/Photo'
import Tabs from '@/components/Tabs'
import { FOCUS_AREAS } from '@/data/content'

/** Back, belly and breath carry equal weight in every class: one picture, three words, one line at a time. */
export default function FocusAreas() {
  const [paused, setPaused] = useState(false)
  return (
    <section className="room section-y min-h-[34rem] lg:min-h-[38rem]" aria-label="Back, belly and breath">
      <Photo slot="homeMat" className="room-picture" imgClassName="object-[60%_50%]" />
      <Footage slot="homeMat" paused={paused} className="-z-10 object-[60%_50%]" />
      <div aria-hidden="true" className="room-veil pointer-events-none bg-[linear-gradient(180deg,rgb(28_31_16/0.84),rgb(28_31_16/0.66)_34%,rgb(28_31_16/0.12)_64%)]" />
      <FootageToggle slot="homeMat" paused={paused} onToggle={() => setPaused((p) => !p)} className="right-4 top-5 sm:right-8" />
      <div className="container-page flex flex-1 flex-col justify-between gap-6">
        <Reveal>
          <h2 className="max-w-[9ch] text-[min(11.2vw,3.5rem)] leading-[1.05] sm:text-6xl lg:text-7xl">Back, belly &amp; breath</h2>
          <p className="mt-2 text-lg font-semibold text-gold-pale sm:text-2xl">In every class</p>
        </Reveal>
        <div className="glass-dark rounded-[1.75rem] p-2.5 pb-4 text-center sm:max-w-xl">
          <Tabs items={FOCUS_AREAS.areas.map((title, i) => ({ title, text: FOCUS_AREAS.benefits[i] ?? '' }))} label="What each class works on" textClassName="!mt-3.5 px-2 text-lg font-semibold text-cream-50" />
        </div>
      </div>
    </section>
  )
}
