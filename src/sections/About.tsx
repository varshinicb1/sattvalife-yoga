import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { Reveal } from '@/components/motion-primitives'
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
          <h2 className="text-4xl leading-[1.08] sm:text-5xl lg:text-[3.5rem]">{STORY.title}</h2>
          <div className="space-y-3 text-lg leading-relaxed text-ink-700/85 sm:text-xl sm:leading-relaxed">
            {STORY.text.map((p) => (
              <p key={p} className="max-w-[62ch]">{p}</p>
            ))}
          </div>
        </Reveal>
        <ul className="section-body grid gap-5 border-t border-forest-900/[0.08] pt-5 sm:pt-7 md:grid-cols-3 md:gap-8 lg:gap-12">
          {STORY.parts.map((p, i) => (
            <li key={p.title}>
              <Reveal delay={i * 0.08}>
                <h3 className="text-2xl sm:text-3xl">{p.title}</h3>
                <p className="mt-1.5 text-base leading-relaxed text-ink-700/85 sm:text-lg sm:leading-relaxed">{p.text}</p>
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
    <section className="section-y border-t border-forest-900/[0.07] bg-cream-100/60" aria-label="Meet the founders">
      <div className="container-page section-split grid lg:grid-cols-2 lg:items-center">
        <Reveal>
          <h2 className="text-4xl leading-[1.08] sm:text-5xl">The people behind Sattvalife</h2>
          <p className="mt-3 max-w-[46ch] sm:mt-4 text-lg leading-relaxed text-ink-700/85">
            Amisha and Nish teach every session themselves. Groups stay small, so each pose is adapted to the body in front of them, whatever your age or experience.
          </p>
          <p className="mt-3 text-base text-ink-700/75">Choose a photograph to read their story.</p>
        </Reveal>

        <div className="grid grid-cols-2 gap-5 sm:gap-6">
          {INSTRUCTORS.map((t, i) => (
            <Reveal key={t.id} delay={i * 0.1}>
              <Link to={`/teachers#${t.id}`} className="group block rounded-3xl">
                <div className="arch overflow-hidden bg-cream-200 shadow-soft">
                  <Photo slot={TEACHER_PHOTOS[i]} className="w-full transition-transform duration-700 group-hover:scale-[1.03]" />
                </div>
                <p className="mt-3 font-serif text-xl text-ink-900 sm:text-2xl">{t.name}</p>
                <p className="text-sm text-ink-700/70">{t.role}</p>
                <span className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-800 sm:text-base">
                  <span className="link-underline">Read profile</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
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
    <section className="section-y border-t border-forest-900/[0.07] bg-cream-100/50">
      <div className="container-page">
        <Reveal className="grid gap-3 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
          <h2 className="text-4xl leading-[1.08] sm:text-5xl">{welcome.title}</h2>
          <Paragraphs text={welcome.body} className="max-w-[66ch] text-lg leading-relaxed text-ink-700/85" />
        </Reveal>
        <ul className="mt-6 grid gap-5 border-t border-forest-900/[0.08] pt-6 md:grid-cols-3 md:gap-10">
          {aboutVinyasa.pillars.map((p, i) => (
            <li key={p.title}>
              <img src={PILLAR_ICONS[i % PILLAR_ICONS.length]} alt="" aria-hidden="true" width={48} height={48} loading="lazy" className="h-11 w-auto" />
              <h3 className="mt-2 text-2xl">{p.title}</h3>
              <p className="mt-1 text-base leading-relaxed text-ink-700/75">{p.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
