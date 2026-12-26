import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { Reveal } from '@/components/motion-primitives'
import GoldLotus from '@/components/GoldLotus'
import Paragraphs from '@/components/Paragraphs'
import Photo from '@/components/Photo'
import { INSTRUCTORS, STORY } from '@/data/content'
import { useCmsContent } from '@/hooks/useCmsContent'

const PILLAR_ICONS = ['/images/icon-mindfulness.png', '/images/icon-discover.png', '/images/icon-meditation.png']
const TEACHER_PHOTOS = ['teacherAmisha', 'teacherNish'] as const

/** Home: what Sattva means, then the story, the purpose and the philosophy. Words in STORY. */
export function Story() {
  return (
    <section id="sattva" className="section-y scroll-mt-16">
      <div className="container-page">
        <Reveal className="grid gap-3 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
          <div className="flex items-center justify-between gap-3 lg:flex-col lg:items-start lg:justify-start">
            <h2 className="text-4xl leading-[1.1] sm:text-5xl lg:text-6xl">{STORY.title}</h2>
            <GoldLotus className="w-[46%] max-w-[22rem] shrink-0 lg:w-full" />
          </div>
          <div className="space-y-3 text-base leading-relaxed text-ink-700 sm:text-xl sm:leading-relaxed">
            {STORY.text.map((p) => (
              <p key={p} className="max-w-[62ch]">{p}</p>
            ))}
          </div>
        </Reveal>
        <ul className="section-body max-md:panel max-md:rule-metal-rows max-md:divide-y max-md:px-4 md:grid md:grid-cols-3 md:gap-5">
          {STORY.parts.map((p, i) => (
            <li key={p.title}>
              <Reveal delay={i * 0.08} className="h-full max-md:py-3.5 md:panel md:card-pad">
                <h3 className="text-xl sm:text-2xl">{p.title}</h3>
                <p className="mt-1.5 text-base leading-normal text-ink-700">{p.text}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** Home: the two founders. Each photograph opens that person's own profile. */
export function Founders() {
  return (
    <section className="section-y" aria-label="Meet the founders">
      <div className="container-page">
        <Reveal className="grid gap-3 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
          <h2 className="text-4xl leading-[1.12] sm:text-5xl lg:text-6xl">The people behind Sattvalife</h2>
          <p className="lead max-w-[62ch]">
            Amisha and Nish teach every session themselves. Groups stay small, so each pose is adapted to the body in front of them, whatever your age or experience. Choose a photograph to read their story.
          </p>
        </Reveal>

        <div className="section-body grid grid-cols-2 gap-3 md:gap-5">
          {INSTRUCTORS.map((t, i) => (
            <Reveal key={t.id} delay={i * 0.1}>
              <Link to={`/teachers#${t.id}`} className="group panel grid h-full content-start gap-3 p-2.5 sm:p-3 lg:grid-cols-[1.25fr_1fr] lg:gap-5">
                <div className="overflow-hidden rounded-xl bg-cream-200">
                  <Photo slot={TEACHER_PHOTOS[i]} className="w-full transition-transform duration-700 group-hover:scale-[1.02]" />
                </div>
                <div className="lg:flex lg:flex-col lg:justify-between px-1 pb-1 lg:py-3 lg:pr-3">
                  <p className="hidden font-display text-xl leading-snug text-ink-900 sm:mb-3 sm:block lg:text-[1.4rem] lg:leading-snug">“{t.quote}”</p>
                  <div>
                    <p className="font-display text-2xl leading-tight text-ink-900 sm:text-3xl">{t.name}</p>
                    <p className="mt-0.5 text-sm text-ink-700">{t.role}</p>
                    <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-800 sm:text-base">
                      <span className="link-underline">Read profile</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/** Teachers page: the full welcome copy and the three pillars. */
export function WelcomeFull() {
  const { welcome, aboutVinyasa } = useCmsContent()

  return (
    <section className="section-y">
      <div className="container-page">
        <Reveal className="grid gap-3 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
          <h2 className="text-4xl leading-[1.1] sm:text-5xl">{welcome.title}</h2>
          <Paragraphs text={welcome.body} className="max-w-[66ch] text-base leading-relaxed sm:text-lg sm:leading-relaxed text-ink-700" />
        </Reveal>
        <ul className="section-body max-md:panel max-md:rule-metal-rows max-md:divide-y max-md:px-4 md:grid md:grid-cols-3 md:gap-5">
          {aboutVinyasa.pillars.map((p, i) => (
            <li key={p.title} className="max-md:py-4 md:panel md:card-pad">
              <img src={PILLAR_ICONS[i % PILLAR_ICONS.length]} alt="" aria-hidden="true" width={48} height={48} loading="lazy" className="h-11 w-auto" />
              <h3 className="mt-2 text-xl sm:text-2xl">{p.title}</h3>
              <p className="mt-1 text-base leading-relaxed text-ink-700">{p.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
